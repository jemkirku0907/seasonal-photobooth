"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Archive, Download, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useSeasonTheme } from "@/hooks/useSeasonTheme";
import { downloadAllPhotosAsZip, SavedPhoto } from "@/lib/storage/gallery";

interface GalleryDrawerProps {
  open: boolean;
  photos: SavedPhoto[];
  onClose: () => void;
  onDelete: (id: string) => void;
}

export function GalleryDrawer({
  open,
  photos,
  onClose,
  onDelete,
}: GalleryDrawerProps) {
  const { theme } = useSeasonTheme();
  const [zipping, setZipping] = useState(false);

  const handleDownloadAll = async () => {
    setZipping(true);
    try {
      await downloadAllPhotosAsZip(photos);
    } finally {
      setZipping(false);
    }
  };

  const handleSingleDownload = (photo: SavedPhoto) => {
    const a = document.createElement("a");
    a.href = photo.dataUrl;
    a.download = `lumina-${photo.themeId}-${photo.mode}-${photo.createdAt}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="apple-glass relative z-10 flex h-full w-full max-w-md flex-col p-5 text-neutral-900 dark:text-white"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Session Gallery</h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {photos.length} {photos.length === 1 ? "photo" : "photos"} stored locally on this device
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close gallery"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-neutral-600 transition hover:bg-black/10 dark:bg-white/10 dark:text-neutral-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {photos.length > 0 && (
              <button
                onClick={handleDownloadAll}
                disabled={zipping}
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98] disabled:opacity-60"
                style={{ background: theme.palette.primary }}
              >
                <Archive className="h-4 w-4" />
                <span>{zipping ? "Creating ZIP…" : `Download All (${photos.length}) as ZIP`}</span>
              </button>
            )}

            <div className="flex-1 overflow-y-auto pr-1">
              {photos.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-black/10 p-6 text-center dark:border-white/10">
                  <div className="text-3xl">{theme.emoji}</div>
                  <p className="mt-2 text-sm font-medium">No photos yet</p>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Your captured photos automatically appear here and stay private on your device.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="group relative overflow-hidden rounded-2xl border border-black/5 bg-black/5 dark:border-white/10 dark:bg-white/5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.dataUrl}
                        alt={`Captured ${photo.mode} photo`}
                        className="aspect-[4/5] w-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 via-black/35 to-transparent p-2">
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-medium capitalize text-white backdrop-blur-md">
                          {photo.mode}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleSingleDownload(photo)}
                            aria-label="Download photo"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition hover:bg-white/35"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onDelete(photo.id)}
                            aria-label="Delete photo"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500/80 text-white backdrop-blur-md transition hover:bg-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
