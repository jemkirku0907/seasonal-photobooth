"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type FacingMode = "user" | "environment";

export interface UseCameraState {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  permissionDenied: boolean;
  facingMode: FacingMode;
  isMirrored: boolean;
  switchCamera: () => void;
  retryCamera: () => void;
  stopCamera: () => void;
}

export function useCamera(active: boolean): UseCameraState {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<FacingMode>("user");
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsReady(false);
  }, []);

  useEffect(() => {
    if (!active) {
      stopCamera();
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setPermissionDenied(false);

    async function start() {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setError("Your browser does not support camera access (getUserMedia).");
          setIsLoading(false);
        }
        return;
      }

      stopCamera();

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => {});
          if (!cancelled) {
            setIsReady(true);
            setIsLoading(false);
          }
        }
      } catch (err) {
        if (cancelled) return;
        const e = err as DOMException;
        if (e?.name === "NotAllowedError" || e?.name === "PermissionDeniedError") {
          setPermissionDenied(true);
          setError("Camera access was denied. Please enable camera permissions in your browser settings.");
        } else if (e?.name === "NotFoundError" || e?.name === "DevicesNotFoundError") {
          setError("No camera was found on this device.");
        } else {
          setError("Could not start the camera. Make sure no other app is using it.");
        }
        setIsLoading(false);
      }
    }

    start();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [active, facingMode, retryToken, stopCamera]);

  const switchCamera = useCallback(() => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  }, []);

  const retryCamera = useCallback(() => {
    setRetryToken((n) => n + 1);
  }, []);

  return {
    videoRef,
    isReady,
    isLoading,
    error,
    permissionDenied,
    facingMode,
    isMirrored: facingMode === "user",
    switchCamera,
    retryCamera,
    stopCamera,
  };
}
