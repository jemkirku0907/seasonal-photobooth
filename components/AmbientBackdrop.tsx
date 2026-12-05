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
      effectIntensity * 0.7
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
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-all duration-700"
      style={{
        background: colorMode === "dark" ? theme.palette.darkBg : theme.palette.lightBg,
      }}
    >
      {/* Subtle Apple-style atmospheric glow orbs */}
      <div
        className="absolute -left-24 -top-24 h-96 w-96 rounded-full blur-3xl transition-colors duration-700"
        style={{
          background: theme.palette.glow,
          opacity: colorMode === "dark" ? 0.55 : 0.35,
        }}
      />
      <div
        className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full blur-3xl transition-colors duration-700"
        style={{
          background: theme.palette.secondary,
          opacity: colorMode === "dark" ? 0.18 : 0.12,
        }}
      />
      <canvas ref={canvasRef} className="h-full w-full opacity-75" />
    </div>
  );
}
