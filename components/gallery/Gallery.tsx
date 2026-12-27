"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FILTERS, GROUPS, SCREENS, WORKS, type Filter, type Screen } from "@/lib/gallery";
import Viewer, { type Box } from "./Viewer";

type Wall = {
  set: (items: Screen[], words: { heading: string; count: string; hint: string }) => void;
  pause: (on: boolean) => void;
  where: (key: string) => Box | null;
  dispose: () => void;
};
type View = "wall" | "list";

// what surrounds the opening tile, nearest first
const FIRST = ["fourthwheel-1", "growthyari-employer", "panchatatva-3", "leadline-4", "nightjar-3", "munimji-ledger", "daylong-1", "foolscap-1", "space-3", "chanakya-overview", "tarn-1", "growthyari-site-1", "notlike-1", "runout-1"];

const pickScreens = (f: Filter) => (f === "all" ? SCREENS : SCREENS.filter((s) => s.tag === f));
const words = (f: Filter) => {
  const list = pickScreens(f), n = new Set(list.map((s) => s.work.id)).size;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  return {
    heading: FILTERS.find((x) => x.id === f)!.title,
    count: `${n} projects, ${list.length} screens`,
    hint: touch ? "Drag to look around. Tap a screen to open it." : "Drag to look around. Click a screen to open it.",
  };
};

export default function Gallery() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wall = useRef<Wall | null>(null);
  const now = useRef<Filter>("all");
  const [view, setView] = useState<View>("wall");
  const [flat, setFlat] = useState(false); // no WebGL here, so only the list
  const [filter, setFilter] = useState<Filter>("all");
  const [hover, setHover] = useState<Screen | null>(null);
  const [open, setOpen] = useState<{ screen: Screen; from: Box | null } | null>(null);
  const screens = useMemo(() => pickScreens(filter), [filter]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let dead = false;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Promise.all([import("./wall.js"), document.fonts.ready])
      .then(([m]) => {
        if (dead) return;
        if (calm || window.location.hash === "#list") setView("list");
        wall.current = m.createWall(el, {
          small: window.innerWidth < 768,
          calm,
          first: FIRST,
          onHover: setHover,
          onOpen: (screen: Screen, from: Box) => {
            const r = el.getBoundingClientRect();
            setOpen({ screen, from: { ...from, left: from.left + r.left, top: from.top + r.top } });
          },
        }) as unknown as Wall;
        wall.current.set(pickScreens(now.current), words(now.current));
      })
      .catch((e) => {
        console.error("The gallery wall could not start:", e);
        if (!dead) { setFlat(true); setView("list"); }
      });
    return () => {
      dead = true;
      wall.current?.dispose();
      wall.current = null;
    };
  }, []);

  useEffect(() => {
    wall.current?.pause(view === "list" || !!open);
  }, [view, open]);

  const change = (f: Filter) => {
    if (f === now.current) return;
    now.current = f;
    setFilter(f);
    wall.current?.set(pickScreens(f), words(f));
  };
  const show = (v: View) => {
    setView(v);
    window.scrollTo({ top: 0, behavior: "instant" });
    history.replaceState(history.state, "", v === "list" ? "#list" : window.location.pathname);
  };
  const home = useCallback((key: string) => {
    const b = wall.current?.where(key), r = canvas.current?.getBoundingClientRect();
    return b && r?.width ? { ...b, left: b.left + r.left, top: b.top + r.top } : null;
  }, []);
  const close = useCallback(() => setOpen(null), []);

  return (
    <div data-gallery={view}>
      <h1 className="sr-only">Gallery: everything I’ve built</h1>
      <div className="g-wall">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="application"
          aria-label="A wall of project screens. Use the arrow keys to move and Enter to open the screen in the middle, or switch to the list."
        />
      </div>

      <div className="g-list">
        {GROUPS.map((g) => {
          const works = WORKS.filter((w) => w.group === g.id && w.shots.some((s) => filter === "all" || s.tag === filter));
          if (!works.length) return null;
          return (
            <section key={g.id} aria-label={g.label}>
              <h2 className="display m-0 text-[clamp(44px,7.4vw,118px)]">{g.label}</h2>
              {works.map((w) => {
                const shots = w.shots.filter((s) => filter === "all" || s.tag === filter);
                return (
                  <article key={w.id}>
                    <div className="g-about">
                      <h3 className="display m-0 text-[clamp(28px,3vw,46px)]">{w.name}</h3>
                      <p className="m-0 mt-2 text-[16px] text-[var(--muted)]">{w.what}</p>
                      <p className="m-0 mt-4 max-w-[420px] text-[18px] leading-[1.5]">{w.line}</p>
                      <div className="mt-5 flex flex-wrap gap-x-6">
                        {(w.href || w.play) && <a href={w.href || w.play} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center font-[560]">Visit website</a>}
                        {w.project && <Link href={`/projects?p=${w.project}`} className="link inline-flex min-h-11 items-center font-[560]">How it was built</Link>}
                      </div>
                    </div>
                    <ul className={shots.length > 1 ? "g-shots" : "g-shots is-one"}>
                      {shots.map((s) => (
                        <li key={s.src}>
                          <button
                            type="button"
                            className="shot block w-full"
                            aria-label={`Open: ${s.alt}`}
                            onClick={(e) => setOpen({ screen: { ...s, work: w, key: s.src }, from: e.currentTarget.getBoundingClientRect() })}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={s.src} srcSet={`${s.small} 800w, ${s.src} 1600w`} sizes="(min-width: 1024px) 62vw, 100vw" alt={s.alt} width={1600} height={1000} loading="lazy" className="block h-auto w-full" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </section>
          );
        })}
      </div>

      <div className="g-bar">
        <p className="g-now" aria-hidden="true">
          {hover ? <><b>{hover.work.name}</b> {hover.work.what}</> : `${new Set(screens.map((s) => s.work.id)).size} projects, ${screens.length} screens`}
        </p>
        <div className="g-filters" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => change(f.id)}>{f.label}</button>
          ))}
        </div>
        {!flat && (
          <button type="button" className="g-view" onClick={() => show(view === "wall" ? "list" : "wall")}>
            {view === "wall" ? "View as list" : "View as wall"}
          </button>
        )}
      </div>

      {open && <Viewer key={open.screen.key} screens={screens} start={open.screen} from={open.from} home={view === "wall" ? home : () => null} onClose={close} />}
    </div>
  );
}
