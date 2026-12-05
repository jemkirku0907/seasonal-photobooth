import { SeasonThemeConfig, ThemeId } from "@/lib/themes/types";

export interface PlacedSticker {
  id: string;
  emoji: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  scale: number; // 0.5..2.5
  rotation: number; // radians
}

export interface CaptionOverlay {
  text: string;
  color: string;
  y: number; // normalized 0..1
}

export interface PartnerSessionPayload {
  version: 1;
  themeId: ThemeId;
  namesText: string;
  leftShots: (string | null)[];
  createdAt: number;
}

export function drawFrameOverlay(
  ctx: CanvasRenderingContext2D,
  frameId: string,
  width: number,
  height: number,
  theme: SeasonThemeConfig
) {
  if (!frameId || frameId === "none") return;

  ctx.save();
  const minSide = Math.min(width, height);
  const border = Math.round(minSide * 0.045);

  switch (frameId) {
    case "polaroid": {
      const bottom = Math.round(height * 0.14);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, border);
      ctx.fillRect(0, 0, border, height);
      ctx.fillRect(width - border, 0, border, height);
      ctx.fillRect(0, height - bottom, width, bottom);

      ctx.fillStyle = "#1D1D1F";
      ctx.font = `500 ${Math.round(minSide * 0.032)}px ${theme.captionFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const dateStr = new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      ctx.fillText(`${theme.emoji} ${theme.name} • ${dateStr}`, width / 2, height - bottom / 2);
      break;
    }

    case "film-strip": {
      const side = Math.round(width * 0.065);
      ctx.fillStyle = "#111114";
      ctx.fillRect(0, 0, side, height);
      ctx.fillRect(width - side, 0, side, height);
      ctx.fillRect(0, 0, width, border * 0.55);
      ctx.fillRect(0, height - border * 0.55, width, border * 0.55);

      ctx.fillStyle = "#F5F5F7";
      const holeH = Math.round(height * 0.036);
      const holeW = Math.round(side * 0.45);
      const step = Math.round(height * 0.075);
      for (let y = step * 0.6; y < height - holeH; y += step) {
        ctx.beginPath();
        ctx.roundRect((side - holeW) / 2, y, holeW, holeH, 4);
        ctx.roundRect(width - side + (side - holeW) / 2, y, holeW, holeH, 4);
        ctx.fill();
      }
      break;
    }

    case "christmas-lights": {
      ctx.strokeStyle = "#DC2626";
      ctx.lineWidth = border * 0.65;
      ctx.strokeRect(border * 0.32, border * 0.32, width - border * 0.64, height - border * 0.64);
      const bulbColors = ["#EF4444", "#22C55E", "#FBBF24", "#38BDF8"];
      const count = 14;
      for (let i = 0; i <= count; i++) {
        const bx = (i / count) * width;
        const c = bulbColors[i % bulbColors.length];
        ctx.fillStyle = c;
        ctx.shadowColor = c;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(bx, border * 0.65, minSide * 0.013, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      break;
    }

    case "valentine-lace": {
      ctx.strokeStyle = "rgba(244, 63, 94, 0.85)";
      ctx.lineWidth = border * 0.5;
      ctx.strokeRect(border * 0.3, border * 0.3, width - border * 0.6, height - border * 0.6);
      ctx.setLineDash([minSide * 0.02, minSide * 0.016]);
      ctx.strokeStyle = "#FBCFE8";
      ctx.lineWidth = 4;
      ctx.strokeRect(border * 0.72, border * 0.72, width - border * 1.44, height - border * 1.44);
      ctx.setLineDash([]);
      break;
    }

    case "summer-sunset": {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#F97316");
      grad.addColorStop(0.5, "#FACC15");
      grad.addColorStop(1, "#0EA5E9");
      ctx.strokeStyle = grad;
      ctx.lineWidth = border * 0.75;
      ctx.strokeRect(border * 0.38, border * 0.38, width - border * 0.76, height - border * 0.76);
      break;
    }

    case "fiesta-banderitas": {
      const colors = ["#EF4444", "#FACC15", "#22C55E", "#3B82F6", "#EC4899"];
      const flags = 12;
      const fw = width / flags;
      const fh = Math.round(height * 0.065);
      for (let i = 0; i < flags; i++) {
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.moveTo(i * fw, 0);
        ctx.lineTo((i + 1) * fw, 0);
        ctx.lineTo((i + 0.5) * fw, fh);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = border * 0.45;
      ctx.strokeRect(border * 0.22, border * 0.22, width - border * 0.44, height - border * 0.44);
      break;
    }

    case "rainy-window": {
      ctx.strokeStyle = "rgba(147, 197, 253, 0.75)";
      ctx.lineWidth = border * 0.6;
      ctx.strokeRect(border * 0.3, border * 0.3, width - border * 0.6, height - border * 0.6);
      break;
    }

    case "halloween-cobweb": {
      ctx.strokeStyle = "#A855F7";
      ctx.lineWidth = border * 0.5;
      ctx.strokeRect(border * 0.25, border * 0.25, width - border * 0.5, height - border * 0.5);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 2;
      const r = minSide * 0.24;
      for (const [cx, cy, sx, sy] of [
        [0, 0, 1, 1],
        [width, 0, -1, 1],
      ]) {
        for (let a = 0; a <= 4; a++) {
          const ang = (a / 4) * (Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + sx * Math.cos(ang) * r, cy + sy * Math.sin(ang) * r);
          ctx.stroke();
        }
        for (const frac of [0.35, 0.65, 0.95]) {
          ctx.beginPath();
          ctx.arc(
            cx,
            cy,
            r * frac,
            sx > 0 ? 0 : Math.PI / 2,
            sx > 0 ? Math.PI / 2 : Math.PI
          );
          ctx.stroke();
        }
      }
      break;
    }
  }
  ctx.restore();
}

/**
 * Composes a high-resolution 2-Column × 4-Row Couple Photobooth Strip PNG.
 * Left column = Person 1 (4 shots), Right column = Person 2 (4 shots).
 * The center seam between Left and Right is seamless (0px gap) so poses
 * like half-hearts, high-fives, or leaning together connect naturally!
 */
export async function composeCoupleTwoColumnStrip(params: {
  leftShots: (string | null)[];
  rightShots: (string | null)[];
  theme: SeasonThemeConfig;
  namesText?: string;
}): Promise<string> {
  const { leftShots, rightShots, theme, namesText } = params;
  const rows = Math.max(leftShots.length, rightShots.length, 4);

  const leftImages = await Promise.all(
    Array.from({ length: rows }, (_, i) =>
      leftShots[i] ? loadImage(leftShots[i]!) : Promise.resolve(null)
    )
  );
  const rightImages = await Promise.all(
    Array.from({ length: rows }, (_, i) =>
      rightShots[i] ? loadImage(rightShots[i]!) : Promise.resolve(null)
    )
  );

  const stripW = 1440;
  const padX = 64;
  const rowGap = 30;
  const headerH = 128;
  const footerH = 196;
  const pairW = stripW - padX * 2; // 1312
  const halfW = pairW / 2; // 656
  const rowH = 520; // crisp portrait-ish half frame per person (656x520)

  const stripH = headerH + rows * rowH + (rows - 1) * rowGap + footerH;

  const canvas = document.createElement("canvas");
  canvas.width = stripW;
  canvas.height = stripH;
  const ctx = canvas.getContext("2d")!;

  // Strip background
  ctx.fillStyle = theme.palette.stripBg;
  ctx.fillRect(0, 0, stripW, stripH);

  // Subtle inner frame accent
  ctx.strokeStyle = theme.palette.stripAccent;
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.45;
  ctx.strokeRect(24, 24, stripW - 48, stripH - 48);
  ctx.globalAlpha = 1;

  // Header
  ctx.fillStyle = theme.palette.stripText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 40px ${theme.fontFamily}`;
  ctx.fillText(`${theme.emoji}  ${theme.name.toUpperCase()}`, stripW / 2, 76);

  // Draw each row as a seamless Left + Right pair inside a rounded container
  for (let r = 0; r < rows; r++) {
    const y = headerH + r * (rowH + rowGap);
    const lImg = leftImages[r];
    const rImg = rightImages[r];

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(padX, y, pairW, rowH, 22);
    ctx.clip();

    // Left Column Photo
    if (lImg) {
      drawImageCover(ctx, lImg, padX, y, halfW, rowH);
    } else {
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(padX, y, halfW, rowH);
    }

    // Right Column Photo (seamless join at padX + halfW)
    if (rImg) {
      drawImageCover(ctx, rImg, padX + halfW, y, halfW, rowH);
    } else {
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(padX + halfW, y, halfW, rowH);
    }

    // Ultra-subtle hairline center divider
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(padX + halfW - 1, y, 2, rowH);

    ctx.restore();
  }

  // Footer Names + Date
  const dateStr = new Date().toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  ctx.fillStyle = theme.palette.stripText;
  ctx.font = `600 44px ${theme.captionFont}`;
  ctx.fillText(namesText?.trim() || "Lumina Duo", stripW / 2, stripH - 118);

  ctx.globalAlpha = 0.72;
  ctx.font = `500 28px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText(dateStr, stripW / 2, stripH - 64);

  return canvas.toDataURL("image/png", 1.0);
}

/**
 * Re-encodes a dataUrl to high-quality JPEG (~1200px) so a 4-shot long-distance
 * partner file stays compact (~400KB total) while staying super sharp.
 */
async function compressShotForShare(dataUrl: string): Promise<string> {
  const img = await loadImage(dataUrl);
  const maxW = 1080;
  const scale = Math.min(1, maxW / img.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.88);
}

/**
 * Creates a shareable `.lumina.json` File for Long-Distance Couple Mode.
 * Person 1 sends this file to Person 2 via Messenger, WhatsApp, iMessage, AirDrop, etc.
 */
export async function createPartnerSessionFile(params: {
  leftShots: (string | null)[];
  themeId: ThemeId;
  namesText: string;
}): Promise<File> {
  const compressed = await Promise.all(
    params.leftShots.map((s) => (s ? compressShotForShare(s) : Promise.resolve(null)))
  );
  const payload: PartnerSessionPayload = {
    version: 1,
    themeId: params.themeId,
    namesText: params.namesText,
    leftShots: compressed,
    createdAt: Date.now(),
  };
  const json = JSON.stringify(payload);
  return new File([json], `lumina-duo-left-${Date.now()}.lumina.json`, {
    type: "application/json",
  });
}

/**
 * Parses a `.lumina.json` file received from a long-distance partner.
 */
export async function parsePartnerSessionFile(file: File): Promise<PartnerSessionPayload> {
  const text = await file.text();
  const parsed = JSON.parse(text) as PartnerSessionPayload;
  if (
    !parsed ||
    parsed.version !== 1 ||
    !Array.isArray(parsed.leftShots) ||
    parsed.leftShots.length !== 4
  ) {
    throw new Error("Invalid partner session file.");
  }
  return parsed;
}

/**
 * Composes 4 captured shots into a high-resolution vertical Photo Strip PNG.
 */
export async function composePhotoStrip(params: {
  shots: string[];
  theme: SeasonThemeConfig;
  caption?: string;
}): Promise<string> {
  const { shots, theme, caption } = params;
  const images = await Promise.all(shots.map((src) => loadImage(src)));

  const stripW = 1080;
  const pad = 64;
  const gap = 36;
  const photoW = stripW - pad * 2;
  const photoH = Math.round(photoW * 0.75);
  const headerH = 120;
  const footerH = 190;
  const stripH = headerH + images.length * photoH + (images.length - 1) * gap + footerH;

  const canvas = document.createElement("canvas");
  canvas.width = stripW;
  canvas.height = stripH;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = theme.palette.stripBg;
  ctx.fillRect(0, 0, stripW, stripH);

  ctx.strokeStyle = theme.palette.stripAccent;
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, stripW - 48, stripH - 48);

  ctx.fillStyle = theme.palette.stripText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 40px ${theme.fontFamily}`;
  ctx.fillText(`${theme.emoji}  ${theme.name.toUpperCase()}`, stripW / 2, 74);

  images.forEach((img, idx) => {
    const y = headerH + idx * (photoH + gap);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, y, photoW, photoH, 24);
    ctx.clip();
    drawImageCover(ctx, img, pad, y, photoW, photoH);
    ctx.restore();
  });

  const dateStr = new Date().toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  ctx.fillStyle = theme.palette.stripText;
  ctx.font = `600 38px ${theme.captionFont}`;
  ctx.fillText(caption?.trim() || "Lumina Photobooth", stripW / 2, stripH - 115);

  ctx.globalAlpha = 0.72;
  ctx.font = `500 26px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText(dateStr, stripW / 2, stripH - 62);

  return canvas.toDataURL("image/png", 1.0);
}

/**
 * Bakes draggable stickers & text caption onto an exported high-res PNG.
 */
export async function bakeStickersAndCaption(params: {
  baseDataUrl: string;
  stickers: PlacedSticker[];
  caption?: CaptionOverlay | null;
  theme: SeasonThemeConfig;
}): Promise<string> {
  const { baseDataUrl, stickers, caption, theme } = params;
  if (stickers.length === 0 && !caption?.text?.trim()) {
    return baseDataUrl;
  }

  const img = await loadImage(baseDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);

  const minSide = Math.min(canvas.width, canvas.height);

  for (const s of stickers) {
    ctx.save();
    ctx.translate(s.x * canvas.width, s.y * canvas.height);
    ctx.rotate(s.rotation);
    const fontSize = Math.round(minSide * 0.1 * s.scale);
    ctx.font = `${fontSize}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(s.emoji, 0, 0);
    ctx.restore();
  }

  if (caption?.text?.trim()) {
    const cx = canvas.width / 2;
    const cy = caption.y * canvas.height;
    const fontSize = Math.round(minSide * 0.048);
    ctx.save();
    ctx.font = `600 ${fontSize}px ${theme.captionFont}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = caption.color || "#FFFFFF";
    ctx.fillText(caption.text.trim(), cx, cy);
    ctx.restore();
  }

  return canvas.toDataURL("image/png", 1.0);
}

export function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource & { width: number; height: number },
  dx: number,
  dy: number,
  dWidth: number,
  dHeight: number
) {
  const sRatio = img.width / img.height;
  const dRatio = dWidth / dHeight;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (sRatio > dRatio) {
    sw = img.height * dRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / dRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dWidth, dHeight);
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
