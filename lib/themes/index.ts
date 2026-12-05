import { christmasTheme } from "./christmas";
import { classicTheme } from "./classic";
import { graduationTheme } from "./graduation";
import { halloweenTheme } from "./halloween";
import { rainyTheme } from "./rainy";
import { summerTheme } from "./summer";
import { SeasonThemeConfig, ThemeId } from "./types";
import { valentineTheme } from "./valentine";

export * from "./types";

export const THEMES: Record<ThemeId, SeasonThemeConfig> = {
  christmas: christmasTheme,
  valentine: valentineTheme,
  summer: summerTheme,
  graduation: graduationTheme,
  rainy: rainyTheme,
  halloween: halloweenTheme,
  classic: classicTheme,
};

export const THEME_LIST: SeasonThemeConfig[] = [
  christmasTheme,
  valentineTheme,
  summerTheme,
  graduationTheme,
  rainyTheme,
  halloweenTheme,
  classicTheme,
];

export interface DetectedSeasonResult {
  themeId: ThemeId;
  /**
   * For Christmas (Philippines Ber-months):
   * - Sep–Nov: 0.65 (early cozy Ber-months vibe)
   * - Dec 1 – Jan 6: 1.35 (full snow + peak Santa ramp-up)
   */
  effectIntensity: number;
  seasonNote: string;
}

/**
 * Detects the active seasonal theme based on the user's local date.
 * - Oct 15 to Nov 5: Halloween / Undas (overrides Christmas)
 * - Sep 1 to Jan 6: Christmas (Philippines Ber-months; ramps up in December)
 * - Jan 7 to Feb 20: Valentine / Couple
 * - Feb 21 to Mar 31: Summer / Beach
 * - Apr 1 to Jun 30: Graduation / Summer Fiesta
 * - Jul 1 to Aug 31: Rainy Season / Cozy
 * - Fallback: Classic
 */
export function detectSeasonFromDate(date: Date = new Date()): DetectedSeasonResult {
  const month = date.getMonth() + 1; // 1..12
  const day = date.getDate(); // 1..31
  const md = month * 100 + day; // e.g. Oct 15 => 1015

  // Override: Oct 15 to Nov 5 -> Halloween / Undas
  if (md >= 1015 && md <= 1105) {
    return {
      themeId: "halloween",
      effectIntensity: 1.15,
      seasonNote: "Spooky Season & Undas",
    };
  }

  // Sep 1 to Jan 6 -> Christmas (Philippines Ber-months)
  if (md >= 901 || md <= 106) {
    const isPeakDecember = md >= 1201 || md <= 106;
    return {
      themeId: "christmas",
      effectIntensity: isPeakDecember ? 1.4 : 0.7,
      seasonNote: isPeakDecember ? "Peak Christmas Snow" : "Ber-Months Early Glow",
    };
  }

  // Jan 7 to Feb 20 -> Valentine / Couple
  if (md >= 107 && md <= 220) {
    return {
      themeId: "valentine",
      effectIntensity: 1.1,
      seasonNote: "Love Season",
    };
  }

  // Feb 21 to Mar 31 -> Summer / Beach
  if (md >= 221 && md <= 331) {
    return {
      themeId: "summer",
      effectIntensity: 1.0,
      seasonNote: "Summer Escapes",
    };
  }

  // Apr 1 to Jun 30 -> Graduation / Summer Fiesta
  if (md >= 401 && md <= 630) {
    return {
      themeId: "graduation",
      effectIntensity: 1.1,
      seasonNote: "Graduation & Fiesta",
    };
  }

  // Jul 1 to Aug 31 -> Rainy Season / Cozy
  if (md >= 701 && md <= 831) {
    return {
      themeId: "rainy",
      effectIntensity: 1.0,
      seasonNote: "Cozy Rainy Days",
    };
  }

  return {
    themeId: "classic",
    effectIntensity: 0.8,
    seasonNote: "Studio Classic",
  };
}
