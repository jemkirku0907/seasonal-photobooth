"use client";

import { Aperture, Images, Moon, Sun, Volume2, VolumeX } from "lucide-react";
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
    <header className="sticky top-0 z-40 w-full px-4 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
        {/* Brand */}
        <button
          onClick={onGoHome}
          aria-label="Home"
          className="apple-pill flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold tracking-tight text-neutral-900 transition active:scale-95 dark:text-white"
        >
          <Aperture className="h-4 w-4" style={{ color: theme.palette.primary }} />
          <span>Lumina</span>
        </button>

        {/* Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={onOpenThemePicker}
            aria-label="Change seasonal theme"
            className="apple-pill flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-neutral-900 transition active:scale-95 dark:text-white sm:px-3.5"
          >
            <span className="text-sm leading-none">{theme.emoji}</span>
            <span className="font-semibold">{theme.shortName}</span>
            {isAuto && (
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                (auto)
              </span>
            )}
          </button>

          <button
            onClick={onToggleMute}
            aria-label={isMuted ? "Unmute audio" : "Mute audio"}
            title={isMuted ? "Sound off" : theme.music.name}
            className="apple-pill flex h-9 w-9 items-center justify-center rounded-full text-neutral-800 transition active:scale-95 dark:text-neutral-100"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" style={{ color: theme.palette.primary }} />
            )}
          </button>

          <button
            onClick={toggleColorMode}
            aria-label={colorMode === "dark" ? "Light mode" : "Dark mode"}
            className="apple-pill flex h-9 w-9 items-center justify-center rounded-full text-neutral-800 transition active:scale-95 dark:text-neutral-100"
          >
            {colorMode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            onClick={onOpenGallery}
            aria-label="Open gallery"
            className="apple-pill relative flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-neutral-800 transition active:scale-95 dark:text-neutral-100"
          >
            <Images className="h-4 w-4" />
            <span className="hidden sm:inline">Gallery</span>
            {galleryCount > 0 && (
              <span
                className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white"
                style={{ background: theme.palette.primary }}
              >
                {galleryCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
