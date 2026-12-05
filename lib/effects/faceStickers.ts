import { FaceStickerConfig } from "@/lib/themes/types";

export interface FaceLandmarksData {
  /** Normalized 0..1 coordinates (already mirrored if preview is mirrored) */
  forehead: { x: number; y: number };
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  noseTip: { x: number; y: number };
  mouthCenter: { x: number; y: number };
  leftEar: { x: number; y: number };
  rightEar: { x: number; y: number };
  chin: { x: number; y: number };
  /** Distance between eyes in normalized coordinates (0..1) */
  eyeDistance: number;
  /** Roll angle in radians */
  roll: number;
}

export function drawFaceSticker(
  ctx: CanvasRenderingContext2D,
  sticker: FaceStickerConfig,
  face: FaceLandmarksData,
  width: number,
  height: number
) {
  const faceWidthPx = Math.max(face.eyeDistance * width * 2.35, width * 0.14);
  const scale = faceWidthPx * sticker.scale;

  let anchorX = face.forehead.x * width;
  let anchorY = face.forehead.y * height;

  switch (sticker.anchor) {
    case "forehead":
      anchorX = face.forehead.x * width;
      anchorY = face.forehead.y * height + sticker.offsetY * faceWidthPx * 0.55;
      break;
    case "eyes":
      anchorX = ((face.leftEye.x + face.rightEye.x) / 2) * width;
      anchorY = ((face.leftEye.y + face.rightEye.y) / 2) * height + sticker.offsetY * faceWidthPx;
      break;
    case "nose":
      anchorX = face.noseTip.x * width;
      anchorY = face.noseTip.y * height;
      break;
    case "mouth":
      anchorX = face.mouthCenter.x * width;
      anchorY = face.mouthCenter.y * height + sticker.offsetY * faceWidthPx;
      break;
    case "ears":
      anchorX = ((face.leftEar.x + face.rightEar.x) / 2) * width;
      anchorY = ((face.leftEar.y + face.rightEar.y) / 2) * height;
      break;
    case "shoulders":
      anchorX = face.chin.x * width;
      anchorY = face.chin.y * height + faceWidthPx * (0.45 + sticker.offsetY * 0.4);
      break;
    default:
      break;
  }

  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.rotate(face.roll);

  switch (sticker.renderType) {
    case "santa-hat":
      drawSantaHat(ctx, scale);
      break;
    case "reindeer":
      drawReindeer(ctx, scale, face, width, height, anchorX, anchorY);
      break;
    case "elf-ears":
      drawElfEars(ctx, faceWidthPx);
      break;
    case "mistletoe":
      drawMistletoe(ctx, scale);
      break;
    case "snowflake-crown":
      drawSnowflakeCrown(ctx, scale);
      break;
    case "heart-glasses":
      drawHeartGlasses(ctx, scale);
      break;
    case "rose-crown":
      drawRoseCrown(ctx, scale);
      break;
    case "cupid-wings":
      drawCupidWings(ctx, scale);
      break;
    case "pumpkin-hat":
      drawPumpkinHat(ctx, scale);
      break;
    case "vampire-fangs":
      drawVampireFangs(ctx, scale);
      break;
    case "sunglasses":
      drawSunglasses(ctx, scale);
      break;
    case "flower-crown":
      drawFlowerCrown(ctx, scale);
      break;
    case "toga-cap":
      drawTogaCap(ctx, scale);
      break;
    case "sash":
      drawHonorSash(ctx, scale);
      break;
    case "umbrella-hat":
      drawUmbrellaHat(ctx, scale);
      break;
    case "sparkle-crown":
      drawSparkleCrown(ctx, scale);
      break;
  }

  ctx.restore();
}

