"use client";

import { useEffect, useRef, useState } from "react";

/* The real website, running inside the page. It stays pinned while the visitor
   scrolls, and that scroll plays the site's own scroll story. */
export default function LiveSite({ name, src, scene }: { name: string; src: string; scene: string }) {
  const run = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const site = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const r = run.current, b = box.current, f = site.current;
    if (!r || !b || !f) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // lay the site out at a real screen width, then shrink it to fit the frame
    const fit = () => {
      const w = b.clientWidth, full = w < 700 ? 390 : 1360, s = w / full;
      f.style.width = `${full}px`;
      f.style.height = `${Math.ceil(b.clientHeight / s)}px`;
      f.style.transform = `scale(${s})`;
    };
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    fit();

    // let the page title finish arriving before the 3D takes over the processor
    const load = setTimeout(() => {
      f.src = src;
    }, 1100);

    let id = 0, shown = false;
    const start = performance.now();
    const tick = () => {
      id = requestAnimationFrame(tick);
      const doc = f.contentDocument, win = f.contentWindow;
      const el = doc?.querySelector<HTMLElement>(scene);
      if (!doc || !win || !el) return;
      if (!shown && (doc.querySelector(".ready, .is-ready") || performance.now() - start > 9000)) {
        shown = true;
        doc.documentElement.style.scrollbarWidth = "none";
        setReady(true);
      }
      const rect = r.getBoundingClientRect();
      // rendering 3D nobody can see would drain a phone's battery
      f.style.display = rect.bottom < -200 || rect.top > window.innerHeight + 200 ? "none" : "block";
      if (calm || f.style.display === "none") return;
      const top = parseFloat(getComputedStyle(b).top) || 0;
      const p = Math.min(1, Math.max(0, (top - rect.top) / Math.max(1, r.offsetHeight - b.offsetHeight)));
      const y = el.offsetTop + p * (el.offsetHeight - win.innerHeight);
      if (Math.abs(win.scrollY - y) > 0.5) win.scrollTo({ top: y, behavior: "instant" });
    };
    id = requestAnimationFrame(tick);
    return () => {
      clearTimeout(load);
      cancelAnimationFrame(id);
      ro.disconnect();
    };
  }, [scene, src]);

  return (
    <div ref={run} data-live-site className="mt-10 h-[520vh] motion-reduce:h-auto">
      <div
        ref={box}
        className="sticky top-20 h-[calc(100svh-104px)] overflow-hidden rounded-[3px] border border-[var(--line)] bg-black md:h-[min(calc(100svh-104px),720px)]"
      >
        <iframe
          ref={site}
          title={`${name} website, running live`}
          tabIndex={-1}
          inert
          className={`pointer-events-none absolute left-0 top-0 origin-top-left border-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      </div>
    </div>
  );
}
