import { HeartStyleConfig, SeasonThemeConfig } from "@/lib/themes/types";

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

      // Sprocket holes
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
      // Corner cobweb lines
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
 * Defines a clean parametric full heart path centered at (cx, cy) with size `size`.
 */
export function traceHeartPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  const topY = cy - size * 0.28;
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.48);
  // Left lobe
  ctx.bezierCurveTo(
    cx - size * 0.58,
    cy + size * 0.14,
    cx - size * 0.62,
    topY - size * 0.24,
    cx - size * 0.28,
    topY - size * 0.24
  );
  ctx.bezierCurveTo(
    cx - size * 0.08,
    topY - size * 0.24,
    cx,
    topY - size * 0.06,
    cx,
    topY + size * 0.02
  );
  // Right lobe
  ctx.bezierCurveTo(
    cx,
    topY - size * 0.06,
    cx + size * 0.08,
    topY - size * 0.24,
    cx + size * 0.28,
    topY - size * 0.24
  );
  ctx.bezierCurveTo(
    cx + size * 0.62,
    topY - size * 0.24,
    cx + size * 0.58,
    cy + size * 0.14,
    cx,
    cy + size * 0.48
  );
  ctx.closePath();
}

/**
 * Draws the live half-heart ghost guide on the camera preview canvas.
 */
export function drawHalfHeartGuide(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  side: "left" | "right",
  heartStyle: HeartStyleConfig,
  leftShotImage?: HTMLImageElement | null
) {
  const cx = width / 2;
  const cy = height * 0.52;
  const size = Math.min(width, height) * 0.78;

  ctx.save();

  // If on Person 2 (right side) and Person 1's shot exists, render Person 1 semi-transparently inside the left half-heart!
  if (side === "right" && leftShotImage) {
    ctx.save();
    traceHeartPath(ctx, cx, cy, size);
    ctx.clip();
    ctx.beginPath();
    ctx.rect(0, 0, cx, height);
    ctx.clip();
    ctx.globalAlpha = 0.78;
    drawImageCover(ctx, leftShotImage, 0, 0, width, height);
    ctx.restore();
  }

  // Dim outside the active half slightly so the user knows where to pose
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  traceHeartPath(ctx, cx, cy, size);
  ctx.fill("evenodd");
  ctx.restore();

  // Draw the glowing heart outline
  ctx.save();
  traceHeartPath(ctx, cx, cy, size);
  ctx.shadowColor = heartStyle.glowColor;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = heartStyle.strokeColor;
  ctx.lineWidth = Math.max(4, size * 0.012);
  if (heartStyle.pattern === "candy-cane" || heartStyle.pattern === "dashed-gold") {
    ctx.setLineDash([16, 12]);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Vertical center seam line
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(cx, cy - size * 0.34);
  ctx.lineTo(cx, cy + size * 0.48);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Highlight active side label pill
  const label = side === "left" ? "Person 1 • Pose Left" : "Person 2 • Pose Right";
  const labelX = side === "left" ? cx - size * 0.25 : cx + size * 0.25;
  const labelY = cy - size * 0.44;
  ctx.font = `600 ${Math.max(13, Math.round(size * 0.032))}px -apple-system, BlinkMacSystemFont, sans-serif`;
  const metrics = ctx.measureText(label);
  const padX = 14;
  const pillW = metrics.width + padX * 2;
  const pillH = 30;

  ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
  ctx.beginPath();
  ctx.roundRect(labelX - pillW / 2, labelY - pillH / 2, pillW, pillH, 999);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, labelX, labelY);

  ctx.restore();
}

/**
 * Merges Person 1 (left half) and Person 2 (right half) into a seamless 1080p+ heart composite PNG.
 */
