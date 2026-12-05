"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  CameraOff,
  Check,
  Film,
  Frame,
  Grid3X3,
  Hand,
  Images,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Timer,
  Upload,
  Users,
  Wand2,
  Zap,
  ZapOff,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCamera } from "@/hooks/useCamera";
import { useFaceTracking } from "@/hooks/useFaceTracking";
import { useSeasonTheme } from "@/hooks/useSeasonTheme";
import { soundEngine } from "@/lib/audio/soundEngine";
import { drawFaceSticker } from "@/lib/effects/faceStickers";
import {
  composeCoupleTwoColumnStrip,
  composePhotoStrip,
  createPartnerSessionFile,
  drawFrameOverlay,
  drawImageCover,
  loadImage,
  parsePartnerSessionFile,
} from "@/lib/effects/frames";
import { AmbientParticleSystem } from "@/lib/effects/particles";
import { getFilterById, getOrderedFilters } from "@/lib/filters";
import { BoothMode } from "./LandingScreen";

export type CoupleOrder = "left-first" | "alternate";

export interface CoupleState {
  leftShots: (string | null)[]; // 4 rows
  rightShots: (string | null)[]; // 4 rows
  order: CoupleOrder;
  activeSide: "left" | "right";
  activeRow: number; // 0..3
  namesText: string;
}

export function createInitialCoupleState(namesText = ""): CoupleState {
  return {
    leftShots: [null, null, null, null],
    rightShots: [null, null, null, null],
    order: "left-first",
    activeSide: "left",
    activeRow: 0,
    namesText,
  };
}

interface CameraStudioProps {
  mode: BoothMode;
  onChangeMode: (mode: BoothMode) => void;
  coupleState: CoupleState;
  onUpdateCoupleState: (next: CoupleState) => void;
  onCaptureComplete: (dataUrl: string, mode: BoothMode) => void;
  onTriggerConfetti: () => void;
  latestPhotoThumb?: string | null;
  onOpenGallery: () => void;
}

type TrayTab = "stickers" | "frames" | "effects" | null;

const FRAME_LABELS: Record<string, string> = {
  none: "None",
  polaroid: "Polaroid",
  "film-strip": "Film Strip",
  "christmas-lights": "Holiday Lights",
  "valentine-lace": "Rose Lace",
  "summer-sunset": "Sunset Glow",
  "fiesta-banderitas": "Banderitas",
  "rainy-window": "Rainy Glass",
  "halloween-cobweb": "Cobweb",
};

function getNextCoupleSlot(
  leftShots: (string | null)[],
  rightShots: (string | null)[],
  order: CoupleOrder,
  currentSide: "left" | "right",
  currentRow: number
): { side: "left" | "right"; row: number } | null {
  if (order === "alternate") {
    // Sequence: L0, R0, L1, R1, L2, R2, L3, R3
    const sequence: { side: "left" | "right"; row: number }[] = [];
    for (let r = 0; r < 4; r++) {
      sequence.push({ side: "left", row: r });
      sequence.push({ side: "right", row: r });
    }
    const currIdx = sequence.findIndex(
      (s) => s.side === currentSide && s.row === currentRow
    );
    for (let i = currIdx + 1; i < sequence.length; i++) {
      const slot = sequence[i];
      const val = slot.side === "left" ? leftShots[slot.row] : rightShots[slot.row];
      if (!val) return slot;
    }
    for (let i = 0; i <= currIdx; i++) {
      const slot = sequence[i];
      const val = slot.side === "left" ? leftShots[slot.row] : rightShots[slot.row];
      if (!val) return slot;
    }
    return null;
  }

  // "left-first": L0, L1, L2, L3, then R0, R1, R2, R3
  const sequence: { side: "left" | "right"; row: number }[] = [
    { side: "left", row: 0 },
    { side: "left", row: 1 },
    { side: "left", row: 2 },
    { side: "left", row: 3 },
    { side: "right", row: 0 },
    { side: "right", row: 1 },
    { side: "right", row: 2 },
    { side: "right", row: 3 },
  ];
  const currIdx = sequence.findIndex(
    (s) => s.side === currentSide && s.row === currentRow
  );
  for (let i = currIdx + 1; i < sequence.length; i++) {
    const slot = sequence[i];
    const val = slot.side === "left" ? leftShots[slot.row] : rightShots[slot.row];
    if (!val) return slot;
  }
  for (let i = 0; i <= currIdx; i++) {
    const slot = sequence[i];
    const val = slot.side === "left" ? leftShots[slot.row] : rightShots[slot.row];
    if (!val) return slot;
  }
  return null;
}

