"use client";

import { useEffect, useRef } from "react";

type Flower = { x: number; y: number; s: number; c: number; ph: number };
type Fly = { x: number; y: number; vx: number; vy: number; s: number; ph: number };

const COLORS = ["255, 207, 122", "243, 154, 74", "255, 232, 170"];

/* Pre-rendered radial glow, tinted per colour, drawn additively. */
function makeSprite(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(0.25, `rgba(${rgb}, 0.55)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export default function Fireflies() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sprites = COLORS.map(makeSprite);

    let w = 0;
    let h = 0;
    let flowers: Flower[] = [];
    let flies: Fly[] = [];
    let raf = 0;
    let visible = true;

    const seed = () => {
      const n = Math.min(230, Math.round(w / 7));
      flowers = Array.from({ length: n }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * w,
          // denser and larger toward the bottom edge
          y: h * (0.8 + depth * 0.22),
          s: 4 + depth * 9,
          c: Math.floor(Math.random() * COLORS.length),
          ph: Math.random() * Math.PI * 2,
        };
      });
      flies = Array.from({ length: Math.min(28, Math.round(w / 45)) }, () => ({
        x: Math.random() * w,
        y: h * (0.25 + Math.random() * 0.6),
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.1 + Math.random() * 0.25),
        s: 6 + Math.random() * 8,
        ph: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const widthChanged = Math.round(rect.width) !== Math.round(w);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (widthChanged || flowers.length === 0) seed();
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const f of flowers) {
        const sway = reduce ? 0 : Math.sin(t * 0.0009 + f.ph) * 2.2;
        const pulse = reduce ? 0.8 : 0.65 + 0.35 * Math.sin(t * 0.0016 + f.ph);
        ctx.globalAlpha = pulse;
        const size = f.s * 2.6;
        ctx.drawImage(sprites[f.c], f.x + sway - size / 2, f.y - size / 2, size, size);
      }
      for (const f of flies) {
        if (!reduce) {
          f.x += f.vx + Math.sin(t * 0.001 + f.ph) * 0.2;
          f.y += f.vy;
          if (f.y < h * 0.05) {
            f.y = h * 0.85;
            f.x = Math.random() * w;
          }
        }
        ctx.globalAlpha = reduce ? 0.6 : 0.2 + 0.8 * Math.abs(Math.sin(t * 0.0018 + f.ph));
        ctx.drawImage(sprites[2], f.x - f.s, f.y - f.s, f.s * 2, f.s * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const loop = (t: number) => {
      draw(t);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    };

    resize();
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    // only animate while the hero is on screen
    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting && !document.hidden;
      if (visible && !was && !reduce) raf = requestAnimationFrame(loop);
      if (!visible) cancelAnimationFrame(raf);
    });
    io.observe(canvas);
    const onResize = () => {
      resize();
      if (reduce) draw(0);
    };
    window.addEventListener("resize", onResize);
    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
