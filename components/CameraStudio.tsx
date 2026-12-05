"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  CameraOff,
  Film,
  Frame,
  Hand,
  Heart,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Timer,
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
  composeCoupleHalfHeart,
  composePhotoStrip,
  drawFrameOverlay,
  drawHalfHeartGuide,
  loadImage,
} from "@/lib/effects/frames";
import { AmbientParticleSystem } from "@/lib/effects/particles";
import { getFilterById, getOrderedFilters } from "@/lib/filters";
import { BoothMode } from "./LandingScreen";

export interface CoupleState {
  leftShot: string | null;
  rightShot: string | null;
  activeSide: "left" | "right";
  namesText: string;
}

interface CameraStudioProps {
  mode: BoothMode;
  onChangeMode: (mode: BoothMode) => void;
  coupleState: CoupleState;
  onUpdateCoupleState: (next: CoupleState) => void;
  onCaptureComplete: (dataUrl: string, mode: BoothMode) => void;
  onTriggerConfetti: () => void;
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

export function CameraStudio({
  mode,
  onChangeMode,
  coupleState,
  onUpdateCoupleState,
  onCaptureComplete,
  onTriggerConfetti,
}: CameraStudioProps) {
  const { theme, effectIntensity } = useSeasonTheme();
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
  const [timerSeconds, setTimerSeconds] = useState<3 | 5 | 10>(3);
  const [flashEnabled, setFlashEnabled] = useState<boolean>(true);
  const [trayTab, setTrayTab] = useState<TrayTab>(null);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [stripShots, setStripShots] = useState<string[]>([]);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particleSysRef = useRef<AmbientParticleSystem | null>(null);
  const leftGuideImgRef = useRef<HTMLImageElement | null>(null);

  // Sync default filter when theme changes
  useEffect(() => {
    setSelectedFilterId(orderedFilters[0]?.id ?? "normal");
    setSelectedFaceStickerId(null);
    setSelectedFrameId("none");
  }, [theme.id, orderedFilters]);

  // Configure canvas particle system for theme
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

  // Preload Person 1's left shot for the live ghost guide in Couple Mode
  useEffect(() => {
    if (coupleState.leftShot) {
      loadImage(coupleState.leftShot)
        .then((img) => {
          leftGuideImgRef.current = img;
        })
        .catch(() => {
          leftGuideImgRef.current = null;
        });
    } else {
      leftGuideImgRef.current = null;
    }
  }, [coupleState.leftShot]);

  const activeFaceSticker = useMemo(
    () => theme.faceStickers.find((s) => s.id === selectedFaceStickerId) ?? null,
    [theme.faceStickers, selectedFaceStickerId]
  );

  // Ref for triggering capture from gesture or keyboard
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
   * Renders a single frame (preview OR 1080p+ export) onto a given 2D context.
   */
  const renderCompositeFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      timeMs: number,
      isExport: boolean
    ) => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0) return;

      const filter = getFilterById(selectedFilterId);

      // Compute cover crop from video to canvas
      const vRatio = video.videoWidth / video.videoHeight;
      const cRatio = width / height;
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
      ctx.filter = filter.cssFilter;
      if (isMirrored) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
      ctx.restore();

      // Filter post-pass (vignette, scanlines, bloom, tint)
      filter.overlay?.(ctx, width, height, timeMs);

      // Face-tracked sticker
      const face = faceRef.current;
      if (activeFaceSticker && face) {
        drawFaceSticker(ctx, activeFaceSticker, face, width, height);
      }

      // Ambient particles + movement-following sparkles
      if (ambientEnabled) {
        const sparkleAnchor = face
          ? { x: face.noseTip.x * width, y: face.noseTip.y * height }
          : null;
        particleSysRef.current?.stepAndRender(ctx, width, height, timeMs, sparkleAnchor);
      }

      // Frame overlay (in Solo mode; Couple & Strip have their own custom borders)
      if (mode === "solo" && selectedFrameId !== "none") {
        drawFrameOverlay(ctx, selectedFrameId, width, height, theme);
      }

      // Live Half-Heart ghost guide (preview only)
      if (!isExport && mode === "couple") {
        drawHalfHeartGuide(
          ctx,
          width,
          height,
          coupleState.activeSide,
          theme.heartStyle,
          leftGuideImgRef.current
        );
      }
    },
    [
      videoRef,
      selectedFilterId,
      isMirrored,
      faceRef,
      activeFaceSticker,
      ambientEnabled,
      mode,
      selectedFrameId,
      theme,
      coupleState.activeSide,
    ]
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
        renderCompositeFrame(ctx, canvas.width, canvas.height, timeMs, false);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isReady, renderCompositeFrame]);

  /**
   * Captures a crisp 1080p+ PNG (1440x1080 for 4:3) regardless of preview size.
   */
  const captureHighResFrame = useCallback((): string => {
    const offscreen = document.createElement("canvas");
    offscreen.width = 1440;
    offscreen.height = 1080;
    const ctx = offscreen.getContext("2d")!;
    renderCompositeFrame(ctx, offscreen.width, offscreen.height, performance.now(), true);
    return offscreen.toDataURL("image/png", 1.0);
  }, [renderCompositeFrame]);

  const runCountdown = useCallback(
    (seconds: number): Promise<void> => {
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
    },
    []
  );

  const triggerShutterEffects = useCallback(() => {
    soundEngine.playShutter();
    if (flashEnabled) {
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 260);
    }
  }, [flashEnabled]);

  const handleCapture = useCallback(async () => {
    if (isCapturing || !isReady) return;
    setIsCapturing(true);

    try {
      if (mode === "solo") {
        await runCountdown(timerSeconds);
        triggerShutterEffects();
        const dataUrl = captureHighResFrame();
        onTriggerConfetti();
        onCaptureComplete(dataUrl, "solo");
      } else if (mode === "strip") {
        const shots: string[] = [];
        setStripShots([]);
        for (let i = 0; i < 4; i++) {
          await runCountdown(i === 0 ? timerSeconds : Math.min(timerSeconds, 3));
          triggerShutterEffects();
          const shot = captureHighResFrame();
          shots.push(shot);
          setStripShots([...shots]);
          if (i < 3) {
            await new Promise((r) => setTimeout(r, 650));
          }
        }
        onTriggerConfetti();
        const stripDataUrl = await composePhotoStrip({
          shots,
          theme,
        });
        setStripShots([]);
        onCaptureComplete(stripDataUrl, "strip");
      } else if (mode === "couple") {
        await runCountdown(timerSeconds);
        triggerShutterEffects();
        const shot = captureHighResFrame();

        if (coupleState.activeSide === "left") {
          const nextState: CoupleState = {
            ...coupleState,
            leftShot: shot,
            activeSide: coupleState.rightShot ? "left" : "right",
          };
          onUpdateCoupleState(nextState);

          // If rightShot already existed (user was retaking left), compose immediately!
          if (coupleState.rightShot) {
            onTriggerConfetti();
            const merged = await composeCoupleHalfHeart({
              leftDataUrl: shot,
              rightDataUrl: coupleState.rightShot,
              theme,
              namesText: coupleState.namesText,
            });
            onCaptureComplete(merged, "couple");
          }
        } else {
          const nextState: CoupleState = {
            ...coupleState,
            rightShot: shot,
          };
          onUpdateCoupleState(nextState);

          if (coupleState.leftShot) {
            onTriggerConfetti();
            const merged = await composeCoupleHalfHeart({
              leftDataUrl: coupleState.leftShot,
              rightDataUrl: shot,
              theme,
              namesText: coupleState.namesText,
            });
            onCaptureComplete(merged, "couple");
          }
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
  ]);

  startCaptureRef.current = handleCapture;

  // Keyboard shortcut: Space to capture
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

  const cycleTimer = () => {
    setTimerSeconds((prev) => (prev === 3 ? 5 : prev === 5 ? 10 : 3));
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="mx-auto flex w-full max-w-4xl flex-col items-center px-3 pb-10 pt-2 sm:px-6"
    >
      {/* Hidden raw video element driving canvas */}
      <video ref={videoRef} playsInline muted className="hidden" />

      {/* Top Mode Segmented Control (Apple style) */}
      <div className="apple-pill mb-3 flex items-center gap-1 rounded-full p-1 shadow-apple-sm">
        {(
          [
            { id: "solo", label: "Solo", icon: Camera },
            { id: "couple", label: "Half-Heart", icon: Heart },
            { id: "strip", label: "Photo Strip", icon: Film },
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
                  ? "text-white"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mode-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full shadow-sm"
                  style={{ background: theme.palette.primary }}
                />
              )}
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Couple Mode Helper Bar */}
      {mode === "couple" && (
        <div className="apple-glass mb-3 flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white">
          <div className="flex items-center gap-2">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-white"
              style={{ background: theme.palette.primary }}
            >
              {coupleState.activeSide === "left" ? "1" : "2"}
            </span>
            <div>
              <div className="font-semibold">
                {coupleState.activeSide === "left"
                  ? "Person 1: Pose inside the LEFT half-heart"
                  : "Person 2: Align inside the RIGHT half-heart"}
              </div>
              <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Each person can choose their own filter before capturing
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={coupleState.namesText}
              onChange={(e) =>
                onUpdateCoupleState({ ...coupleState, namesText: e.target.value })
              }
              placeholder="Names (e.g. Alex & Sam)"
              maxLength={28}
              className="w-36 rounded-xl border border-black/10 bg-white/70 px-2.5 py-1 text-xs outline-none focus:border-[var(--theme-primary)] dark:border-white/15 dark:bg-black/30 sm:w-44"
            />
            {coupleState.leftShot && (
              <button
                onClick={() =>
                  onUpdateCoupleState({
                    ...coupleState,
                    leftShot: null,
                    rightShot: null,
                    activeSide: "left",
                  })
                }
                title="Reset both halves"
                className="flex items-center gap-1 rounded-xl bg-black/5 px-2.5 py-1 text-[11px] font-medium hover:bg-black/10 dark:bg-white/10"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Camera Viewport */}
      <div className="apple-glass relative w-full max-w-2xl overflow-hidden rounded-[30px] p-2 shadow-apple-lg">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-neutral-950">
          {/* Live Canvas */}
          <canvas
            ref={previewCanvasRef}
            className="h-full w-full object-cover"
          />

          {/* Top Floating Camera Controls */}
          <div className="absolute inset-x-3 top-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <button
                onClick={cycleTimer}
                disabled={isCapturing}
                aria-label="Change countdown timer"
                className="flex items-center gap-1 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/60"
              >
                <Timer className="h-3.5 w-3.5" />
                <span>{timerSeconds}s</span>
              </button>

              <button
                onClick={() => setFlashEnabled((f) => !f)}
                aria-label="Toggle screen flash"
                className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition ${
                  flashEnabled
                    ? "bg-amber-400/90 text-neutral-950"
                    : "bg-black/45 text-white/80 hover:bg-black/60"
                }`}
              >
                {flashEnabled ? <Zap className="h-3.5 w-3.5" /> : <ZapOff className="h-3.5 w-3.5" />}
              </button>

              <button
                onClick={() => setGestureEnabled((g) => !g)}
                aria-label="Toggle hand gesture shutter (peace sign or thumbs up)"
                title="Gesture shutter: show ✌️ or 👍 to start countdown"
                className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium backdrop-blur-md transition ${
                  gestureEnabled
                    ? "bg-emerald-500/90 text-white"
                    : "bg-black/45 text-white/80 hover:bg-black/60"
                }`}
              >
                <Hand className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Gesture</span>
              </button>
            </div>

            <button
              onClick={switchCamera}
              disabled={isCapturing}
              aria-label="Switch front or back camera"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/60"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Gesture Detected Toast */}
          {gestureEnabled && detectedGesture && (
            <div className="absolute left-1/2 top-14 -translate-x-1/2 rounded-full bg-emerald-500/90 px-3 py-1 text-xs font-semibold text-white shadow-md backdrop-blur-md">
              {detectedGesture === "peace" ? "✌️ Peace detected!" : "👍 Thumbs up detected!"}
            </div>
          )}

          {/* Photo Strip Live Progress */}
          {mode === "strip" && stripShots.length > 0 && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-2xl bg-black/55 p-1.5 backdrop-blur-md">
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

          {/* Animated Big Countdown */}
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

          {/* Screen Flash Overlay */}
          <AnimatePresence>
            {isFlashing && (
              <motion.div
                initial={{ opacity: 0.95 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute inset-0 bg-white"
              />
            )}
          </AnimatePresence>

          {/* Camera Loading / Friendly Error State */}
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
                    {permissionDenied ? "Camera Access Needed" : "Camera Unavailable"}
                  </h3>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-neutral-300">
                    {error}
                  </p>
                  <button
                    onClick={retryCamera}
                    className="mt-4 rounded-full px-5 py-2 text-xs font-semibold text-white shadow-sm transition active:scale-95"
                    style={{ background: theme.palette.primary }}
                  >
                    Try Again
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Sticker / Frame / Effect Tray */}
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
                      {theme.emoji} {theme.shortName} Ambient Overlay
                    </span>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Seasonal particles + movement-reactive sparkles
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

      {/* Real-Time Filter Carousel */}
      <div className="mt-3 w-full max-w-2xl">
        <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
          {orderedFilters.map((f) => {
            const active = selectedFilterId === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedFilterId(f.id)}
                className={`apple-pill flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "ring-2 ring-[var(--theme-primary)] text-neutral-950 dark:text-white"
                    : "text-neutral-600 opacity-85 hover:opacity-100 dark:text-neutral-300"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-black/15 shadow-inner"
                  style={{ background: f.previewSwatch }}
                />
                <span>{f.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Apple Camera Shutter Deck */}
      <div className="mt-4 flex w-full max-w-2xl items-center justify-between px-2 sm:px-6">
        {/* Left Tray Buttons */}
        <div className="flex items-center gap-2">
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
            <span className="hidden sm:inline">AR Stickers</span>
          </button>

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
        </div>

        {/* Classic Apple Shutter Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleCapture}
          disabled={!isReady || isCapturing}
          aria-label="Capture photo (Spacebar)"
          className="relative flex h-[74px] w-[74px] items-center justify-center rounded-full border-[4px] border-neutral-900/80 p-1 shadow-apple-md transition disabled:opacity-45 dark:border-white"
        >
          <span
            className="h-full w-full rounded-full transition-transform"
            style={{
              background:
                mode === "couple"
                  ? `linear-gradient(135deg, ${theme.palette.primary}, ${theme.palette.secondary})`
                  : "#FFFFFF",
              boxShadow: "inset 0 1px 4px rgba(0,0,0,0.2)",
            }}
          />
        </motion.button>

        {/* Right Effects Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTrayTab(trayTab === "effects" ? null : "effects")}
            aria-label="Ambient seasonal effects"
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
            <span className="hidden sm:inline">Effects</span>
          </button>
        </div>
      </div>

      <p className="mt-2 hidden text-[11px] text-neutral-500 dark:text-neutral-400 sm:block">
        Tip: Press <kbd className="rounded bg-black/10 px-1.5 py-0.5 font-mono dark:bg-white/10">Space</kbd> to capture
      </p>
    </motion.section>
  );
}
