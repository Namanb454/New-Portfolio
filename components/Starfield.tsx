"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  r: number;
  a: number;
  tw: number;
  ph: number;
  layer: 0 | 1 | 2;
  warm: boolean;
};

type Shooting = { x: number; y: number; vx: number; vy: number; life: number; max: number };

// how far each depth layer drifts per pixel scrolled
const DEPTH = [0.02, 0.06, 0.12];

export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let raf = 0;
    let running = true;
    let shooting: Shooting | null = null;
    let nextShoot = performance.now() + 3500 + Math.random() * 5000;
    let mx = 0;
    let my = 0;
    let tmx = 0;
    let tmy = 0;

    const seed = () => {
      const count = Math.min(440, Math.round((w * h) / 4000));
      stars = Array.from({ length: count }, () => {
        const roll = Math.random();
        const layer: Star["layer"] = roll < 0.62 ? 0 : roll < 0.9 ? 1 : 2;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: layer === 0 ? Math.random() * 0.6 + 0.3 : layer === 1 ? Math.random() * 0.8 + 0.6 : Math.random() * 1.1 + 0.9,
          a: Math.random() * 0.55 + 0.4,
          tw: Math.random() * 1.6 + 0.4,
          ph: Math.random() * Math.PI * 2,
          layer,
          warm: layer === 2 && Math.random() < 0.3,
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = window.innerWidth;
      const widthChanged = nextW !== w;
      w = nextW;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // mobile toolbars change only the height: keep the same sky
      if (widthChanged || stars.length === 0) seed();
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const sy = window.scrollY;
      mx += (tmx - mx) * 0.04;
      my += (tmy - my) * 0.04;

      for (const s of stars) {
        let y = (s.y - sy * DEPTH[s.layer] + my * (s.layer + 1) * 6) % h;
        if (y < 0) y += h;
        const x = s.x + mx * (s.layer + 1) * 8;
        ctx.globalAlpha = reduce ? s.a : s.a * (0.55 + 0.45 * Math.sin(t * 0.001 * s.tw + s.ph));
        if (s.r < 0.9) {
          ctx.fillStyle = "#dfe8ff";
          ctx.fillRect(x, y, s.r * 1.6, s.r * 1.6);
        } else {
          ctx.beginPath();
          ctx.arc(x, y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = s.warm ? "#ffe6b3" : "#eef3ff";
          ctx.fill();
        }
      }

      if (!reduce) {
        if (!shooting && t > nextShoot) {
          const fromLeft = Math.random() < 0.5;
          shooting = {
            x: fromLeft ? Math.random() * w * 0.5 : w * 0.5 + Math.random() * w * 0.5,
            y: Math.random() * h * 0.35,
            vx: (fromLeft ? 1 : -1) * (7 + Math.random() * 4),
            vy: 2.4 + Math.random() * 2,
            life: 0,
            max: 50 + Math.random() * 25,
          };
        }
        if (shooting) {
          const s = shooting;
          s.life += 1;
          s.x += s.vx;
          s.y += s.vy;
          const p = s.life / s.max;
          const alpha = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
          const tail = 14;
          const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * tail, s.y - s.vy * tail);
          grad.addColorStop(0, `rgba(255, 240, 210, ${alpha})`);
          grad.addColorStop(1, "rgba(255, 240, 210, 0)");
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * tail, s.y - s.vy * tail);
          ctx.stroke();
          if (s.life >= s.max) {
            shooting = null;
            nextShoot = t + 6000 + Math.random() * 9000;
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      draw(t);
      if (running) raf = requestAnimationFrame(loop);
    };

    const onResize = () => {
      resize();
      if (reduce) draw(0);
    };
    const onMove = (e: PointerEvent) => {
      tmx = e.clientX / w - 0.5;
      tmy = e.clientY / h - 0.5;
    };
    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!reduce && !running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
