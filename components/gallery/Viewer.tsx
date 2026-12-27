"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Screen } from "@/lib/gallery";

export type Box = { left: number; top: number; width: number; height: number };

const Icon = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

/* Runs one of the 3D sites inside the viewer, at a real screen width */
function Live({ name, src, poster, onExit }: { name: string; src: string; poster: string; onExit: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const b = box.current, f = frame.current;
    if (!b || !f) return;
    const fit = () => {
      const w = b.clientWidth, full = w < 700 ? 390 : Math.max(1200, Math.min(1440, w)), k = w / full;
      f.style.width = `${full}px`;
      f.style.height = `${Math.ceil(b.clientHeight / k)}px`;
      f.style.transform = `scale(${k})`;
    };
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    fit();
    const start = performance.now();
    const wait = setInterval(() => {
      if (!f.contentDocument?.querySelector(".ready, .is-ready") && performance.now() - start < 9000) return;
      clearInterval(wait);
      setReady(true);
      f.focus();
    }, 150);
    return () => {
      clearInterval(wait);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={box} className="gv-live">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <iframe
        ref={frame}
        src={src}
        title={`${name} website, running live`}
        onLoad={(e) => e.currentTarget.contentWindow?.addEventListener("keydown", (k) => { if (k.key === "Escape") onExit(); })}
        className={`absolute left-0 top-0 origin-top-left border-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
      />
      {!ready && <p role="status" className="absolute bottom-4 left-4 m-0 rounded-[3px] bg-[#161719] px-4 py-2 text-[15px]">Loading the 3D scene</p>}
    </div>
  );
}

export default function Viewer({ screens, start, from, home, onClose }: {
  screens: Screen[];
  start: Screen;
  from: Box | null;
  home: (key: string) => Box | null;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const swipe = useRef<number | null>(null);
  const shut = useRef(false);
  const [cur, setCur] = useState(start);
  const [live, setLive] = useState(false);
  const { work } = cur;
  const mine = work.shots;

  // the screen grows out of its place on the wall, and goes back to it
  const fly = useCallback((box: Box | null, back = false) => {
    const el = img.current;
    if (!el || !box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const r = el.getBoundingClientRect();
    if (!r.width) return null;
    const small = `translate(${box.left - r.left}px, ${box.top - r.top}px) scale(${box.width / r.width}, ${box.height / r.height})`;
    const keys = [{ transform: small }, { transform: "none" }];
    return el.animate(back ? keys.reverse() : keys, { duration: back ? 420 : 640, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: back ? "forwards" : "none" });
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d || d.open) return;
    d.showModal();
    fly(from);
  }, [fly, from]);

  const close = useCallback(() => {
    if (shut.current) return;
    shut.current = true;
    dialog.current?.classList.add("is-closing");
    const a = fly(home(cur.key), true);
    if (a) a.onfinish = onClose;
    else onClose();
  }, [cur.key, fly, home, onClose]);

  useEffect(() => {
    dialog.current?.querySelector('.gv-thumbs [aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [cur.key]);

  const step = useCallback((n: number) => {
    setLive(false);
    setCur((c) => {
      const i = screens.findIndex((s) => s.key === c.key);
      return screens[(i + n + screens.length) % screens.length];
    });
  }, [screens]);

  const pick = (src: string) => {
    setLive(false);
    setCur({ ...mine.find((s) => s.src === src)!, work, key: src });
  };

  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      className="gv"
      aria-label={`${work.name}, ${work.what}`}
      onCancel={(e) => { e.preventDefault(); if (live) setLive(false); else close(); }}
      onKeyDown={(e) => {
        if (live) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <div
        className="gv-stage"
        onClick={(e) => { if (e.target === e.currentTarget && !live) close(); }}
        onPointerDown={(e) => { swipe.current = e.clientX; }}
        onPointerUp={(e) => {
          const dx = swipe.current === null ? 0 : e.clientX - swipe.current;
          swipe.current = null;
          if (!live && Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
        }}
      >
        {live && work.play ? (
          <Live name={work.name} src={work.play} poster={cur.src} onExit={() => setLive(false)} />
        ) : (
          // the small copy is already loaded, so it shows while the large one arrives
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={img} key={cur.key} src={cur.src} alt={cur.alt} width={1600} height={1000} draggable={false} className="gv-img" style={{ backgroundImage: `url(${cur.small})` }} />
        )}
      </div>

      <div className="gv-bar">
        <div className="min-w-0">
          <h2 className="display m-0 text-[clamp(26px,2.5vw,42px)]" aria-live="polite">{work.name}</h2>
          <p className="m-0 mt-1 text-[15px] text-white/70">{work.what}</p>
          <p className="m-0 mt-2 max-w-[560px] text-[16px] leading-[1.45]">{work.line}</p>
        </div>
        {mine.length > 1 && (
          <div className="gv-thumbs" role="group" aria-label={`${work.name} screens`}>
            {mine.map((s) => (
              <button key={s.src} type="button" aria-label={s.alt} aria-current={s.src === cur.src && !live} onClick={() => pick(s.src)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.small} alt="" />
              </button>
            ))}
          </div>
        )}
        <div className="gv-links">
          {work.play && (
            <button type="button" className="btn btn-light btn-small" onClick={() => setLive((v) => !v)}>
              {live ? "Back to screens" : "Play it live"}
            </button>
          )}
          {work.href && <a href={work.href} target="_blank" rel="noreferrer" className="btn btn-light btn-small">Visit website</a>}
          {work.project && <Link href={`/projects?p=${work.project}`} className="btn btn-line btn-small">How it was built</Link>}
        </div>
      </div>

      <div className="gv-tools">
        <button type="button" onClick={() => step(-1)} aria-label="Previous screen"><Icon d="M15 6l-6 6 6 6" /></button>
        <button type="button" onClick={() => step(1)} aria-label="Next screen"><Icon d="M9 6l6 6-6 6" /></button>
        <button type="button" onClick={close} aria-label="Close"><Icon d="M6 6l12 12M18 6 6 18" /></button>
      </div>
    </dialog>
  );
}
