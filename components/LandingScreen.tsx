"use client";

import { motion } from "framer-motion";
import { ArrowRight, Camera, Film, Heart, ShieldCheck, Sparkles, Wand2 } from "lucide-react";
import { useSeasonTheme } from "@/hooks/useSeasonTheme";

export type BoothMode = "solo" | "couple" | "strip";

interface LandingScreenProps {
  selectedMode: BoothMode;
  onSelectMode: (mode: BoothMode) => void;
  onStart: () => void;
}

const MODES: {
  id: BoothMode;
  title: string;
  subtitle: string;
  icon: typeof Camera;
  badge?: string;
}[] = [
  {
    id: "solo",
    title: "Solo Portrait",
    subtitle: "1080p studio shot with live filters & AR stickers",
    icon: Camera,
  },
  {
    id: "couple",
    title: "Couple Half-Heart",
    subtitle: "Pose left & right to merge one seamless heart",
    icon: Heart,
    badge: "Signature",
  },
  {
    id: "strip",
    title: "4-Cut Photo Strip",
    subtitle: "Life4Cuts-style vertical strip with auto-timer",
    icon: Film,
  },
];

export function LandingScreen({
  selectedMode,
  onSelectMode,
  onStart,
}: LandingScreenProps) {
  const { theme, seasonNote } = useSeasonTheme();

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex min-h-[calc(100vh-84px)] w-full max-w-6xl flex-col items-center justify-center gap-10 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12"
    >
      {/* Left Hero Column */}
      <div className="flex w-full max-w-xl flex-col items-center text-center lg:items-start lg:text-left">
        {/* Season Pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="apple-pill mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200"
        >
          <span className="text-base leading-none">{theme.emoji}</span>
          <span className="font-semibold">{seasonNote}</span>
          <span className="h-1 w-1 rounded-full bg-neutral-400" />
          <span className="text-neutral-500 dark:text-neutral-400">On-Device AI</span>
        </motion.div>

        {/* Display Headline */}
        <h1
          className="text-4xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-6xl lg:leading-[1.06]"
          style={{ fontFamily: theme.fontFamily }}
        >
          {theme.name}
          <span
            className="block bg-clip-text text-transparent"
            style={{
              backgroundImage: `linear-gradient(125deg, ${theme.palette.primary}, ${theme.palette.secondary}, ${theme.palette.accent})`,
            }}
          >
            Photobooth.
          </span>
        </h1>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-base">
          {theme.tagline}. Experience Apple-grade frosted glass controls, Korean 4-cut strips,
          MediaPipe AR stickers, and our signature Couple Half-Heart mode.
        </p>

        {/* Mode Selector Stack */}
        <div className="mt-7 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = selectedMode === m.id;
            return (
              <motion.button
                key={m.id}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onSelectMode(m.id)}
                className={`apple-glass relative flex flex-col items-start rounded-[22px] p-4 text-left transition-all ${
                  active
                    ? "ring-2 ring-[var(--theme-primary)]"
                    : "opacity-80 hover:opacity-100"
                }`}
              >
                <div className="mb-2.5 flex w-full items-center justify-between">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm transition-colors"
                    style={{
                      background: active
                        ? `linear-gradient(135deg, ${theme.palette.primary}, ${theme.palette.secondary})`
                        : "rgba(120, 120, 128, 0.28)",
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {m.badge && (
                    <span
                      className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white"
                      style={{ background: theme.palette.secondary }}
                    >
                      {m.badge}
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-neutral-900 dark:text-white">
                  {m.title}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-neutral-600 dark:text-neutral-400">
                  {m.subtitle}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Primary Apple CTA */}
        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onStart}
            className="group relative inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-base font-semibold text-white transition"
            style={{
              background: `linear-gradient(135deg, ${theme.palette.primary}, ${theme.palette.secondary})`,
              boxShadow: `0 16px 38px ${theme.palette.glow}`,
            }}
          >
            <Sparkles className="h-5 w-5 transition-transform group-hover:rotate-12" />
            <span>Open Booth</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </motion.button>

          <div className="flex items-center gap-1.5 px-2 text-xs text-neutral-500 dark:text-neutral-400">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>100% private • stays on device</span>
          </div>
        </div>
      </div>

      {/* Right Interactive Showcase: Life4Cuts Strip + Half-Heart Card */}
      <div className="relative flex w-full max-w-md items-center justify-center py-4 lg:w-auto">
        {/* Ambient Halo behind showcase */}
        <div
          className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl transition-colors duration-700"
          style={{ background: theme.palette.glow, opacity: 0.55 }}
        />

        <div className="relative flex items-center justify-center">
          {/* Tilted 4-Cut Photo Strip Mockup */}
          <motion.button
            type="button"
            onClick={() => {
              onSelectMode("strip");
            }}
            initial={{ rotate: -6, y: 12, opacity: 0 }}
            animate={{ rotate: -6, y: 0, opacity: 1 }}
            whileHover={{ rotate: -2, scale: 1.03, y: -4 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="photo-gloss relative z-10 w-40 overflow-hidden rounded-[22px] p-2.5 text-left shadow-apple-lg ring-1 ring-white/25 sm:w-44"
            style={{ background: theme.palette.stripBg }}
          >
            <div
              className="mb-2 flex items-center justify-between px-1 text-[9px] font-bold uppercase tracking-widest"
              style={{ color: theme.palette.stripText }}
            >
              <span>{theme.emoji} {theme.shortName}</span>
              <span className="opacity-70">4-CUT</span>
            </div>

            <div className="space-y-1.5">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl"
                  style={{
                    background: `linear-gradient(${120 + idx * 25}deg, ${theme.palette.primary}38, ${theme.palette.secondary}45, ${theme.palette.accent}30)`,
                  }}
                >
                  <span className="text-xl drop-shadow-sm">
                    {theme.draggableStickers[idx % theme.draggableStickers.length]?.emoji ?? theme.emoji}
                  </span>
                  <span className="absolute bottom-1 right-1.5 text-[8px] font-semibold text-white/80">
                    0{idx + 1}
                  </span>
                </div>
              ))}
            </div>

            <div
              className="mt-2.5 text-center text-[10px] font-semibold tracking-tight"
              style={{ color: theme.palette.stripText, fontFamily: theme.captionFont }}
            >
              Lumina Booth • {new Date().getFullYear()}
            </div>
          </motion.button>

          {/* Overlapping Signature Couple Half-Heart Glass Card */}
          <motion.button
            type="button"
            onClick={() => {
              onSelectMode("couple");
            }}
            initial={{ rotate: 6, y: 24, opacity: 0 }}
            animate={{ rotate: 6, y: 12, opacity: 1 }}
            whileHover={{ rotate: 2, scale: 1.04, y: 4 }}
            transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.08 }}
            className="apple-glass photo-gloss relative z-20 -ml-10 w-48 overflow-hidden rounded-[26px] p-3.5 text-left shadow-apple-lg sm:w-56"
          >
            <div className="mb-2 flex items-center justify-between">
              <span
                className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white"
                style={{ background: theme.palette.primary }}
              >
                Half-Heart
              </span>
              <span className="text-[10px] font-medium text-neutral-500 dark:text-neutral-300">
                P1 + P2
              </span>
            </div>

            {/* Stylized Split Heart Visual */}
            <div
              className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl"
              style={{
                background: `linear-gradient(135deg, ${theme.heartStyle.bgGradient[0]}, ${theme.heartStyle.bgGradient[1]})`,
              }}
            >
              <svg viewBox="0 0 120 110" className="h-28 w-28 drop-shadow-[0_0_16px_var(--theme-glow)]">
                <defs>
                  <linearGradient id="leftHalfGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={theme.palette.primary} stopOpacity="0.92" />
                    <stop offset="100%" stopColor={theme.palette.accent} stopOpacity="0.72" />
                  </linearGradient>
                  <linearGradient id="rightHalfGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={theme.palette.secondary} stopOpacity="0.92" />
                    <stop offset="100%" stopColor={theme.palette.primary} stopOpacity="0.72" />
                  </linearGradient>
                  <clipPath id="clipLeft">
                    <rect x="0" y="0" width="60" height="110" />
                  </clipPath>
                  <clipPath id="clipRight">
                    <rect x="60" y="0" width="60" height="110" />
                  </clipPath>
                </defs>
                <path
                  d="M60 98 C22 72 8 48 8 30 C8 14 21 5 35 5 C46 5 55 12 60 22 C65 12 74 5 85 5 C99 5 112 14 112 30 C112 48 98 72 60 98 Z"
                  fill="url(#leftHalfGrad)"
                  clipPath="url(#clipLeft)"
                />
                <path
                  d="M60 98 C22 72 8 48 8 30 C8 14 21 5 35 5 C46 5 55 12 60 22 C65 12 74 5 85 5 C99 5 112 14 112 30 C112 48 98 72 60 98 Z"
                  fill="url(#rightHalfGrad)"
                  clipPath="url(#clipRight)"
                />
                <path
                  d="M60 98 C22 72 8 48 8 30 C8 14 21 5 35 5 C46 5 55 12 60 22 C65 12 74 5 85 5 C99 5 112 14 112 30 C112 48 98 72 60 98 Z"
                  fill="none"
                  stroke={theme.heartStyle.strokeColor}
                  strokeWidth="3.5"
                  strokeDasharray={theme.heartStyle.pattern === "candy-cane" ? "8 6" : undefined}
                />
                <line x1="60" y1="20" x2="60" y2="96" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeDasharray="3 3" />
              </svg>
              <div className="absolute bottom-2 inset-x-0 text-center text-[10px] font-semibold text-white/90">
                {theme.heartStyle.accentBadge}
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-neutral-700 dark:text-neutral-200">
              <span className="flex items-center gap-1">
                <Wand2 className="h-3 w-3" style={{ color: theme.palette.primary }} />
                Dual Filters
              </span>
              <span className="opacity-65">1600px PNG</span>
            </div>
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}
