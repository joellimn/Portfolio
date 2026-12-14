"use client";

import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  sway: number;
  alpha: number;
};

const BIN = 8;
const MAX_PILE = 34;

function makeFlake(width: number, anywhere: boolean): Flake {
  const r = 0.7 + Math.random() * 2.2;
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * window.innerHeight * 0.85 : -8 - Math.random() * 40,
    r,
    vy: 0.35 + Math.random() * 0.85 + r * 0.1,
    vx: -0.2 + Math.random() * 0.4,
    phase: Math.random() * Math.PI * 2,
    sway: 0.006 + Math.random() * 0.012,
    alpha: 0.55 + Math.random() * 0.4,
  };
}

function footerRect() {
  const nodes = document.querySelectorAll<HTMLElement>("footer.site-footer");
  for (const node of nodes) {
    const rect = node.getBoundingClientRect();
    if (rect.height > 100 && rect.width > 100) return rect;
  }
  return null;
}

function drawFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  ctx.beginPath();
  ctx.fillStyle = `rgba(176, 190, 208, ${alpha * 0.55})`;
  ctx.arc(x, y, r + 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function smooth(heights: Float32Array) {
  const out = new Float32Array(heights.length);
  for (let i = 0; i < heights.length; i++) {
    const a = heights[Math.max(0, i - 2)];
    const b = heights[Math.max(0, i - 1)];
    const c = heights[i];
    const d = heights[Math.min(heights.length - 1, i + 1)];
    const e = heights[Math.min(heights.length - 1, i + 2)];
    out[i] = (a + b * 2 + c * 3 + d * 2 + e) / 9;
  }
  return out;
}

export function AboutSnow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let sky: Flake[] = [];
    let spills: Flake[] = [];
    let heights = new Float32Array(0);
    let seeded = false;
    let loose = 0;
    let frame = 0;
    let running = true;
    let pointer: { x: number; y: number } | null = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const binCount = (width: number) => Math.max(1, Math.ceil(width / BIN));
    const binOf = (x: number, width: number) =>
      Math.max(0, Math.min(binCount(width) - 1, Math.floor(x / BIN)));

    const seedPile = (width: number) => {
      heights = new Float32Array(binCount(width));
      for (let i = 0; i < heights.length; i++) {
        const u = i / heights.length;
        heights[i] =
          14 +
          Math.sin(u * Math.PI * 4) * 7 +
          Math.sin(u * Math.PI * 11) * 4 +
          Math.sin(u * Math.PI * 23) * 2;
      }
    };

    const addSnow = (localX: number, width: number, amount: number) => {
      const b = binOf(localX, width);
      const spread = [1, 0.62, 0.28];
      for (let step = 0; step < spread.length; step += 1) {
        for (const sign of step === 0 ? [0] : [-step, step]) {
          const index = b + sign;
          if (index < 0 || index >= heights.length) continue;
          heights[index] = Math.min(MAX_PILE, heights[index] + amount * spread[step]);
        }
      }
    };

    const drawBank = (rect: DOMRect) => {
      const curve = smooth(heights);
      ctx.beginPath();
      ctx.moveTo(rect.left, rect.top + 6);
      const firstX = rect.left + BIN / 2;
      ctx.lineTo(firstX, rect.top - curve[0]);
      for (let i = 1; i < curve.length; i++) {
        const prevX = rect.left + (i - 0.5) * BIN;
        const prevY = rect.top - curve[i - 1];
        const x = rect.left + (i + 0.5) * BIN;
        const y = rect.top - curve[i];
        ctx.quadraticCurveTo(prevX, prevY, (prevX + x) / 2, (prevY + y) / 2);
      }
      const last = curve.length - 1;
      ctx.lineTo(rect.left + (last + 0.5) * BIN, rect.top - curve[last]);
      ctx.lineTo(rect.right, rect.top + 6);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(150, 162, 176, 0.55)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 1;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    };

    const spill = (rect: DOMRect) => {
      if (!pointer) return;
      const localX = pointer.x - rect.left;
      const above = rect.top - pointer.y;
      if (localX < 0 || localX > rect.width) return;
      const surface = heights[binOf(localX, rect.width)] ?? 0;
      if (above < -16 || above > surface + 22) return;

      for (let i = 0; i < heights.length; i++) {
        const x = (i + 0.5) * BIN;
        const dist = Math.abs(x - localX);
        if (dist > 78) continue;
        const falloff = 1 - dist / 78;
        const take = Math.min(heights[i], 2.4 * falloff);
        heights[i] -= take;
        loose += take;
      }

      if (loose < 4) return;
      const surfaceNow = heights[binOf(localX, rect.width)] ?? 0;
      const count = Math.min(5, Math.max(2, Math.round(loose / 2)));
      for (let n = 0; n < count; n += 1) {
        const r = 0.7 + Math.random() * 2.2;
        spills.push({
          x: pointer.x + (Math.random() - 0.5) * 28,
          y: rect.top - surfaceNow - Math.random() * 8,
          r,
          vy: 0.4 + Math.random() * 0.45,
          vx: (Math.random() - 0.5) * 1.3,
          phase: Math.random() * Math.PI * 2,
          sway: 0.008 + Math.random() * 0.012,
          alpha: 0.7 + Math.random() * 0.3,
        });
      }
      loose = 0;
    };

    const tick = () => {
      if (!running) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const rect = footerRect();
      if (rect && !seeded) {
        seedPile(rect.width);
        seeded = true;
      }
      if (rect && heights.length !== binCount(rect.width)) seedPile(rect.width);

      for (const flake of sky) {
        flake.phase += flake.sway;
        flake.x += flake.vx + Math.sin(flake.phase) * 0.4;
        flake.y += flake.vy;
        const pastFooter =
          rect &&
          flake.x >= rect.left &&
          flake.x <= rect.right &&
          flake.y + flake.r >= rect.top;
        if (pastFooter && rect) {
          const prev = flake.y - flake.vy;
          if (prev <= rect.top + 2) addSnow(flake.x - rect.left, rect.width, 1.1 + flake.r * 0.35);
          const next = makeFlake(width, false);
          flake.x = next.x;
          flake.y = next.y;
          flake.r = next.r;
          flake.vy = next.vy;
          flake.vx = next.vx;
          flake.phase = next.phase;
          flake.sway = next.sway;
          flake.alpha = next.alpha;
        } else if (flake.y - flake.r > height) {
          const next = makeFlake(width, false);
          flake.x = next.x;
          flake.y = next.y;
          flake.r = next.r;
          flake.vy = next.vy;
          flake.vx = next.vx;
          flake.phase = next.phase;
          flake.sway = next.sway;
          flake.alpha = next.alpha;
        } else if (flake.x < -12) {
          flake.x = width + 12;
        } else if (flake.x > width + 12) {
          flake.x = -12;
        }
      }

      spills = spills.filter((flake) => {
        flake.phase += flake.sway;
        flake.vy = Math.min(flake.vy + 0.09, 4.2);
        flake.x += flake.vx + Math.sin(flake.phase) * 0.25;
        flake.y += flake.vy;
        return flake.y - flake.r <= height + 30;
      });

      if (rect) spill(rect);

      ctx.clearRect(0, 0, width, height);
      for (const flake of sky) drawFlake(ctx, flake.x, flake.y, flake.r, flake.alpha);
      if (rect) drawBank(rect);
      for (const flake of spills) drawFlake(ctx, flake.x, flake.y, flake.r, flake.alpha);
      frame = requestAnimationFrame(tick);
    };

    const onResize = () => {
      resize();
      sky = Array.from({ length: Math.min(160, Math.round(window.innerWidth / 12)) }, () =>
        makeFlake(window.innerWidth, true),
      );
    };
    const onPointer = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
    };
    const onLeave = () => {
      pointer = null;
    };

    resize();
    sky = Array.from({ length: Math.min(160, Math.round(window.innerWidth / 12)) }, () =>
      makeFlake(window.innerWidth, true),
    );
    frame = requestAnimationFrame(tick);
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer);
    window.addEventListener("pointerleave", onLeave);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas ref={ref} className="pointer-events-none fixed inset-0 z-20 block h-full w-full" aria-hidden />
  );
}
