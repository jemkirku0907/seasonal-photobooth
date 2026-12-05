# Lumina Booth — Seasonal Web Photobooth

A privacy-first, Apple-inspired web photobooth built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **HTML5 Canvas**, and **MediaPipe Tasks Vision**. All photos, filters, face-tracked stickers, and session gallery storage stay 100% on the user's device.

## Features

- **Automatic Seasonal Theme System (`/lib/themes`)**:
  - **Oct 15 – Nov 5**: Halloween & Undas (overrides Christmas range)
  - **Sep 1 – Jan 6**: Christmas (Philippines "Ber months" starts early in September, ramping up snow & festive intensity in December)
  - **Jan 7 – Feb 20**: Valentine / Couple
  - **Feb 21 – Mar 31**: Summer Beach
  - **Apr 1 – Jun 30**: Graduation & Summer Fiesta
  - **Jul 1 – Aug 31**: Rainy Cozy
  - **Fallback**: Classic Studio
  - Tap the top-right **Theme Chip** anytime to switch themes or return to **Auto (by season)**. Manual selections persist in `localStorage`.
  - Adding a new theme is as simple as adding one config file in `/lib/themes/` and registering it in `/lib/themes/index.ts`.
- **Three Photobooth Modes**:
  - **Solo Portrait**: Single 1080p+ capture with real-time filters, MediaPipe face-tracked AR stickers, ambient effects, and themed/Polaroid/Film frames.
  - **Couple Half-Heart Mode**: Person 1 poses inside the left half-heart ghost guide; Shot 1 stays visible semi-transparently while Person 2 aligns on the right half-heart (with independent filter selection and separate Left/Right retake). Merges seamlessly into a themed 1600×1600 heart composite with names & date.
  - **Photo Strip**: 4-shot vertical strip with automatic countdown between shots and a themed border + date stamp.
- **Real-Time Canvas Filters & MediaPipe AR**:
  - Universal filters (Normal, B&W, Sepia, Vintage Film, Soft Beauty, Retro VHS, Dreamy Bloom, Pastel Pink, Neon Night) + theme-specific filters.
  - Face-tracked stickers (Santa hat, reindeer antlers + glowing red nose, heart glasses, rose crown, pumpkin hat, vampire fangs, shades, toga cap, honor sash, and more).
  - Optional **Gesture Shutter** (✌️ Peace sign or 👍 Thumbs up via MediaPipe Hand Landmarker).
- **Apple Glass UI & Polish**:
  - Light & Dark mode layered on top of every seasonal theme.
  - Draggable & resizable stickers + themed text caption tool on the Result screen.
  - Web Audio shutter SFX & synthesized per-theme ambient music (muted by default).
  - IndexedDB Session Gallery with single PNG download, delete, and **Download All as ZIP** (`jszip`).
  - Web Share API support + `Space` keyboard shortcut to capture.

## Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser and allow camera access.

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket — or deploy directly via CLI:
   ```bash
   npx vercel --prod
   ```
2. No environment variables or backend services are required.

## Project Structure

```text
app/                # Next.js App Router layout, global Apple glass CSS, main page
components/         # LandingScreen, CameraStudio, ResultScreen, TopNavBar, ThemePickerModal, GalleryDrawer
hooks/              # useCamera, useFaceTracking, useSeasonTheme
lib/themes/         # Modular seasonal theme config files + date detection
lib/filters/        # Real-time canvas filters & post-process overlays
lib/effects/        # Ambient particles, face-tracked vector stickers, frames & Half-Heart composer
lib/audio/          # Web Audio shutter SFX & per-theme ambient music engine
lib/storage/        # IndexedDB session gallery & ZIP exporter
```
