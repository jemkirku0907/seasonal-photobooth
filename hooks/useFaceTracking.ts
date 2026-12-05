"use client";

import { useEffect, useRef, useState } from "react";
import { FaceLandmarksData } from "@/lib/effects/faceStickers";

interface UseFaceTrackingOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  enabled: boolean;
  enableGestures: boolean;
  isMirrored: boolean;
  onGestureTrigger?: (gesture: "peace" | "thumbs-up") => void;
}

export function useFaceTracking({
  videoRef,
  enabled,
  enableGestures,
  isMirrored,
  onGestureTrigger,
}: UseFaceTrackingOptions) {
  const faceRef = useRef<FaceLandmarksData | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const [detectedGesture, setDetectedGesture] = useState<"peace" | "thumbs-up" | null>(null);

  const onGestureRef = useRef(onGestureTrigger);
  onGestureRef.current = onGestureTrigger;

  const isMirroredRef = useRef(isMirrored);
  isMirroredRef.current = isMirrored;

  useEffect(() => {
    if (!enabled && !enableGestures) {
      faceRef.current = null;
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let lastDetectMs = 0;
    let lastGestureTriggerMs = 0;
    let faceLandmarker: import("@mediapipe/tasks-vision").FaceLandmarker | null = null;
    let handLandmarker: import("@mediapipe/tasks-vision").HandLandmarker | null = null;

    async function initModels() {
      try {
        const vision = await import("@mediapipe/tasks-vision");
        const fileset = await vision.FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm"
        );

        if (cancelled) return;

        if (enabled) {
          faceLandmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numFaces: 1,
          });
        }

        if (enableGestures && !cancelled) {
          handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numHands: 1,
          });
        }

        if (!cancelled) {
          setModelReady(true);
          loop();
        }
      } catch {
        // Fallback gracefully if WASM/CDN is blocked or offline
        if (!cancelled) setModelReady(false);
      }
    }

    const loop = () => {
      if (cancelled) return;
      const now = performance.now();
      const video = videoRef.current;

      // Throttle AI inference to ~15 FPS for smooth 30fps+ canvas rendering
      if (video && video.readyState >= 2 && video.videoWidth > 0 && now - lastDetectMs > 66) {
        lastDetectMs = now;
        const mirrorX = (x: number) => (isMirroredRef.current ? 1 - x : x);

        if (faceLandmarker && enabled) {
          try {
            const res = faceLandmarker.detectForVideo(video, now);
            const lm = res.faceLandmarks?.[0];
            if (lm && lm.length > 454) {
              const leftEye = { x: mirrorX(lm[33].x), y: lm[33].y };
              const rightEye = { x: mirrorX(lm[263].x), y: lm[263].y };
              const dx = rightEye.x - leftEye.x;
              const dy = rightEye.y - leftEye.y;
              const eyeDistance = Math.hypot(dx, dy);
              // Keep roll upright regardless of mirror
              const roll = Math.atan2(
                rightEye.y - leftEye.y,
                Math.abs(rightEye.x - leftEye.x) * (rightEye.x >= leftEye.x ? 1 : -1)
              );

              faceRef.current = {
                forehead: { x: mirrorX(lm[10].x), y: lm[10].y },
                leftEye,
                rightEye,
                noseTip: { x: mirrorX(lm[1].x), y: lm[1].y },
                mouthCenter: { x: mirrorX(lm[13].x), y: lm[13].y },
                leftEar: { x: mirrorX(lm[234].x), y: lm[234].y },
                rightEar: { x: mirrorX(lm[454].x), y: lm[454].y },
                chin: { x: mirrorX(lm[152].x), y: lm[152].y },
                eyeDistance,
                roll: isMirroredRef.current ? -Math.atan2(lm[263].y - lm[33].y, lm[263].x - lm[33].x) : roll,
              };
            } else {
              faceRef.current = null;
            }
          } catch {
            // Ignore transient frame errors
          }
        }

        if (handLandmarker && enableGestures) {
          try {
            const handRes = handLandmarker.detectForVideo(video, now);
            const hlm = handRes.landmarks?.[0];
            if (hlm && hlm.length >= 21) {
              const gesture = classifySimpleGesture(hlm);
              if (gesture) {
                setDetectedGesture(gesture);
                if (now - lastGestureTriggerMs > 3500) {
                  lastGestureTriggerMs = now;
                  onGestureRef.current?.(gesture);
                }
              } else {
                setDetectedGesture(null);
              }
            } else {
              setDetectedGesture(null);
            }
          } catch {
            // Ignore transient frame errors
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    initModels();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      faceLandmarker?.close();
      handLandmarker?.close();
    };
  }, [enabled, enableGestures, videoRef]);

  return { faceRef, modelReady, detectedGesture };
}

function classifySimpleGesture(
  lm: { x: number; y: number; z: number }[]
): "peace" | "thumbs-up" | null {
  const indexUp = lm[8].y < lm[6].y - 0.03;
  const middleUp = lm[12].y < lm[10].y - 0.03;
  const ringDown = lm[16].y > lm[14].y;
  const pinkyDown = lm[20].y > lm[18].y;

  // Peace sign: index + middle up, ring + pinky down
  if (indexUp && middleUp && ringDown && pinkyDown) {
    return "peace";
  }

  // Thumbs up: thumb tip well above thumb IP and other 4 fingers curled
  const thumbUp = lm[4].y < lm[3].y - 0.04 && lm[4].y < lm[5].y - 0.04;
  const indexDown = lm[8].y > lm[6].y;
  const middleDown = lm[12].y > lm[10].y;
  if (thumbUp && indexDown && middleDown && ringDown && pinkyDown) {
    return "thumbs-up";
  }

  return null;
}