export async function composeCoupleHalfHeart(params: {
  leftDataUrl: string;
  rightDataUrl: string;
  theme: SeasonThemeConfig;
  namesText?: string;
  dateText?: string;
}): Promise<string> {
  const { leftDataUrl, rightDataUrl, theme, namesText, dateText } = params;
  const [leftImg, rightImg] = await Promise.all([loadImage(leftDataUrl), loadImage(rightDataUrl)]);

  const width = 1600;
  const height = 1600;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const hs = theme.heartStyle;

  // Rich themed backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, hs.bgGradient[0]);
  bgGrad.addColorStop(1, hs.bgGradient[1]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Ambient soft radial glow behind the heart
  const cx = width / 2;
  const cy = height * 0.47;
  const size = 1220;

  const glowGrad = ctx.createRadialGradient(cx, cy, size * 0.1, cx, cy, size * 0.68);
  glowGrad.addColorStop(0, hs.glowColor);
  glowGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, width, height);

  // Clip Left Half
  ctx.save();
  traceHeartPath(ctx, cx, cy, size);
  ctx.clip();
  ctx.beginPath();
  ctx.rect(0, 0, cx + 1, height);
  ctx.clip();
  drawImageCover(ctx, leftImg, 0, 0, width, height);
  ctx.restore();

  // Clip Right Half
  ctx.save();
  traceHeartPath(ctx, cx, cy, size);
  ctx.clip();
  ctx.beginPath();
  ctx.rect(cx - 1, 0, width - cx + 1, height);
  ctx.clip();
  drawImageCover(ctx, rightImg, 0, 0, width, height);
  ctx.restore();

  // Soft center seam blend so the two halves merge seamlessly
  ctx.save();
  traceHeartPath(ctx, cx, cy, size);
  ctx.clip();
  const seamGrad = ctx.createLinearGradient(cx - 24, 0, cx + 24, 0);
  seamGrad.addColorStop(0, "rgba(255,255,255,0)");
  seamGrad.addColorStop(0.5, "rgba(255,255,255,0.16)");
  seamGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = seamGrad;
  ctx.fillRect(cx - 24, 0, 48, height);
  ctx.restore();

  // Themed Heart Border
  ctx.save();
  traceHeartPath(ctx, cx, cy, size);
  ctx.shadowColor = hs.glowColor;
  ctx.shadowBlur = 42;
  ctx.lineWidth = 18;
  ctx.strokeStyle = hs.strokeColor;
  ctx.stroke();

  if (hs.pattern === "candy-cane" && hs.secondaryStrokeColor) {
    ctx.shadowBlur = 0;
    ctx.setLineDash([34, 34]);
    ctx.strokeStyle = hs.secondaryStrokeColor;
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (hs.pattern === "neon" && hs.secondaryStrokeColor) {
    ctx.shadowColor = hs.secondaryStrokeColor;
    ctx.shadowBlur = 24;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 5;
    ctx.stroke();
  } else if (hs.pattern === "dashed-gold" && hs.secondaryStrokeColor) {
    ctx.shadowBlur = 0;
    ctx.setLineDash([20, 14]);
    ctx.strokeStyle = hs.secondaryStrokeColor;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Bottom typography (Names + Date + Theme badge)
  ctx.fillStyle = hs.textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const title = namesText?.trim() || `${theme.emoji} Together Forever`;
  ctx.font = `600 54px ${theme.fontFamily}`;
  ctx.fillText(title, cx, height - 185);

  const dateLine =
    dateText?.trim() ||
    new Date().toLocaleDateString(undefined, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  ctx.globalAlpha = 0.78;
  ctx.font = `500 30px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText(`${dateLine}  •  ${hs.accentBadge}`, cx, height - 115);

  return canvas.toDataURL("image/png", 1.0);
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
  const photoH = Math.round(photoW * 0.75); // 4:3 frames
  const headerH = 120;
  const footerH = 190;
  const stripH = headerH + images.length * photoH + (images.length - 1) * gap + footerH;

  const canvas = document.createElement("canvas");
  canvas.width = stripW;
  canvas.height = stripH;
  const ctx = canvas.getContext("2d")!;

  // Background
  ctx.fillStyle = theme.palette.stripBg;
  ctx.fillRect(0, 0, stripW, stripH);

  // Subtle decorative border
  ctx.strokeStyle = theme.palette.stripAccent;
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, stripW - 48, stripH - 48);

  // Header
  ctx.fillStyle = theme.palette.stripText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 40px ${theme.fontFamily}`;
  ctx.fillText(`${theme.emoji}  ${theme.name.toUpperCase()}`, stripW / 2, 74);

  // Photos
  images.forEach((img, idx) => {
    const y = headerH + idx * (photoH + gap);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, y, photoW, photoH, 24);
    ctx.clip();
    drawImageCover(ctx, img, pad, y, photoW, photoH);
    ctx.restore();
  });

  // Footer date & caption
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
