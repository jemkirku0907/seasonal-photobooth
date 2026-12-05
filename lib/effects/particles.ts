import { AmbientEffectType } from "@/lib/themes/types";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rotation: number;
  vRot: number;
  color: string;
  phase: number;
}

export class AmbientParticleSystem {
  private particles: Particle[] = [];
  private type: AmbientEffectType = "snow";
  private colors: string[] = ["#ffffff"];
  private intensity = 1.0;

  configure(type: AmbientEffectType, colors: string[], intensity = 1.0) {
    const changed = this.type !== type || Math.abs(this.intensity - intensity) > 0.2;
    this.type = type;
    this.colors = colors.length > 0 ? colors : ["#ffffff"];
    this.intensity = intensity;
    if (changed || this.particles.length === 0) {
      this.initParticles();
    }
  }

  private getTargetCount(): number {
    const base =
      this.type === "rain"
        ? 70
        : this.type === "snow"
          ? 55
          : this.type === "confetti"
            ? 48
            : this.type === "ghosts"
              ? 16
              : 32;
    return Math.max(10, Math.round(base * this.intensity));
  }

  private initParticles() {
    const count = this.getTargetCount();
    this.particles = Array.from({ length: count }, () => this.spawnParticle(true));
  }

  private spawnParticle(randomY: boolean): Particle {
    const color = this.colors[Math.floor(Math.random() * this.colors.length)];
    const isUpward = this.type === "hearts" || this.type === "bubbles";

    return {
      x: Math.random(),
      y: randomY ? Math.random() : isUpward ? 1.08 : -0.08,
      vx:
        this.type === "rain"
          ? -0.0018
          : (Math.random() - 0.5) * (this.type === "ghosts" ? 0.002 : 0.0014),
      vy:
        this.type === "rain"
          ? 0.016 + Math.random() * 0.012
          : isUpward
            ? -(0.0018 + Math.random() * 0.0028)
            : 0.0016 + Math.random() * 0.0028,
      size:
        this.type === "rain"
          ? 12 + Math.random() * 14
          : this.type === "ghosts"
            ? 18 + Math.random() * 16
            : 6 + Math.random() * 12,
      alpha: 0.45 + Math.random() * 0.5,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.05,
      color,
      phase: Math.random() * Math.PI * 2,
    };
  }

  stepAndRender(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeMs: number,
    sparkleAnchor?: { x: number; y: number } | null
  ) {
    const scaleFactor = Math.min(width, height) / 720;

    ctx.save();
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += p.vx + Math.sin(timeMs * 0.0015 + p.phase) * (this.type === "rain" ? 0 : 0.0007);
      p.y += p.vy;
      p.rotation += p.vRot;

      if (p.y > 1.12 || p.y < -0.12 || p.x < -0.1 || p.x > 1.1) {
        this.particles[i] = this.spawnParticle(false);
        continue;
      }

      const px = p.x * width;
      const py = p.y * height;
      const sz = p.size * scaleFactor;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(px, py);

      switch (this.type) {
        case "snow": {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, sz);
          grad.addColorStop(0, "rgba(255,255,255,0.95)");
          grad.addColorStop(0.55, "rgba(255,255,255,0.45)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, sz, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "rain": {
          ctx.strokeStyle = "rgba(186, 230, 253, 0.6)";
          ctx.lineWidth = Math.max(1.2, 1.8 * scaleFactor);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-sz * 0.22, sz * 1.4);
          ctx.stroke();
          break;
        }
        case "hearts": {
          ctx.rotate(Math.sin(timeMs * 0.002 + p.phase) * 0.25);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          const s = sz * 0.55;
          ctx.moveTo(0, s * 0.4);
          ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.3, s * 0.6, 0, s * 1.5);
          ctx.bezierCurveTo(s * 1.3, s * 0.6, s, -s * 0.4, 0, s * 0.4);
          ctx.fill();
          break;
        }
        case "confetti": {
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-sz * 0.45, -sz * 0.22, sz * 0.9, sz * 0.44);
          break;
        }
        case "bubbles": {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
          ctx.lineWidth = Math.max(1, 1.5 * scaleFactor);
          ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // specular highlight
          ctx.fillStyle = "rgba(255,255,255,0.85)";
          ctx.beginPath();
          ctx.arc(-sz * 0.22, -sz * 0.22, sz * 0.16, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "ghosts": {
          ctx.font = `${Math.round(sz * 1.3)}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(i % 2 === 0 ? "👻" : "🦇", 0, 0);
          break;
        }
        case "sparkles": {
          const pulse = 0.6 + 0.4 * Math.sin(timeMs * 0.005 + p.phase);
          ctx.globalAlpha = p.alpha * pulse;
          ctx.fillStyle = p.color;
          drawFourPointStar(ctx, 0, 0, sz * 0.65);
          break;
        }
      }
      ctx.restore();
    }

    // Extra movement-following glitter sparkles if face/motion anchor is present
    if (sparkleAnchor) {
      for (let j = 0; j < 6; j++) {
        const angle = timeMs * 0.002 + (j * Math.PI * 2) / 6;
        const radius = (45 + (j % 3) * 24) * scaleFactor;
        const sx = sparkleAnchor.x + Math.cos(angle) * radius;
        const sy = sparkleAnchor.y + Math.sin(angle) * radius;
        const pulse = 0.5 + 0.5 * Math.sin(timeMs * 0.008 + j * 1.3);
        ctx.save();
        ctx.globalAlpha = 0.75 * pulse;
        ctx.fillStyle = "#FFF9DB";
        drawFourPointStar(ctx, sx, sy, 8 * scaleFactor * pulse);
        ctx.restore();
      }
    }

    ctx.restore();
  }
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
}
