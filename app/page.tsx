"use client";

import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { CameraStudio, CoupleState } from "@/components/CameraStudio";
import { ConfettiBurst } from "@/components/ConfettiBurst";
import { GalleryDrawer } from "@/components/GalleryDrawer";
import { BoothMode, LandingScreen } from "@/components/LandingScreen";
import { ResultScreen } from "@/components/ResultScreen";
import { ThemePickerModal } from "@/components/ThemePickerModal";
import { TopNavBar } from "@/components/TopNavBar";
import { useSeasonTheme } from "@/hooks/useSeasonTheme";
import { soundEngine } from "@/lib/audio/soundEngine";
import {
  deleteGalleryPhoto,
  getAllGalleryPhotos,
  SavedPhoto,
  savePhotoToGallery,
} from "@/lib/storage/gallery";

type AppScreen = "landing" | "camera" | "result";

export default function PhotoboothPage() {
  const { theme } = useSeasonTheme();

  const [screen, setScreen] = useState<AppScreen>("landing");
  const [mode, setMode] = useState<BoothMode>("solo");
  const [themePickerOpen, setThemePickerOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [confettiKey, setConfettiKey] = useState(0);

  const [latestResultUrl, setLatestResultUrl] = useState<string | null>(null);
  const [latestPhotoId, setLatestPhotoId] = useState<string | null>(null);
  const [galleryPhotos, setGalleryPhotos] = useState<SavedPhoto[]>([]);

  const [coupleState, setCoupleState] = useState<CoupleState>({
    leftShot: null,
    rightShot: null,
    activeSide: "left",
    namesText: "",
  });

  // Load IndexedDB session gallery on mount
  useEffect(() => {
    getAllGalleryPhotos().then(setGalleryPhotos);
  }, []);

  // Switch theme ambient music seamlessly if unmuted
  useEffect(() => {
    if (!isMuted) {
      soundEngine.startMusic(theme.music);
    }
    return () => {
      soundEngine.stopMusic();
    };
  }, [theme.music, isMuted]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next, theme.music);
      return next;
    });
  }, [theme.music]);

  const handleCaptureComplete = useCallback(
    async (dataUrl: string, capturedMode: BoothMode) => {
      const id = `photo-${Date.now()}`;
      const record: SavedPhoto = {
        id,
        dataUrl,
        mode: capturedMode,
        themeId: theme.id,
        createdAt: Date.now(),
      };
      setLatestResultUrl(dataUrl);
      setLatestPhotoId(id);
      setScreen("result");

      await savePhotoToGallery(record);
      setGalleryPhotos((prev) => [record, ...prev]);
    },
    [theme.id]
  );

  const handleSaveEdited = useCallback(
    async (finalDataUrl: string) => {
      if (!latestPhotoId) return;
      const updated: SavedPhoto = {
        id: latestPhotoId,
        dataUrl: finalDataUrl,
        mode,
        themeId: theme.id,
        createdAt: Date.now(),
      };
      await savePhotoToGallery(updated);
      setGalleryPhotos((prev) =>
        prev.map((p) => (p.id === latestPhotoId ? updated : p))
      );
    },
    [latestPhotoId, mode, theme.id]
  );

  const handleDeletePhoto = useCallback(async (id: string) => {
    await deleteGalleryPhoto(id);
    setGalleryPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleRetakeAll = useCallback(() => {
    if (mode === "couple") {
      setCoupleState({
        leftShot: null,
        rightShot: null,
        activeSide: "left",
        namesText: coupleState.namesText,
      });
    }
    setScreen("camera");
  }, [mode, coupleState.namesText]);

  const handleRetakeCoupleSide = useCallback((side: "left" | "right") => {
    setCoupleState((prev) => ({
      ...prev,
      activeSide: side,
    }));
    setScreen("camera");
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden">
      <AmbientBackdrop />
      <ConfettiBurst triggerKey={confettiKey} colors={theme.palette.confettiColors} />

      <TopNavBar
        onOpenThemePicker={() => setThemePickerOpen(true)}
        onOpenGallery={() => setGalleryOpen(true)}
        onGoHome={() => setScreen("landing")}
        galleryCount={galleryPhotos.length}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      <AnimatePresence mode="wait">
        {screen === "landing" && (
          <LandingScreen
            key="landing"
            selectedMode={mode}
            onSelectMode={setMode}
            onStart={() => setScreen("camera")}
          />
        )}

        {screen === "camera" && (
          <CameraStudio
            key="camera"
            mode={mode}
            onChangeMode={(nextMode) => {
              setMode(nextMode);
              if (nextMode === "couple") {
                setCoupleState({
                  leftShot: null,
                  rightShot: null,
                  activeSide: "left",
                  namesText: "",
                });
              }
            }}
            coupleState={coupleState}
            onUpdateCoupleState={setCoupleState}
            onCaptureComplete={handleCaptureComplete}
            onTriggerConfetti={() => setConfettiKey((k) => k + 1)}
            latestPhotoThumb={galleryPhotos[0]?.dataUrl ?? null}
            onOpenGallery={() => setGalleryOpen(true)}
          />
        )}

        {screen === "result" && latestResultUrl && (
          <ResultScreen
            key="result"
            imageUrl={latestResultUrl}
            mode={mode}
            onRetakeAll={handleRetakeAll}
            onRetakeCoupleSide={mode === "couple" ? handleRetakeCoupleSide : undefined}
            onSaveEdited={handleSaveEdited}
          />
        )}
      </AnimatePresence>

      <ThemePickerModal
        open={themePickerOpen}
        onClose={() => setThemePickerOpen(false)}
      />

      <GalleryDrawer
        open={galleryOpen}
        photos={galleryPhotos}
        onClose={() => setGalleryOpen(false)}
        onDelete={handleDeletePhoto}
      />
    </main>
  );
}
