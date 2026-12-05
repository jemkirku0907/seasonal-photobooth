"use client";

import { motion } from "framer-motion";
import {
  Check,
  Download,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  SmilePlus,
  Trash2,
  Type,
} from "lucide-react";
import { useRef, useState } from "react";
import { useSeasonTheme } from "@/hooks/useSeasonTheme";
import {
  bakeStickersAndCaption,
  PlacedSticker,
} from "@/lib/effects/frames";
import { BoothMode } from "./LandingScreen";

interface ResultScreenProps {
  imageUrl: string;
  mode: BoothMode;
  onRetakeAll: () => void;
  onRetakeCoupleSide?: (side: "left" | "right") => void;
  onSaveEdited: (finalDataUrl: string) => void;
}

const CAPTION_COLORS = ["#FFFFFF", "#1D1D1F", "#F43F5E", "#FACC15", "#38BDF8", "#A855F7"];

export function ResultScreen({
  imageUrl,
  mode,
  onRetakeAll,
  onRetakeCoupleSide,
  onSaveEdited,
}: ResultScreenProps) {
  const { theme } = useSeasonTheme();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [captionText, setCaptionText] = useState("");
  const [captionColor, setCaptionColor] = useState("#FFFFFF");
  const [activeTool, setActiveTool] = useState<"stickers" | "caption" | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const addSticker = (emoji: string) => {
    const id = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setStickers((prev) => [
      ...prev,
      {
        id,
        emoji,
        x: 0.35 + Math.random() * 0.3,
        y: 0.3 + Math.random() * 0.3,
        scale: 1,
        rotation: 0,
      },
    ]);
    setSelectedStickerId(id);
  };

  const updateStickerPos = (id: string, clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(0.95, Math.max(0.05, (clientX - rect.left) / rect.width));
    const y = Math.min(0.95, Math.max(0.05, (clientY - rect.top) / rect.height));
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, x, y } : s)));
  };

  const resizeSelected = (delta: number) => {
    if (!selectedStickerId) return;
    setStickers((prev) =>
      prev.map((s) =>
        s.id === selectedStickerId
          ? { ...s, scale: Math.min(2.4, Math.max(0.5, s.scale + delta)) }
          : s
      )
    );
  };

  const deleteSelected = () => {
    if (!selectedStickerId) return;
    setStickers((prev) => prev.filter((s) => s.id !== selectedStickerId));
    setSelectedStickerId(null);
  };

  const getFinalDataUrl = async () => {
    const finalUrl = await bakeStickersAndCaption({
      baseDataUrl: imageUrl,
      stickers,
      caption: captionText.trim()
        ? { text: captionText, color: captionColor, y: 0.88 }
        : null,
      theme,
    });
    if (stickers.length > 0 || captionText.trim()) {
      onSaveEdited(finalUrl);
    }
    return finalUrl;
  };

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      const finalUrl = await getFinalDataUrl();
      const a = document.createElement("a");
      a.href = finalUrl;
      a.download = `lumina-${theme.id}-${mode}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    setIsExporting(true);
    try {
      const finalUrl = await getFinalDataUrl();
      const res = await fetch(finalUrl);
      const blob = await res.blob();
      const file = new File([blob], `lumina-${theme.id}-${mode}.png`, {
        type: "image/png",
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${theme.name} Photobooth`,
          text: `Captured with Lumina ${theme.name} Photobooth ${theme.emoji}`,
          files: [file],
        });
        setShareFeedback("Shared!");
      } else {
        await handleDownload();
        setShareFeedback("Saved PNG (Share unsupported on this browser)");
      }
      setTimeout(() => setShareFeedback(null), 2600);
    } catch {
      // User cancelled share sheet
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-4 pb-12 pt-4 lg:flex-row lg:items-start lg:justify-center"
    >
      {/* Interactive Result Canvas Stage */}
      <div className="flex w-full max-w-md flex-col items-center">
        <div
          ref={stageRef}
          onClick={() => setSelectedStickerId(null)}
          className="apple-glass relative w-full overflow-hidden rounded-[30px] p-2.5 shadow-apple-lg"
        >
          <div className="photo-gloss relative overflow-hidden rounded-[22px] bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Captured photobooth result"
              className="block max-h-[68vh] w-full select-none object-contain"
              draggable={false}
            />

            {/* Draggable Stickers Overlay */}
            {stickers.map((s) => {
              const isSelected = s.id === selectedStickerId;
              return (
                <div
                  key={s.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelectedStickerId(s.id);
                    const target = e.currentTarget;
                    target.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons !== 1) return;
                    updateStickerPos(s.id, e.clientX, e.clientY);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    left: `${s.x * 100}%`,
                    top: `${s.y * 100}%`,
                    transform: `translate(-50%, -50%) scale(${s.scale}) rotate(${s.rotation}rad)`,
                  }}
                  className={`absolute cursor-grab select-none rounded-xl px-1 text-4xl active:cursor-grabbing ${
                    isSelected ? "ring-2 ring-white/90 bg-black/20 backdrop-blur-sm" : ""
                  }`}
                >
                  {s.emoji}
                </div>
              );
            })}

            {/* Live Caption Overlay */}
            {captionText.trim() && (
              <div
                className="pointer-events-none absolute inset-x-4 bottom-[8%] text-center text-xl font-semibold drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:text-2xl"
                style={{ color: captionColor, fontFamily: theme.captionFont }}
              >
                {captionText}
              </div>
            )}
          </div>
        </div>

        {/* Selected Sticker Quick Controls */}
        {selectedStickerId && (
          <div className="apple-pill mt-3 flex items-center gap-2 rounded-full px-3 py-1.5 text-xs text-neutral-800 shadow-apple-sm dark:text-white">
            <span className="opacity-70">Sticker:</span>
            <button
              onClick={() => resizeSelected(-0.2)}
              aria-label="Shrink sticker"
              className="rounded-full p-1 hover:bg-black/10 dark:hover:bg-white/10"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => resizeSelected(0.2)}
              aria-label="Enlarge sticker"
              className="rounded-full p-1 hover:bg-black/10 dark:hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={deleteSelected}
              aria-label="Remove sticker"
              className="rounded-full p-1 text-red-500 hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Right Control Panel */}
      <div className="apple-glass flex w-full max-w-md flex-col gap-4 rounded-[28px] p-5 text-neutral-900 dark:text-white">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <Check className="h-3.5 w-3.5 text-emerald-500" />
            <span>Saved to Session Gallery • 1080p+ PNG</span>
          </div>
          <h2 className="mt-1 text-xl font-bold tracking-tight">
            {mode === "couple"
              ? "Your Half-Heart Composite"
              : mode === "strip"
                ? "Your 4-Shot Photo Strip"
                : "Looking Great!"}
          </h2>
        </div>

        {/* Decorate Tools Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTool(activeTool === "stickers" ? null : "stickers")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-semibold transition ${
              activeTool === "stickers"
                ? "text-white shadow-sm"
                : "bg-black/5 text-neutral-700 hover:bg-black/10 dark:bg-white/10 dark:text-neutral-200"
            }`}
            style={activeTool === "stickers" ? { background: theme.palette.primary } : undefined}
          >
            <SmilePlus className="h-4 w-4" />
            <span>Add Stickers</span>
          </button>
          <button
            onClick={() => setActiveTool(activeTool === "caption" ? null : "caption")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-semibold transition ${
              activeTool === "caption"
                ? "text-white shadow-sm"
                : "bg-black/5 text-neutral-700 hover:bg-black/10 dark:bg-white/10 dark:text-neutral-200"
            }`}
            style={activeTool === "caption" ? { background: theme.palette.primary } : undefined}
          >
            <Type className="h-4 w-4" />
            <span>Text Caption</span>
          </button>
        </div>

        {activeTool === "stickers" && (
          <div className="rounded-2xl bg-black/[0.04] p-3 dark:bg-white/[0.05]">
            <p className="mb-2 text-[11px] text-neutral-500 dark:text-neutral-400">
              Tap to place, then drag directly on your photo:
            </p>
            <div className="grid grid-cols-6 gap-2">
              {theme.draggableStickers.map((stk) => (
                <button
                  key={stk.id}
                  onClick={() => addSticker(stk.emoji || "✨")}
                  title={stk.label}
                  className="flex h-11 items-center justify-center rounded-xl bg-white/70 text-2xl shadow-sm transition hover:scale-110 active:scale-95 dark:bg-white/10"
                >
                  {stk.emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTool === "caption" && (
          <div className="space-y-3 rounded-2xl bg-black/[0.04] p-3 dark:bg-white/[0.05]">
            <input
              type="text"
              value={captionText}
              onChange={(e) => setCaptionText(e.target.value)}
              maxLength={42}
              placeholder={`Write a ${theme.shortName} caption…`}
              className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[var(--theme-primary)] dark:border-white/15 dark:bg-black/30 dark:text-white"
            />
            <div className="flex items-center gap-2">
              {CAPTION_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setCaptionColor(c)}
                  aria-label={`Caption color ${c}`}
                  className={`h-6 w-6 rounded-full border-2 transition ${
                    captionColor === c ? "scale-110 border-[var(--theme-primary)]" : "border-black/15"
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Primary Export Actions */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={handleDownload}
            disabled={isExporting}
            className="flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold text-white shadow-apple-sm transition active:scale-[0.98] disabled:opacity-60"
            style={{ background: theme.palette.primary }}
          >
            <Download className="h-4 w-4" />
            <span>Download PNG</span>
          </button>

          <button
            onClick={handleShare}
            disabled={isExporting}
            className="flex items-center justify-center gap-2 rounded-2xl bg-black/8 py-3.5 text-sm font-semibold text-neutral-900 transition hover:bg-black/12 active:scale-[0.98] dark:bg-white/12 dark:text-white dark:hover:bg-white/18"
          >
            <Share2 className="h-4 w-4" />
            <span>Share</span>
          </button>
        </div>

        {shareFeedback && (
          <p className="text-center text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {shareFeedback}
          </p>
        )}

        {/* Couple Mode Separate Retake Controls */}
        {mode === "couple" && onRetakeCoupleSide && (
          <div className="grid grid-cols-2 gap-2 border-t border-black/8 pt-3 dark:border-white/10">
            <button
              onClick={() => onRetakeCoupleSide("left")}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-black/5 py-2.5 text-xs font-medium transition hover:bg-black/10 dark:bg-white/8 dark:hover:bg-white/14"
            >
              <Heart className="h-3.5 w-3.5" />
              <span>Retake Left (P1)</span>
            </button>
            <button
              onClick={() => onRetakeCoupleSide("right")}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-black/5 py-2.5 text-xs font-medium transition hover:bg-black/10 dark:bg-white/8 dark:hover:bg-white/14"
            >
              <Heart className="h-3.5 w-3.5" />
              <span>Retake Right (P2)</span>
            </button>
          </div>
        )}

        <button
          onClick={onRetakeAll}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-black/10 py-3 text-sm font-medium text-neutral-700 transition hover:bg-black/5 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-white/10"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Take Another Photo</span>
        </button>
      </div>
    </motion.section>
  );
}
