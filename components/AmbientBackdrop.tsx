"use client";

import { useEffect, useRef } from "react";
import { useSeasonTheme } from "@/hooks/useSeasonTheme";
import { AmbientParticleSystem } from "@/lib/effects/particles";

export function AmbientBackdrop() {
  const { theme, colorMode, effectIntensity } = useSeasonTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const systemRef = useRef<AmbientParticleSystem | null>(null);

  useEffect(() => {
    if (!systemRef.current) {
      systemRef.current = new AmbientParticleSystem();
    }
    systemRef.current.configure(
      theme.ambientEffect,
      theme.palette.confettiColors,
      effectIntensity * 0.5
    );
  }, [theme, effectIntensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const render = (timeMs: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      systemRef.current?.stepAndRender(ctx, window.innerWidth, window.innerHeight, timeMs);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-500"
      style={{
        background: colorMode === "dark" ? "#000000" : "#F5F5F7",
      }}
    >
      {/* Subtle top seasonal wash */}
      <div
        className="absolute inset-x-0 top-0 h-[420px] transition-opacity duration-500"
        style={{
          background: `linear-gradient(180deg, ${theme.palette.primary}18 0%, transparent 100%)`,
          opacity: colorMode === "dark" ? 0.7 : 0.45,
        }}
      />
      <canvas ref={canvasRef} className="h-full w-full opacity-55" />
    </div>
  );
}
