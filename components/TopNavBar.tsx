"use client";

import { Images, Moon, Sparkles, Sun, Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import { useSeasonTheme } from "@/hooks/useSeasonTheme";

interface TopNavBarProps {
  onOpenThemePicker: () => void;
  onOpenGallery: () => void;
  onGoHome: () => void;
  galleryCount: number;
  isMuted: boolean;
  onToggleMute: () => void;
}

export function TopNavBar({
  onOpenThemePicker,
  onOpenGallery,
  onGoHome,
  galleryCount,
  isMuted,
  onToggleMute,
}: TopNavBarProps) {
  const { theme, isAuto, colorMode, toggleColorMode } = useSeasonTheme();

  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
        {/* Brand */}
        <button
          onClick={onGoHome}
          aria-label="Go to home screen"
          className="apple-pill flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold tracking-tight text-neutral-900 shadow-apple-sm transition active:scale-95 dark:text-white"
        >
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full text-xs text-white shadow-sm"
            style={{ background: theme.palette.primary }}
          >
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="hidden sm:inline">Lumina</span>
        </button>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Seasonal Theme Chip */}
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onOpenThemePicker}
            aria-label="Change seasonal theme"
            className="apple-pill flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-neutral-900 shadow-apple-sm transition hover:brightness-105 dark:text-white sm:px-3.5 sm:text-sm"
          >
            <span className="text-base leading-none">{theme.emoji}</span>
            <span className="max-w-[120px] truncate font-semibold sm:max-w-none">
              {theme.shortName}
            </span>
            {isAuto && (
              <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                auto
              </span>
            )}
          </motion.button>

          {/* Music / SFX Toggle */}
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={onToggleMute}
            aria-label={isMuted ? "Unmute sound and theme music" : "Mute sound and theme music"}
            title={isMuted ? "Enable sound & theme music" : `Playing: ${theme.music.name}`}
            className="apple-pill flex h-9 w-9 items-center justify-center rounded-full text-neutral-800 shadow-apple-sm transition hover:brightness-105 dark:text-neutral-100"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" style={{ color: theme.palette.primary }} />}
          </motion.button>

          {/* Light / Dark Toggle */}
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={toggleColorMode}
            aria-label={colorMode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="apple-pill flex h-9 w-9 items-center justify-center rounded-full text-neutral-800 shadow-apple-sm transition hover:brightness-105 dark:text-neutral-100"
          >
            {colorMode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </motion.button>

          {/* Session Gallery */}
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={onOpenGallery}
            aria-label="Open session photo gallery"
            className="apple-pill relative flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-neutral-800 shadow-apple-sm transition hover:brightness-105 dark:text-neutral-100"
          >
            <Images className="h-4 w-4" />
            <span className="hidden sm:inline">Gallery</span>
            {galleryCount > 0 && (
              <span
                className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                style={{ background: theme.palette.primary }}
              >
                {galleryCount}
              </span>
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
}