function drawSantaHat(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.65;
  const h = s * 0.6;
  // Red hat body
  ctx.fillStyle = "#DC2626";
  ctx.beginPath();
  ctx.moveTo(-w * 0.52, h * 0.12);
  ctx.quadraticCurveTo(-w * 0.1, -h * 0.95, w * 0.52, -h * 0.25);
  ctx.quadraticCurveTo(w * 0.22, -h * 0.1, w * 0.46, h * 0.12);
  ctx.closePath();
  ctx.fill();

  // White fluffy trim
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(0,0,0,0.22)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.roundRect(-w * 0.56, 0, w * 1.12, h * 0.24, h * 0.12);
  ctx.fill();

  // Pom-pom
  ctx.beginPath();
  ctx.arc(w * 0.52, -h * 0.22, h * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawReindeer(
  ctx: CanvasRenderingContext2D,
  s: number,
  face: FaceLandmarksData,
  width: number,
  height: number,
  anchorX: number,
  anchorY: number
) {
  const w = s * 0.55;
  ctx.strokeStyle = "#78350F";
  ctx.lineWidth = Math.max(5, s * 0.045);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * w * 0.28, 0);
    ctx.lineTo(dir * w * 0.55, -w * 0.65);
    ctx.moveTo(dir * w * 0.42, -w * 0.34);
    ctx.lineTo(dir * w * 0.72, -w * 0.42);
    ctx.moveTo(dir * w * 0.48, -w * 0.48);
    ctx.lineTo(dir * w * 0.32, -w * 0.72);
    ctx.stroke();
  }

  // Glowing red nose at noseTip
  ctx.restore();
  ctx.save();
  const nx = face.noseTip.x * width;
  const ny = face.noseTip.y * height;
  const nr = Math.max(8, s * 0.085);
  const grad = ctx.createRadialGradient(nx - nr * 0.3, ny - nr * 0.3, nr * 0.1, nx, ny, nr);
  grad.addColorStop(0, "#FCA5A5");
  grad.addColorStop(0.45, "#EF4444");
  grad.addColorStop(1, "#991B1B");
  ctx.shadowColor = "rgba(239, 68, 68, 0.75)";
  ctx.shadowBlur = 16;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(nx, ny, nr, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Re-translate to keep restore balanced
  ctx.translate(anchorX, anchorY);
}

function drawElfEars(ctx: CanvasRenderingContext2D, faceWidthPx: number) {
  const r = faceWidthPx * 0.55;
  for (const dir of [-1, 1]) {
    ctx.fillStyle = "#FDBA74";
    ctx.strokeStyle = "#EA580C";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dir * r * 0.85, -r * 0.12);
    ctx.quadraticCurveTo(dir * r * 1.48, -r * 0.35, dir * r * 1.55, -r * 0.02);
    ctx.quadraticCurveTo(dir * r * 1.2, r * 0.18, dir * r * 0.85, r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawMistletoe(ctx: CanvasRenderingContext2D, s: number) {
  const r = s * 0.28;
  ctx.fillStyle = "#16A34A";
  for (const angle of [-0.6, 0.6, -1.1, 1.1]) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.45, r * 0.24, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#EF4444";
  for (const [bx, by] of [
    [-r * 0.14, r * 0.2],
    [r * 0.14, r * 0.2],
    [0, r * 0.35],
  ]) {
    ctx.beginPath();
    ctx.arc(bx, by, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSnowflakeCrown(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.52;
  ctx.strokeStyle = "#E0F2FE";
  ctx.fillStyle = "#BAE6FD";
  ctx.shadowColor = "rgba(56, 189, 248, 0.7)";
  ctx.shadowBlur = 12;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, w * 0.25, w * 0.72, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.font = `${Math.round(s * 0.22)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("❄️", 0, -w * 0.48);
  ctx.font = `${Math.round(s * 0.15)}px sans-serif`;
  ctx.fillText("❄️", -w * 0.42, -w * 0.26);
  ctx.fillText("❄️", w * 0.42, -w * 0.26);
  ctx.shadowBlur = 0;
}

function drawHeartGlasses(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.42;
  ctx.strokeStyle = "#F43F5E";
  ctx.fillStyle = "rgba(251, 113, 133, 0.42)";
  ctx.lineWidth = Math.max(3.5, s * 0.028);

  // Bridge
  ctx.beginPath();
  ctx.moveTo(-w * 0.16, -w * 0.06);
  ctx.quadraticCurveTo(0, -w * 0.18, w * 0.16, -w * 0.06);
  ctx.stroke();

  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * w * 0.48, 0);
    const hs = w * 0.34;
    ctx.beginPath();
    ctx.moveTo(0, hs * 0.75);
    ctx.bezierCurveTo(-hs * 1.2, hs * 0.1, -hs * 1.0, -hs * 0.9, 0, -hs * 0.28);
    ctx.bezierCurveTo(hs * 1.0, -hs * 0.9, hs * 1.2, hs * 0.1, 0, hs * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawRoseCrown(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.55;
  ctx.strokeStyle = "#15803D";
  ctx.lineWidth = Math.max(4, s * 0.025);
  ctx.beginPath();
  ctx.arc(0, w * 0.3, w * 0.72, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  const roses = [-0.52, -0.26, 0, 0.26, 0.52];
  ctx.font = `${Math.round(s * 0.17)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  roses.forEach((p, idx) => {
    const x = p * w * 1.1;
    const y = -w * 0.38 + Math.abs(p) * w * 0.42;
    ctx.fillText(idx % 2 === 0 ? "🌹" : "🌸", x, y);
  });
}

function drawCupidWings(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.55;
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.strokeStyle = "rgba(251, 113, 133, 0.55)";
  ctx.lineWidth = 2.5;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(w * 0.28, 0);
    ctx.bezierCurveTo(w * 0.95, -w * 0.55, w * 1.15, -w * 0.05, w * 0.85, w * 0.28);
    ctx.bezierCurveTo(w * 0.7, w * 0.4, w * 0.45, w * 0.35, w * 0.28, w * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawPumpkinHat(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.58;
  const h = s * 0.44;
  ctx.fillStyle = "#EA580C";
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.15, w * 0.56, h * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#9A3412";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.15, w * 0.28, h * 0.46, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Stem
  ctx.fillStyle = "#15803D";
  ctx.beginPath();
  ctx.roundRect(-w * 0.07, -h * 0.82, w * 0.14, h * 0.28, 6);
  ctx.fill();
}

function drawVampireFangs(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.26;
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#E5E7EB";
  ctx.lineWidth = 1.5;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * w * 0.42, -w * 0.1);
    ctx.lineTo(dir * w * 0.58, -w * 0.1);
    ctx.lineTo(dir * w * 0.5, w * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawSunglasses(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.44;
  ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  ctx.strokeStyle = "#F5F5F7";
  ctx.lineWidth = Math.max(3, s * 0.022);

  // Bridge
  ctx.beginPath();
  ctx.moveTo(-w * 0.14, -w * 0.05);
  ctx.lineTo(w * 0.14, -w * 0.05);
  ctx.stroke();

  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.roundRect(dir === -1 ? -w * 0.94 : w * 0.14, -w * 0.24, w * 0.8, w * 0.46, [
      w * 0.12,
      w * 0.12,
      w * 0.28,
      w * 0.28,
    ]);
    ctx.fill();
    ctx.stroke();

    // Gloss reflection
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.moveTo(dir === -1 ? -w * 0.82 : w * 0.26, -w * 0.18);
    ctx.lineTo(dir === -1 ? -w * 0.56 : w * 0.52, -w * 0.18);
    ctx.lineTo(dir === -1 ? -w * 0.72 : w * 0.36, w * 0.12);
    ctx.lineTo(dir === -1 ? -w * 0.88 : w * 0.2, w * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  }
}

function drawFlowerCrown(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.55;
  const flowers = ["🌺", "🌼", "🌸", "🌻", "🌺"];
  ctx.font = `${Math.round(s * 0.18)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  flowers.forEach((f, idx) => {
    const p = (idx - 2) * 0.28;
    ctx.fillText(f, p * w * 1.15, -w * 0.38 + Math.abs(p) * w * 0.35);
  });
}

function drawTogaCap(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.68;
  const h = s * 0.42;
  // Cap base
  ctx.fillStyle = "#1E293B";
  ctx.beginPath();
  ctx.roundRect(-w * 0.34, -h * 0.16, w * 0.68, h * 0.32, 8);
  ctx.fill();

  // Mortarboard diamond
  ctx.fillStyle = "#0F172A";
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.66);
  ctx.lineTo(w * 0.65, -h * 0.24);
  ctx.lineTo(0, h * 0.12);
  ctx.lineTo(-w * 0.65, -h * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold tassel
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = Math.max(3, s * 0.02);
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.26);
  ctx.lineTo(w * 0.56, -h * 0.18);
  ctx.lineTo(w * 0.58, h * 0.36);
  ctx.stroke();

  ctx.fillStyle = "#FACC15";
  ctx.beginPath();
  ctx.arc(0, -h * 0.26, s * 0.025, 0, Math.PI * 2);
  ctx.fill();
}

function drawHonorSash(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.56;
  ctx.save();
  ctx.rotate(-0.52);
  ctx.fillStyle = "#1D4ED8";
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-w * 0.55, -w * 0.11, w * 1.1, w * 0.22, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FEF08A";
  ctx.font = `700 ${Math.max(12, Math.round(s * 0.075))}px -apple-system, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GRADUATE", 0, 1);
  ctx.restore();
}

function drawUmbrellaHat(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.65;
  ctx.fillStyle = "#3B82F6";
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.55, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#60A5FA";
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.26, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#E0F2FE";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -w * 0.55);
  ctx.lineTo(0, -w * 0.66);
  ctx.stroke();
}

function drawSparkleCrown(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 0.52;
  ctx.font = `${Math.round(s * 0.2)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✨", 0, -w * 0.45);
  ctx.font = `${Math.round(s * 0.14)}px sans-serif`;
  ctx.fillText("⭐", -w * 0.42, -w * 0.25);
  ctx.fillText("⭐", w * 0.42, -w * 0.25);
}
