"use client";

import { motion } from "framer-motion";
import { Camera, Film, Heart } from "lucide-react";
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
}[] = [
  {
    id: "solo",
    title: "Solo",
    subtitle: "Single portrait with filters and frames",
    icon: Camera,
  },
  {
    id: "couple",
    title: "2-Column Duo",
    subtitle: "Left & right columns — take turns or shoot long distance",
    icon: Heart,
  },
  {
    id: "strip",
    title: "Photo Strip",
    subtitle: "Four vertical shots with date stamp",
    icon: Film,
  },
];

export function LandingScreen({
  selectedMode,
  onSelectMode,
  onStart,
}: LandingScreenProps) {
  const { theme } = useSeasonTheme();

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex min-h-[calc(100vh-80px)] w-full max-w-3xl flex-col items-center justify-center px-4 py-10 text-center sm:px-6"
    >
      {/* Season Label */}
      <div className="mb-4 text-xs font-medium tracking-wide text-neutral-500 dark:text-neutral-400">
        {theme.emoji} {theme.name} Edition
      </div>

      {/* Clean Apple Headline */}
      <h1
        className="text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-6xl"
        style={{ fontFamily: theme.fontFamily }}
      >
        Photobooth
      </h1>

      <p className="mt-3 max-w-md text-sm text-neutral-600 dark:text-neutral-400 sm:text-base">
        {theme.tagline}. Photos stay on your device.
      </p>

      {/* Clean Mode Selector */}
      <div className="mt-9 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = selectedMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onSelectMode(m.id)}
              className={`apple-glass flex flex-col items-start rounded-2xl p-4 text-left transition active:scale-[0.98] ${
                active
                  ? "ring-2 ring-[var(--theme-primary)]"
                  : "opacity-80 hover:opacity-100"
              }`}
            >
              <div
                className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl transition-colors"
                style={{
                  background: active ? theme.palette.primary : "rgba(120, 120, 128, 0.14)",
                  color: active ? "#FFFFFF" : "currentColor",
                }}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-sm font-semibold text-neutral-900 dark:text-white">
                {m.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                {m.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Primary Apple Button */}
      <button
        onClick={onStart}
        className="mt-8 rounded-full px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.97] sm:text-base"
        style={{ background: theme.palette.primary }}
      >
        Start
      </button>
    </motion.section>
  );
}