export function CameraStudio({
  mode,
  onChangeMode,
  coupleState,
  onUpdateCoupleState,
  onCaptureComplete,
  onTriggerConfetti,
  latestPhotoThumb,
  onOpenGallery,
}: CameraStudioProps) {
  const { theme, effectIntensity, setThemePreference } = useSeasonTheme();
  const {
    videoRef,
    isReady,
    isLoading,
    error,
    permissionDenied,
    isMirrored,
    switchCamera,
    retryCamera,
  } = useCamera(true);

  const orderedFilters = useMemo(
    () => getOrderedFilters(theme.defaultFilterOrder),
    [theme.defaultFilterOrder]
  );

  const [selectedFilterId, setSelectedFilterId] = useState<string>(
    orderedFilters[0]?.id ?? "normal"
  );
  const [selectedFaceStickerId, setSelectedFaceStickerId] = useState<string | null>(null);
  const [selectedFrameId, setSelectedFrameId] = useState<string>("none");
  const [ambientEnabled, setAmbientEnabled] = useState<boolean>(true);
  const [gestureEnabled, setGestureEnabled] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<3 | 5 | 10>(3);
  const [flashEnabled, setFlashEnabled] = useState<boolean>(true);
  const [trayTab, setTrayTab] = useState<TrayTab>(null);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [stripShots, setStripShots] = useState<string[]>([]);
  const [partnerNotice, setPartnerNotice] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particleSysRef = useRef<AmbientParticleSystem | null>(null);
  const partnerImageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSelectedFilterId(orderedFilters[0]?.id ?? "normal");
    setSelectedFaceStickerId(null);
    setSelectedFrameId("none");
  }, [theme.id, orderedFilters]);

  useEffect(() => {
    if (!particleSysRef.current) {
      particleSysRef.current = new AmbientParticleSystem();
    }
    particleSysRef.current.configure(
      theme.ambientEffect,
      theme.palette.confettiColors,
      effectIntensity
    );
  }, [theme, effectIntensity]);

  // Preload the opposite side's captured photo for the current row in 2-Column Couple mode
  const oppositeShotUrl =
    mode === "couple"
      ? coupleState.activeSide === "right"
        ? coupleState.leftShots[coupleState.activeRow]
        : coupleState.rightShots[coupleState.activeRow]
      : null;

  useEffect(() => {
    if (!oppositeShotUrl) {
      partnerImageRef.current = null;
      return;
    }
    let cancelled = false;
    loadImage(oppositeShotUrl)
      .then((img) => {
        if (!cancelled) partnerImageRef.current = img;
      })
      .catch(() => {
        if (!cancelled) partnerImageRef.current = null;
      });
    return () => {
      cancelled = true;
    };
  }, [oppositeShotUrl]);

  const activeFaceSticker = useMemo(
    () => theme.faceStickers.find((s) => s.id === selectedFaceStickerId) ?? null,
    [theme.faceStickers, selectedFaceStickerId]
  );

  const startCaptureRef = useRef<() => void>(() => {});

  const { faceRef, detectedGesture } = useFaceTracking({
    videoRef,
    enabled: Boolean(selectedFaceStickerId) || ambientEnabled,
    enableGestures: gestureEnabled,
    isMirrored,
    onGestureTrigger: () => {
      if (!isCapturing && isReady) {
        startCaptureRef.current();
      }
    },
  });

  /**
   * Renders the live video + filter + AR sticker + ambient particles into a target rect (dx, dy, dw, dh).
   */
  const renderCameraIntoRect = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      dx: number,
      dy: number,
      dw: number,
      dh: number,
      timeMs: number
    ) => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0) return;

      const filter = getFilterById(selectedFilterId);

      const vRatio = video.videoWidth / video.videoHeight;
      const cRatio = dw / dh;
      let sx = 0;
      let sy = 0;
      let sw = video.videoWidth;
      let sh = video.videoHeight;
      if (vRatio > cRatio) {
        sw = video.videoHeight * cRatio;
        sx = (video.videoWidth - sw) / 2;
      } else {
        sh = video.videoWidth / cRatio;
        sy = (video.videoHeight - sh) / 2;
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(dx, dy, dw, dh);
      ctx.clip();
      ctx.translate(dx, dy);

      ctx.save();
      ctx.filter = filter.cssFilter;
      if (isMirrored) {
        ctx.translate(dw, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, dw, dh);
      ctx.restore();

      filter.overlay?.(ctx, dw, dh, timeMs);

      const face = faceRef.current;
      if (activeFaceSticker && face) {
        drawFaceSticker(ctx, activeFaceSticker, face, dw, dh);
      }

      if (ambientEnabled) {
        const sparkleAnchor = face
          ? { x: face.noseTip.x * dw, y: face.noseTip.y * dh }
          : null;
        particleSysRef.current?.stepAndRender(ctx, dw, dh, timeMs, sparkleAnchor);
      }

      ctx.restore();
    },
    [videoRef, selectedFilterId, isMirrored, faceRef, activeFaceSticker, ambientEnabled]
  );

  // Live 30fps+ preview loop
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const loop = (timeMs: number) => {
      if (canvas.width !== 960 || canvas.height !== 720) {
        canvas.width = 960;
        canvas.height = 720;
      }

      if (isReady) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        if (mode === "couple") {
          const halfW = w / 2;
          const liveX = coupleState.activeSide === "left" ? 0 : halfW;
          const otherX = coupleState.activeSide === "left" ? halfW : 0;

          // Draw live camera in the active column half
          renderCameraIntoRect(ctx, liveX, 0, halfW, h, timeMs);

          // Draw partner's existing shot OR subtle placeholder in the opposite column half
          const partnerImg = partnerImageRef.current;
          if (partnerImg) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(otherX, 0, halfW, h);
            ctx.clip();
            drawImageCover(ctx, partnerImg, otherX, 0, halfW, h);
            ctx.restore();
          } else {
            ctx.fillStyle = "#111114";
            ctx.fillRect(otherX, 0, halfW, h);
            ctx.fillStyle = "rgba(255,255,255,0.45)";
            ctx.font = "500 20px -apple-system, BlinkMacSystemFont, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const sideLabel =
              coupleState.activeSide === "left"
                ? `Right Column • Row ${coupleState.activeRow + 1}`
                : `Left Column • Row ${coupleState.activeRow + 1}`;
            ctx.fillText(sideLabel, otherX + halfW / 2, h / 2 - 12);
            ctx.fillStyle = "rgba(255,255,255,0.28)";
            ctx.font = "400 15px -apple-system, BlinkMacSystemFont, sans-serif";
            ctx.fillText("Partner's turn", otherX + halfW / 2, h / 2 + 16);
          }

          // Clean center alignment seam
          ctx.save();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
          ctx.beginPath();
          ctx.moveTo(halfW, 0);
          ctx.lineTo(halfW, h);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        } else {
          renderCameraIntoRect(ctx, 0, 0, w, h, timeMs);
          if (mode === "solo" && selectedFrameId !== "none") {
            drawFrameOverlay(ctx, selectedFrameId, w, h, theme);
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [
    isReady,
    mode,
    coupleState.activeSide,
    coupleState.activeRow,
    renderCameraIntoRect,
    selectedFrameId,
    theme,
  ]);

  /**
   * Captures a single 1080p+ frame (full 4:3 for Solo/Strip, or crisp half-column 960x1080 for Couple).
   */
  const captureHighResFrame = useCallback(
    (forCoupleColumn = false): string => {
      const offscreen = document.createElement("canvas");
      offscreen.width = forCoupleColumn ? 960 : 1440;
      offscreen.height = 1080;
      const ctx = offscreen.getContext("2d")!;
      renderCameraIntoRect(ctx, 0, 0, offscreen.width, offscreen.height, performance.now());
      if (!forCoupleColumn && mode === "solo" && selectedFrameId !== "none") {
        drawFrameOverlay(ctx, selectedFrameId, offscreen.width, offscreen.height, theme);
      }
      return offscreen.toDataURL("image/png", 1.0);
    },
    [renderCameraIntoRect, mode, selectedFrameId, theme]
  );

  const runCountdown = useCallback((seconds: number): Promise<void> => {
    return new Promise((resolve) => {
      let remaining = seconds;
      setCountdown(remaining);
      soundEngine.playCountdownTick(remaining === 1);

      const interval = window.setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          window.clearInterval(interval);
          setCountdown(null);
          resolve();
        } else {
          setCountdown(remaining);
          soundEngine.playCountdownTick(remaining === 1);
        }
      }, 1000);
    });
  }, []);

  const triggerShutterEffects = useCallback(() => {
    soundEngine.playShutter();
    if (flashEnabled) {
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 260);
    }
  }, [flashEnabled]);

  const finishCoupleStrip = useCallback(
    async (leftShots: (string | null)[], rightShots: (string | null)[], namesText: string) => {
      onTriggerConfetti();
      const merged = await composeCoupleTwoColumnStrip({
        leftShots,
        rightShots,
        theme,
        namesText,
      });
      onCaptureComplete(merged, "couple");
    },
    [onTriggerConfetti, theme, onCaptureComplete]
  );

  const handleCapture = useCallback(async () => {
    if (isCapturing || !isReady) return;
    setIsCapturing(true);

    try {
      if (mode === "solo") {
        await runCountdown(timerSeconds);
        triggerShutterEffects();
        const dataUrl = captureHighResFrame(false);
        onTriggerConfetti();
        onCaptureComplete(dataUrl, "solo");
      } else if (mode === "strip") {
        const shots: string[] = [];
        setStripShots([]);
        for (let i = 0; i < 4; i++) {
          await runCountdown(i === 0 ? timerSeconds : Math.min(timerSeconds, 3));
          triggerShutterEffects();
          const shot = captureHighResFrame(false);
          shots.push(shot);
          setStripShots([...shots]);
          if (i < 3) {
            await new Promise((r) => setTimeout(r, 650));
          }
        }
        onTriggerConfetti();
        const stripDataUrl = await composePhotoStrip({ shots, theme });
        setStripShots([]);
        onCaptureComplete(stripDataUrl, "strip");
      } else if (mode === "couple") {
        await runCountdown(timerSeconds);
        triggerShutterEffects();
        const shot = captureHighResFrame(true);

        const nextLeft = [...coupleState.leftShots];
        const nextRight = [...coupleState.rightShots];

        if (coupleState.activeSide === "left") {
          nextLeft[coupleState.activeRow] = shot;
        } else {
          nextRight[coupleState.activeRow] = shot;
        }

        const allDone =
          nextLeft.every(Boolean) && nextRight.every(Boolean);

        const nextSlot = getNextCoupleSlot(
          nextLeft,
          nextRight,
          coupleState.order,
          coupleState.activeSide,
          coupleState.activeRow
        );

        const updated: CoupleState = {
          ...coupleState,
          leftShots: nextLeft,
          rightShots: nextRight,
          activeSide: nextSlot ? nextSlot.side : coupleState.activeSide,
          activeRow: nextSlot ? nextSlot.row : coupleState.activeRow,
        };
        onUpdateCoupleState(updated);

        // If Person 1 just finished all 4 Left shots (and Right is empty), show long-distance hint
        if (
          coupleState.order === "left-first" &&
          coupleState.activeSide === "left" &&
          nextLeft.every(Boolean) &&
          nextRight.every((s) => !s)
        ) {
          setPartnerNotice(
            "Left column complete! Hand over for Right column, or tap Send to Partner for long distance."
          );
          setTimeout(() => setPartnerNotice(null), 5500);
        }

        if (allDone) {
          await finishCoupleStrip(nextLeft, nextRight, coupleState.namesText);
        }
      }
    } finally {
      setIsCapturing(false);
    }
  }, [
    isCapturing,
    isReady,
    mode,
    timerSeconds,
    runCountdown,
    triggerShutterEffects,
    captureHighResFrame,
    onTriggerConfetti,
    onCaptureComplete,
    theme,
    coupleState,
    onUpdateCoupleState,
    finishCoupleStrip,
  ]);

  startCaptureRef.current = handleCapture;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        startCaptureRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSendToPartner = async () => {
    try {
      const file = await createPartnerSessionFile({
        leftShots: coupleState.leftShots,
        themeId: theme.id,
        namesText: coupleState.namesText,
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "Lumina Duo — Your Turn!",
          text: "I took the Left column! Open Lumina Photobooth → Couple Duo → Load Partner to finish the Right column.",
          files: [file],
        });
        setPartnerNotice("Sent to partner!");
      } else {
        const url = URL.createObjectURL(file);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        setPartnerNotice("Saved partner file! Send it to your partner to load on their device.");
      }
      setTimeout(() => setPartnerNotice(null), 5000);
    } catch {
      // User cancelled share sheet
    }
  };

  const handleImportPartnerFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const payload = await parsePartnerSessionFile(file);
      if (payload.themeId) {
        setThemePreference(payload.themeId);
      }
      onUpdateCoupleState({
        leftShots: payload.leftShots,
        rightShots: [null, null, null, null],
        order: "left-first",
        activeSide: "right",
        activeRow: 0,
        namesText: payload.namesText || coupleState.namesText,
      });
      setPartnerNotice("Partner's Left column loaded! Pose on the Right side row by row.");
      setTimeout(() => setPartnerNotice(null), 5000);
    } catch {
      setPartnerNotice("Could not read partner file. Please select a .lumina.json file.");
      setTimeout(() => setPartnerNotice(null), 4000);
    }
  };

  const cycleTimer = () => {
    setTimerSeconds((prev) => (prev === 3 ? 5 : prev === 5 ? 10 : 3));
  };

  const leftCount = coupleState.leftShots.filter(Boolean).length;
  const rightCount = coupleState.rightShots.filter(Boolean).length;
  const canFinishCouple = leftCount > 0 && rightCount > 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="mx-auto flex w-full max-w-4xl flex-col items-center px-3 pb-10 pt-2 sm:px-6"
    >
      <video ref={videoRef} playsInline muted className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.lumina.json,application/json"
        onChange={handleImportPartnerFile}
        className="hidden"
      />

      {/* Top Mode Segmented Control */}
      <div className="apple-pill mb-3 flex items-center gap-1 rounded-full p-1">
        {(
          [
            { id: "solo", label: "Solo", icon: Camera },
            { id: "couple", label: "2-Col Duo", icon: Users },
            { id: "strip", label: "4-Cut Strip", icon: Film },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              disabled={isCapturing}
              onClick={() => onChangeMode(item.id)}
              className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "text-white dark:text-neutral-950"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mode-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full bg-neutral-900 shadow-sm dark:bg-white"
                />
              )}
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2-Column Duo Controls (Order Switch + Long Distance Send/Load + Names) */}
      {mode === "couple" && (
        <div className="apple-glass mb-3 flex w-full max-w-2xl flex-col gap-2.5 rounded-2xl p-3 text-xs text-neutral-900 dark:text-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Turn Order Segmented Pill */}
            <div className="flex items-center gap-1 rounded-xl bg-black/5 p-0.5 dark:bg-white/10">
              <button
                onClick={() =>
                  onUpdateCoupleState({ ...coupleState, order: "left-first" })
                }
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  coupleState.order === "left-first"
                    ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white"
                    : "text-neutral-500 dark:text-neutral-400"
                }`}
              >
                All Left → All Right
              </button>
              <button
                onClick={() =>
                  onUpdateCoupleState({ ...coupleState, order: "alternate" })
                }
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  coupleState.order === "alternate"
                    ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white"
                    : "text-neutral-500 dark:text-neutral-400"
                }`}
              >
                Alternate (L → R)
              </button>
            </div>

            {/* Long Distance Actions */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded-xl bg-black/5 px-2.5 py-1.5 text-[11px] font-semibold transition hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
                title="Load your long-distance partner's Left column file"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Load Partner</span>
              </button>

              {leftCount > 0 && (
                <button
                  onClick={handleSendToPartner}
                  className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-white transition active:scale-95"
                  style={{ background: theme.palette.primary }}
                  title="Send Left column to your long-distance partner"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Left ({leftCount}/4)</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-2 dark:border-white/10">
            <div className="flex items-center gap-2">
              <span
                className="rounded-md px-2 py-0.5 text-[11px] font-semibold text-white"
                style={{ background: theme.palette.primary }}
              >
                {coupleState.activeSide === "left" ? "Left" : "Right"} • Row{" "}
                {coupleState.activeRow + 1}/4
              </span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Tap any slot below to retake
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={coupleState.namesText}
                onChange={(e) =>
                  onUpdateCoupleState({ ...coupleState, namesText: e.target.value })
                }
                placeholder="Names (e.g. Alex & Sam)"
                maxLength={28}
                className="w-36 rounded-xl border border-black/10 bg-white/75 px-2.5 py-1 text-xs outline-none focus:border-[var(--theme-primary)] dark:border-white/15 dark:bg-black/35 sm:w-44"
              />
              {(leftCount > 0 || rightCount > 0) && (
                <button
                  onClick={() =>
                    onUpdateCoupleState(createInitialCoupleState(coupleState.namesText))
                  }
                  title="Reset all 8 shots"
                  className="flex items-center gap-1 rounded-xl bg-black/5 px-2 py-1 text-[11px] font-medium hover:bg-black/10 dark:bg-white/10"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {partnerNotice && (
            <div className="rounded-xl bg-black/5 px-3 py-2 text-[11px] font-medium text-neutral-800 dark:bg-white/10 dark:text-neutral-100">
              {partnerNotice}
            </div>
          )}
        </div>
      )}

      {/* Main Camera Viewfinder */}
      <div className="apple-glass relative w-full max-w-2xl overflow-hidden rounded-[30px] p-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-neutral-950">
          <canvas ref={previewCanvasRef} className="h-full w-full object-cover" />

          {/* Optional Rule-of-Thirds Grid */}
          {showGrid && isReady && (
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              <div className="border-b border-r border-white/20" />
              <div className="border-b border-r border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-b border-r border-white/20" />
              <div className="border-b border-r border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-white/20" />
              <div className="border-r border-white/20" />
              <div />
            </div>
          )}

          {/* Top Floating Camera Controls */}
          <div className="absolute inset-x-3 top-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5 rounded-full bg-black/45 p-1 backdrop-blur-xl ring-1 ring-white/15">
              <button
                onClick={cycleTimer}
                disabled={isCapturing}
                aria-label="Change countdown timer"
                className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <Timer className="h-3.5 w-3.5" />
                <span>{timerSeconds}s</span>
              </button>

              <button
                onClick={() => setFlashEnabled((f) => !f)}
                aria-label="Toggle screen flash"
                className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                  flashEnabled
                    ? "bg-amber-400 text-neutral-950"
                    : "text-white/80 hover:bg-white/15"
                }`}
              >
                {flashEnabled ? <Zap className="h-3.5 w-3.5" /> : <ZapOff className="h-3.5 w-3.5" />}
              </button>

              <button
                onClick={() => setShowGrid((g) => !g)}
                aria-label="Toggle framing grid"
                className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                  showGrid ? "bg-white text-neutral-950" : "text-white/80 hover:bg-white/15"
                }`}
              >
                <Grid3X3 className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={() => setGestureEnabled((g) => !g)}
                aria-label="Toggle hand gesture shutter"
                title="Show ✌️ or 👍 to start countdown"
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  gestureEnabled
                    ? "bg-emerald-500 text-white"
                    : "text-white/80 hover:bg-white/15"
                }`}
              >
                <Hand className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Gesture</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {mode === "strip" && (
                <div className="rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xl ring-1 ring-white/15">
                  Shot {Math.min(stripShots.length + 1, 4)} / 4
                </div>
              )}
              <button
                onClick={switchCamera}
                disabled={isCapturing}
                aria-label="Switch front or back camera"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xl ring-1 ring-white/15 transition hover:bg-black/60 active:scale-90"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {gestureEnabled && detectedGesture && (
            <div className="absolute left-1/2 top-14 -translate-x-1/2 rounded-full bg-emerald-500/95 px-3.5 py-1 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
              {detectedGesture === "peace" ? "✌️ Peace detected" : "👍 Thumbs up detected"}
            </div>
          )}

          {mode === "strip" && stripShots.length > 0 && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-2xl bg-black/55 p-1.5 backdrop-blur-xl ring-1 ring-white/15">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-10 w-12 overflow-hidden rounded-lg border border-white/25 bg-white/10"
                >
                  {stripShots[i] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={stripShots[i]}
                      alt={`Strip shot ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Animated Countdown */}
          <AnimatePresence mode="wait">
            {countdown !== null && (
              <motion.div
                key={countdown}
                initial={{ scale: 0.45, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.5, opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 22 }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <span className="text-[120px] font-bold leading-none text-white drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)] sm:text-[160px]">
                  {countdown}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Screen Flash */}
          <AnimatePresence>
            {isFlashing && (
              <motion.div
                initial={{ opacity: 0.96 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute inset-0 bg-white"
              />
            )}
          </AnimatePresence>

          {/* Loading / Camera Denied */}
          {(isLoading || error) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950/92 p-6 text-center text-white">
              {isLoading ? (
                <>
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                  <p className="mt-3 text-sm font-medium text-white/80">
                    Starting camera…
                  </p>
                </>
              ) : (
                <>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                    <CameraOff className="h-7 w-7 text-rose-400" />
                  </div>
                  <h3 className="mt-3 text-base font-semibold">
                    {permissionDenied ? "Camera Access Required" : "Camera Unavailable"}
                  </h3>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-neutral-300">
                    {error}
                  </p>
                  <button
                    onClick={retryCamera}
                    className="mt-4 rounded-full px-5 py-2 text-xs font-semibold text-white shadow-sm transition active:scale-95"
                    style={{ background: theme.palette.primary }}
                  >
                    Enable Camera
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Live 2-Column × 4-Row Mini Strip Selector (Couple Mode) */}
      {mode === "couple" && (
        <div className="apple-glass mt-3 w-full max-w-2xl rounded-2xl p-3">
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-neutral-600 dark:text-neutral-300">
            <span>Left Column ({leftCount}/4) • Right Column ({rightCount}/4)</span>
            {canFinishCouple && (
              <button
                onClick={() =>
                  finishCoupleStrip(
                    coupleState.leftShots,
                    coupleState.rightShots,
                    coupleState.namesText
                  )
                }
                className="flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold text-white transition active:scale-95"
                style={{ background: theme.palette.primary }}
              >
                <Check className="h-3 w-3" />
                <span>Finish Strip</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="grid grid-cols-2 overflow-hidden rounded-xl border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5"
              >
                {(["left", "right"] as const).map((side) => {
                  const shot =
                    side === "left"
                      ? coupleState.leftShots[row]
                      : coupleState.rightShots[row];
                  const isActive =
                    coupleState.activeSide === side && coupleState.activeRow === row;
                  return (
                    <button
                      key={side}
                      onClick={() =>
                        onUpdateCoupleState({
                          ...coupleState,
                          activeSide: side,
                          activeRow: row,
                        })
                      }
                      className={`relative aspect-[3/4] overflow-hidden transition ${
                        isActive
                          ? "ring-2 ring-inset ring-[var(--theme-primary)]"
                          : "opacity-85 hover:opacity-100"
                      }`}
                      title={`Select ${side === "left" ? "Left" : "Right"} Row ${row + 1}`}
                    >
                      {shot ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={shot}
                          alt={`${side} row ${row + 1}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-neutral-500 dark:text-neutral-400">
                          {side === "left" ? `L${row + 1}` : `R${row + 1}`}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Collapsible AR Sticker / Frame / Effect Tray */}
      <AnimatePresence>
        {trayTab && (
          <motion.div
            initial={{ opacity: 0, y: 10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: 10, height: 0 }}
            className="mt-3 w-full max-w-2xl overflow-hidden"
          >
            <div className="apple-glass rounded-2xl p-3 text-neutral-900 dark:text-white">
              {trayTab === "stickers" && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  <button
                    onClick={() => setSelectedFaceStickerId(null)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      selectedFaceStickerId === null
                        ? "text-white"
                        : "bg-black/5 dark:bg-white/10"
                    }`}
                    style={
                      selectedFaceStickerId === null
                        ? { background: theme.palette.primary }
                        : undefined
                    }
                  >
                    None
                  </button>
                  {theme.faceStickers.map((stk) => {
                    const active = selectedFaceStickerId === stk.id;
                    return (
                      <button
                        key={stk.id}
                        onClick={() => setSelectedFaceStickerId(active ? null : stk.id)}
                        className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                          active ? "text-white shadow-sm" : "bg-black/5 dark:bg-white/10"
                        }`}
                        style={active ? { background: theme.palette.primary } : undefined}
                      >
                        <span className="text-base leading-none">{stk.emoji}</span>
                        <span>{stk.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {trayTab === "frames" && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {theme.frames.map((fid) => {
                    const active = selectedFrameId === fid;
                    return (
                      <button
                        key={fid}
                        onClick={() => setSelectedFrameId(fid)}
                        className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                          active ? "text-white shadow-sm" : "bg-black/5 dark:bg-white/10"
                        }`}
                        style={active ? { background: theme.palette.primary } : undefined}
                      >
                        {FRAME_LABELS[fid] ?? fid}
                      </button>
                    );
                  })}
                </div>
              )}

              {trayTab === "effects" && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="text-xs">
                    <span className="font-semibold">
                      {theme.emoji} {theme.shortName} Overlay
                    </span>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Seasonal particles & motion sparkles
                    </p>
                  </div>
                  <button
                    onClick={() => setAmbientEnabled((v) => !v)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      ambientEnabled
                        ? "text-white"
                        : "bg-black/10 text-neutral-700 dark:bg-white/10 dark:text-neutral-300"
                    }`}
                    style={ambientEnabled ? { background: theme.palette.primary } : undefined}
                  >
                    {ambientEnabled ? "On" : "Off"}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Carousel */}
      <div className="mt-3 w-full max-w-2xl">
        <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
          {orderedFilters.map((f) => {
            const active = selectedFilterId === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedFilterId(f.id)}
                className={`apple-pill flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  active
                    ? "ring-2 ring-[var(--theme-primary)] text-neutral-950 dark:text-white"
                    : "text-neutral-600 opacity-85 hover:opacity-100 dark:text-neutral-300"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-black/15"
                  style={{ background: f.previewSwatch }}
                />
                <span>{f.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Shutter Dock */}
      <div className="mt-4 flex w-full max-w-2xl items-center justify-between px-2 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenGallery}
            aria-label="Open gallery"
            className="apple-pill relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl transition active:scale-95"
          >
            {latestPhotoThumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={latestPhotoThumb}
                alt="Latest photo"
                className="h-full w-full object-cover"
              />
            ) : (
              <Images className="h-5 w-5 text-neutral-600 dark:text-neutral-300" />
            )}
          </button>

          <button
            onClick={() => setTrayTab(trayTab === "stickers" ? null : "stickers")}
            aria-label="Face-tracked stickers"
            className={`apple-pill flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
              trayTab === "stickers" || selectedFaceStickerId
                ? "text-white"
                : "text-neutral-800 dark:text-white"
            }`}
            style={
              trayTab === "stickers" || selectedFaceStickerId
                ? { background: theme.palette.primary }
                : undefined
            }
          >
            <Wand2 className="h-4 w-4" />
            <span className="hidden sm:inline">AR</span>
          </button>
        </div>

        {/* Apple Shutter Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleCapture}
          disabled={!isReady || isCapturing}
          aria-label="Capture photo (Spacebar)"
          className="relative flex h-[76px] w-[76px] items-center justify-center rounded-full border-[4px] border-neutral-900/80 p-1.5 shadow-sm transition disabled:opacity-45 dark:border-white"
        >
          <span
            className="h-full w-full rounded-full bg-white transition-transform"
            style={{ boxShadow: "inset 0 1px 3px rgba(0,0,0,0.16)" }}
          />
        </motion.button>

        <div className="flex items-center gap-2">
          {mode === "solo" && (
            <button
              onClick={() => setTrayTab(trayTab === "frames" ? null : "frames")}
              aria-label="Photo frames"
              className={`apple-pill flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
                trayTab === "frames" || selectedFrameId !== "none"
                  ? "text-white"
                  : "text-neutral-800 dark:text-white"
              }`}
              style={
                trayTab === "frames" || selectedFrameId !== "none"
                  ? { background: theme.palette.primary }
                  : undefined
              }
            >
              <Frame className="h-4 w-4" />
              <span className="hidden sm:inline">Frames</span>
            </button>
          )}

          <button
            onClick={() => setTrayTab(trayTab === "effects" ? null : "effects")}
            aria-label="Ambient effects"
            className={`apple-pill flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
              trayTab === "effects" || ambientEnabled
                ? "text-white"
                : "text-neutral-800 dark:text-white"
            }`}
            style={
              trayTab === "effects" || ambientEnabled
                ? { background: theme.palette.primary }
                : undefined
            }
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">FX</span>
          </button>
        </div>
      </div>
    </motion.section>
  );
}
