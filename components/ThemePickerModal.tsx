"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles, X } from "lucide-react";
import { useSeasonTheme } from "@/hooks/useSeasonTheme";
import { detectSeasonFromDate, THEMES } from "@/lib/themes";

interface ThemePickerModalProps {
  open: boolean;
  onClose: () => void;
}

export function ThemePickerModal({ open, onClose }: ThemePickerModalProps) {
  const { preference, setThemePreference, allThemes, theme } = useSeasonTheme();
  const autoDetected = detectSeasonFromDate(new Date());
  const autoTheme = THEMES[autoDetected.themeId];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
          />

          {/* Modal Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="apple-glass relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[28px] p-5 text-neutral-900 dark:text-white sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Seasonal Theme</h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Changes colors, filters, stickers, frames & music
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close theme picker"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-neutral-600 transition hover:bg-black/10 dark:bg-white/10 dark:text-neutral-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Auto option */}
            <button
              onClick={() => {
                setThemePreference("auto");
                onClose();
              }}
              className={`mb-3 flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                preference === "auto"
                  ? "border-[var(--theme-primary)] bg-[var(--theme-primary)]/10"
                  : "border-black/5 bg-black/[0.03] hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                  style={{ background: autoTheme.palette.primary }}
                >
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <span>Auto (by season)</span>
                    <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-medium dark:bg-white/10">
                      {autoTheme.emoji} {autoTheme.shortName}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {autoDetected.seasonNote} • Synced to your local date
                  </p>
                </div>
              </div>
              {preference === "auto" && (
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white"
                  style={{ background: theme.palette.primary }}
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              )}
            </button>

            <div className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              All Themes
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {allThemes.map((t) => {
                const selected = preference === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setThemePreference(t.id);
                      onClose();
                    }}
                    className={`flex items-center justify-between rounded-2xl border p-3 text-left transition ${
                      selected
                        ? "border-[var(--theme-primary)] bg-[var(--theme-primary)]/10"
                        : "border-black/5 bg-black/[0.03] hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg shadow-sm"
                        style={{
                          background: `linear-gradient(135deg, ${t.palette.primary}, ${t.palette.secondary})`,
                        }}
                      >
                        {t.emoji}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">{t.name}</div>
                        <div className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {t.dateRangeLabel}
                        </div>
                      </div>
                    </div>
                    {selected && (
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white"
                        style={{ background: t.palette.primary }}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
