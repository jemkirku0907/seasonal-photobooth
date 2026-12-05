export type ThemeId =
  | "christmas"
  | "valentine"
  | "summer"
  | "graduation"
  | "rainy"
  | "halloween"
  | "classic";

export type AmbientEffectType =
  | "snow"
  | "hearts"
  | "bubbles"
  | "confetti"
  | "rain"
  | "ghosts"
  | "sparkles";

export type FaceAnchor =
  | "forehead"
  | "eyes"
  | "nose"
  | "mouth"
  | "ears"
  | "cheeks"
  | "shoulders";

export interface FaceStickerConfig {
  id: string;
  label: string;
  emoji: string;
  anchor: FaceAnchor;
  scale: number;
  offsetY: number;
  renderType:
    | "santa-hat"
    | "reindeer"
    | "elf-ears"
    | "mistletoe"
    | "snowflake-crown"
    | "cupid-wings"
    | "heart-glasses"
    | "rose-crown"
    | "pumpkin-hat"
    | "vampire-fangs"
    | "sunglasses"
    | "flower-crown"
    | "toga-cap"
    | "sash"
    | "umbrella-hat"
    | "sparkle-crown";
}

export interface DraggableStickerItem {
  id: string;
  label: string;
  emoji?: string;
  svgType?:
    | "candy-cane"
    | "snowflake"
    | "heart-gloss"
    | "ghost"
    | "palm"
    | "grad-cap"
    | "raindrop"
    | "sparkle";
}

export interface HeartStyleConfig {
  id: string;
  strokeColor: string;
  secondaryStrokeColor?: string;
  glowColor: string;
  pattern: "solid" | "candy-cane" | "neon" | "gradient" | "dashed-gold";
  bgGradient: [string, string];
  textColor: string;
  accentBadge: string;
}

export interface ThemeMusicProfile {
  name: string;
  tempoBpm: number;
  notes: number[]; // Frequencies in Hz
  waveform: OscillatorType;
  padChords: number[][];
}

export interface ThemePalette {
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  lightBg: string;
  darkBg: string;
  lightSurface: string;
  darkSurface: string;
  stripBg: string;
  stripText: string;
  stripAccent: string;
  confettiColors: string[];
}

export interface SeasonThemeConfig {
  id: ThemeId;
  name: string;
  shortName: string;
  emoji: string;
  tagline: string;
  dateRangeLabel: string;
  palette: ThemePalette;
  fontFamily: string;
  captionFont: string;
  ambientEffect: AmbientEffectType;
  ambientIntensityDefault: number; // 0.5 - 1.5
  defaultFilterOrder: string[];
  themeFilters: string[];
  faceStickers: FaceStickerConfig[];
  draggableStickers: DraggableStickerItem[];
  frames: string[];
  heartStyle: HeartStyleConfig;
  music: ThemeMusicProfile;
}
