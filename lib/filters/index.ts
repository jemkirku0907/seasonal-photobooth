export interface PhotoFilter {
  id: string;
  name: string;
  cssFilter: string;
  /** Optional post-pass on canvas (tint, vignette, VHS scanlines, bloom) */
  overlay?: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeMs: number
  ) => void;
  previewSwatch: string;
  themeOnly?: string;
}

function drawVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  color: string,
  strength = 0.45
) {
  const grad = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.28,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.72
  );
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, color);
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

export const FILTERS: Record<string, PhotoFilter> = {
  normal: {
    id: "normal",
    name: "Normal",
    cssFilter: "none",
    previewSwatch: "linear-gradient(135deg, #f5f5f7, #d1d5db)",
  },
  bw: {
    id: "bw",
    name: "B&W",
    cssFilter: "grayscale(100%) contrast(1.12)",
    previewSwatch: "linear-gradient(135deg, #111827, #9ca3af)",
    overlay: (ctx, w, h) => drawVignette(ctx, w, h, "rgba(0,0,0,0.65)", 0.35),
  },
  sepia: {
    id: "sepia",
    name: "Sepia",
    cssFilter: "sepia(85%) contrast(1.04) brightness(1.02)",
    previewSwatch: "linear-gradient(135deg, #78350f, #fde68a)",
    overlay: (ctx, w, h) => drawVignette(ctx, w, h, "rgba(69,26,3,0.55)", 0.35),
  },
  vintage: {
    id: "vintage",
    name: "Vintage Film",
    cssFilter: "contrast(0.95) brightness(1.04) saturate(0.82) sepia(28%)",
    previewSwatch: "linear-gradient(135deg, #b45309, #fcd34d)",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(255, 224, 178, 0.12)";
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      drawVignette(ctx, w, h, "rgba(38,20,8,0.7)", 0.42);
    },
  },
  "soft-beauty": {
    id: "soft-beauty",
    name: "Soft Beauty",
    cssFilter: "brightness(1.08) contrast(0.96) saturate(1.08)",
    previewSwatch: "linear-gradient(135deg, #ffe4e6, #fef3c7)",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.5, w * 0.75);
      grad.addColorStop(0, "rgba(255, 240, 245, 0.35)");
      grad.addColorStop(1, "rgba(255, 218, 224, 0.08)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    },
  },
  "retro-vhs": {
    id: "retro-vhs",
    name: "Retro VHS",
    cssFilter: "contrast(1.18) saturate(1.25) brightness(0.98)",
    previewSwatch: "linear-gradient(135deg, #ef4444, #3b82f6)",
    overlay: (ctx, w, h, timeMs) => {
      ctx.save();
      // Subtle chromatic aberration tint bars
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(255, 0, 80, 0.06)";
      ctx.fillRect(3, 0, w, h);
      ctx.fillStyle = "rgba(0, 220, 255, 0.06)";
      ctx.fillRect(-3, 0, w, h);

      // Scanlines
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
      const step = Math.max(4, Math.round(h / 140));
      for (let y = 0; y < h; y += step) {
        ctx.fillRect(0, y, w, Math.max(1, step * 0.35));
      }

      // Rolling VHS tracking bar
      const barY = ((timeMs * 0.06) % (h + 60)) - 30;
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.fillRect(0, barY, w, 14);
      ctx.restore();
    },
  },
  "dreamy-bloom": {
    id: "dreamy-bloom",
    name: "Dreamy Bloom",
    cssFilter: "brightness(1.1) contrast(0.92) saturate(1.18)",
    previewSwatch: "linear-gradient(135deg, #e0e7ff, #fce7f3)",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      grad.addColorStop(0, "rgba(255, 245, 255, 0.24)");
      grad.addColorStop(0.6, "rgba(224, 231, 255, 0.12)");
      grad.addColorStop(1, "rgba(196, 181, 253, 0.05)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    },
  },
  "pastel-pink": {
    id: "pastel-pink",
    name: "Pastel Pink",
    cssFilter: "brightness(1.07) contrast(0.95) saturate(1.14) hue-rotate(-6deg)",
    previewSwatch: "linear-gradient(135deg, #fbcfe8, #f9a8d4)",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(255, 182, 213, 0.16)";
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    },
  },
  "neon-night": {
    id: "neon-night",
    name: "Neon Night",
    cssFilter: "contrast(1.22) saturate(1.45) brightness(0.96) hue-rotate(8deg)",
    previewSwatch: "linear-gradient(135deg, #ec4899, #6366f1)",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "rgba(236, 72, 153, 0.18)");
      grad.addColorStop(0.5, "rgba(99, 102, 241, 0.1)");
      grad.addColorStop(1, "rgba(6, 182, 212, 0.2)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      drawVignette(ctx, w, h, "rgba(15, 5, 30, 0.6)", 0.45);
    },
  },
  // Theme-specific extras
  "warm-christmas": {
    id: "warm-christmas",
    name: "Warm Noel",
    cssFilter: "brightness(1.05) contrast(1.06) saturate(1.2) sepia(18%)",
    previewSwatch: "linear-gradient(135deg, #dc2626, #f59e0b)",
    themeOnly: "christmas",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      grad.addColorStop(0, "rgba(251, 191, 36, 0.2)");
      grad.addColorStop(1, "rgba(220, 38, 38, 0.12)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      drawVignette(ctx, w, h, "rgba(69, 10, 10, 0.55)", 0.35);
    },
  },
  "cool-winter": {
    id: "cool-winter",
    name: "Cool Winter",
    cssFilter: "brightness(1.05) contrast(1.05) saturate(0.95) hue-rotate(12deg)",
    previewSwatch: "linear-gradient(135deg, #38bdf8, #e0f2fe)",
    themeOnly: "christmas",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(125, 211, 252, 0.16)";
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    },
  },
  "rosy-blush": {
    id: "rosy-blush",
    name: "Rosy Blush",
    cssFilter: "brightness(1.08) contrast(0.97) saturate(1.22) hue-rotate(-8deg)",
    previewSwatch: "linear-gradient(135deg, #f43f5e, #fda4af)",
    themeOnly: "valentine",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.5, w * 0.75);
      grad.addColorStop(0, "rgba(255, 228, 230, 0.22)");
      grad.addColorStop(1, "rgba(244, 63, 94, 0.16)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    },
  },
  "golden-hour": {
    id: "golden-hour",
    name: "Golden Hour",
    cssFilter: "brightness(1.08) contrast(1.05) saturate(1.28) sepia(22%)",
    previewSwatch: "linear-gradient(135deg, #f97316, #fde047)",
    themeOnly: "summer",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "rgba(251, 146, 60, 0.24)");
      grad.addColorStop(0.55, "rgba(253, 224, 71, 0.12)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0.08)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    },
  },
  "fiesta-pop": {
    id: "fiesta-pop",
    name: "Fiesta Pop",
    cssFilter: "brightness(1.06) contrast(1.1) saturate(1.32)",
    previewSwatch: "linear-gradient(135deg, #2563eb, #facc15)",
    themeOnly: "graduation",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = "rgba(250, 204, 21, 0.14)";
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    },
  },
  "cozy-rain": {
    id: "cozy-rain",
    name: "Cozy Rain",
    cssFilter: "brightness(0.98) contrast(1.06) saturate(0.88) hue-rotate(6deg)",
    previewSwatch: "linear-gradient(135deg, #1d4ed8, #93c5fd)",
    themeOnly: "rainy",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(59, 130, 246, 0.14)";
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      drawVignette(ctx, w, h, "rgba(15, 23, 42, 0.55)", 0.35);
    },
  },
  "spooky-green": {
    id: "spooky-green",
    name: "Spooky Green",
    cssFilter: "contrast(1.22) brightness(0.94) saturate(1.3) hue-rotate(48deg)",
    previewSwatch: "linear-gradient(135deg, #22c55e, #581c87)",
    themeOnly: "halloween",
    overlay: (ctx, w, h) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "rgba(168, 85, 247, 0.18)");
      grad.addColorStop(1, "rgba(34, 197, 94, 0.18)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      drawVignette(ctx, w, h, "rgba(10, 0, 20, 0.72)", 0.5);
    },
  },
};

export function getFilterById(id: string): PhotoFilter {
  return FILTERS[id] ?? FILTERS.normal;
}

export function getOrderedFilters(defaultOrder: string[]): PhotoFilter[] {
  const seen = new Set<string>();
  const list: PhotoFilter[] = [];
  for (const id of defaultOrder) {
    if (FILTERS[id] && !seen.has(id)) {
      list.push(FILTERS[id]);
      seen.add(id);
    }
  }
  for (const key of Object.keys(FILTERS)) {
    if (!seen.has(key) && !FILTERS[key].themeOnly) {
      list.push(FILTERS[key]);
      seen.add(key);
    }
  }
  return list;
}
