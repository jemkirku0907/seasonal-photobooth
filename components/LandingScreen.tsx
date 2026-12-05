"use client";

import { motion } from "framer-motion";
import { Camera, Film, Heart, ShieldCheck, Sparkles } from "lucide-react";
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
    subtitle: "Single 1080p shot with live filters, AR stickers & frames",
    icon: Camera,
  },
  {
    id: "couple",
    title: "Couple Half-Heart",
    subtitle: "Take turns posing left & right to merge one seamless heart",
    icon: Heart,
    badge: "Signature",
  },
  {
    id: "strip",
    title: "Photo Strip",
    subtitle: "4-shot vertical strip with auto-countdown & themed border",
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
      className="mx-auto flex min-h-[calc(100vh-84px)] max-w-4xl flex-col items-center justify-center px-4 py-8 text-center sm:px-6"
    >
      {/* Season pill */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.05 }}
        className="apple-pill mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-neutral-700 shadow-apple-sm dark:text-neutral-200"
      >
        <span className="text-base leading-none">{theme.emoji}</span>
        <span>{seasonNote}</span>
        <span className="h-1 w-1 rounded-full bg-neutral-400" />
        <span className="text-neutral-500 dark:text-neutral-400">100% On-Device</span>
      </motion.div>

      {/* Hero Title */}
      <h1
        className="max-w-2xl text-4xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-6xl"
        style={{ fontFamily: theme.fontFamily }}
      >
        {theme.name} Photobooth
      </h1>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-base">
        {theme.tagline}. Real-time filters, face-tracked stickers, and our signature Couple
        Half-Heart mode — right in your browser.
      </p>

      {/* Mode Selector Cards */}
      <div className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = selectedMode === m.id;
          return (
            <motion.button
              key={m.id}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectMode(m.id)}
              className={`apple-glass relative flex flex-col items-start rounded-[24px] p-5 text-left transition-all ${
                active
                  ? "ring-2 ring-[var(--theme-primary)] shadow-apple-md"
                  : "opacity-85 hover:opacity-100"
              }`}
            >
              <div className="mb-3 flex w-full items-center justify-between">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-sm transition-colors"
                  style={{
                    background: active
                      ? theme.palette.primary
                      : "rgba(120, 120, 128, 0.28)",
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                {m.badge && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white"
                    style={{ background: theme.palette.secondary }}
                  >
                    {m.badge}
                  </span>
                )}
              </div>
              <div className="text-base font-semibold text-neutral-900 dark:text-white">
                {m.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                {m.subtitle}
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* Primary Apple Start CTA */}
      <div className="mt-8 flex flex-col items-center gap-4">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={onStart}
          className="group relative inline-flex items-center gap-2.5 rounded-full px-9 py-4 text-base font-semibold text-white shadow-apple-lg transition"
          style={{
            background: `linear-gradient(135deg, ${theme.palette.primary}, ${theme.palette.secondary})`,
            boxShadow: `0 14px 36px ${theme.palette.glow}`,
          }}
        >
          <Sparkles className="h-5 w-5 transition-transform group-hover:rotate-12" />
          <span>Start Photobooth</span>
        </motion.button>

        <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Privacy first — photos never leave your device.</span>
        </div>
      </div>
    </motion.section>
  );
}
