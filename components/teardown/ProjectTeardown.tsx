"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { TEvent, Teardown } from "@/lib/teardowns";
import Glyph from "./Glyph";

/* Plays any project's teardown: one clock poses every part and panel, a button
   opens each stage, and left alone it tours itself (after the Teardown skill). */

const W = 910;
const CY = 128;
const MW = 120;
const MH = 96;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

type P = [number, number];
const lerp = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const quad = (a: P, c: P, b: P, u: number): P => [
  (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u ** 2 * b[0],
  (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u ** 2 * b[1],
];

function columns(n: number) {
  if (n === 1) return [W / 2];
  return Array.from({ length: n }, (_, i) => 95 + (i * 720) / (n - 1));
}

type Frame = { idx: number; ev: TEvent; status: string; flow: NonNullable<TEvent["flow"]> };

function frameAt(spec: Teardown, t: number): Frame {
  let idx = 0;
  for (let k = 0; k < spec.events.length; k++) if (spec.events[k].t <= t) idx = k;
  const ev = spec.events[idx];
  let status = "";
  for (let k = idx; k >= 0; k--) {
    if (spec.events[k].status) {
      status = spec.events[k].status as string;
      break;
    }
  }
  const flow = ev.flow ?? (ev.stage < spec.stages.length - 1 ? "next" : "none");
  return { idx, ev, status, flow };
}

function Machine({ spec, f, t, focus }: { spec: Teardown; f: Frame; t: number; focus: number | null }) {
  const cx = columns(spec.stages.length);
  const seg = (i: number): [P, P] => [[cx[i] + MW / 2, CY], [cx[i + 1] - MW / 2, CY]];
  const loop = spec.loop
    ? ([[cx[spec.loop.from], CY + MH / 2], [(cx[spec.loop.from] + cx[spec.loop.to]) / 2, CY + 134], [cx[spec.loop.to], CY + MH / 2]] as [P, P, P])
    : null;
  const side = spec.side
    ? ([[cx[spec.side.from], CY - MH / 2], [(cx[spec.side.from] + cx[spec.side.to]) / 2, -16], [cx[spec.side.to], CY - MH / 2]] as [P, P, P])
    : null;

  let path: ((u: number) => P) | null = null;
  if (f.flow === "next" && f.ev.stage < spec.stages.length - 1) path = (u) => lerp(...seg(f.ev.stage), u);
  if (f.flow === "loop" && loop) path = (u) => quad(...loop, u);
  if (f.flow === "side" && side) path = (u) => quad(...side, u);

  return (
    <svg
      // only leave room above and below for the arcs this workflow has
      viewBox={`0 ${side ? -30 : 40} 910 ${(loop ? 280 : 200) - (side ? -30 : 40)}`}
      className="w-full"
      role="img" aria-label={`Workflow: ${spec.stages.map((s) => s.label).join(", ")}`}>
      <g stroke="rgba(20,20,20,0.18)" strokeWidth="1.5" fill="none">
        {cx.slice(0, -1).map((_, i) => (
          <line key={i} x1={seg(i)[0][0]} y1={CY} x2={seg(i)[1][0]} y2={CY} />
        ))}
        {loop && <path d={`M${loop[0][0]} ${loop[0][1]} Q ${loop[1][0]} ${loop[1][1]} ${loop[2][0]} ${loop[2][1]}`} />}
        {side && <path d={`M${side[0][0]} ${side[0][1]} Q ${side[1][0]} ${side[1][1]} ${side[2][0]} ${side[2][1]}`} strokeDasharray="4 5" />}
      </g>
      {spec.side && side && (
        <text x={side[1][0]} y="22" textAnchor="middle" className="fill-[#868686] font-mono" fontSize="12" letterSpacing="1">
          {spec.side.label}
        </text>
      )}
      {spec.loop && loop && (
        <text x={loop[1][0]} y={CY + 108} textAnchor="middle" className="fill-[#868686] font-mono" fontSize="12" letterSpacing="1">
          {spec.loop.label}
        </text>
      )}

      {path &&
        [0, 0.33, 0.66].map((o) => {
          const [x, y] = path((t * 1.4 + o) % 1);
          return <circle key={o} cx={x} cy={y} r="4.5" fill="#f2a900" />;
        })}

      {spec.stages.map((st, i) => {
        const active = f.ev.stage === i;
        const dim = focus !== null && focus !== i;
        return (
          <g key={st.label} transform={`translate(${cx[i]} ${CY})`} style={{ opacity: dim ? 0.28 : 1, transition: "opacity 0.5s" }}>
            <rect x={-MW / 2 + 7} y={-MH / 2 + 8} width={MW} height={MH} rx="18" fill="#e7e4db" />
            <rect
              x={-MW / 2}
              y={-MH / 2}
              width={MW}
              height={MH}
              rx="18"
              fill="#fff"
              stroke={active ? "#f2a900" : "rgba(20,20,20,0.14)"}
              strokeWidth={active ? 2.5 : 1.5}
              style={{ transition: "stroke 0.3s" }}
            />
            <g className={active ? "text-[#141414]" : "text-[#8a8a8a]"} style={{ transition: "color 0.3s" }}>
              <Glyph name={st.glyph} />
            </g>
            {active && <circle cx={MW / 2 - 14} cy={-MH / 2 + 14} r="4" fill="#f2a900" className="twinkle" />}
            <text y={MH / 2 + 26} textAnchor="middle" fontSize="15" className="fill-[#141414]">
              {st.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function ProjectTeardown({ id, spec }: { id: string; spec: Teardown }) {
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [touring, setTouring] = useState(true);
  const [cursor, setCursor] = useState<{ x: number; y: number; click: number } | null>(null);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inView = useRef(false);

  // reduced motion: hold a finished frame, no clock, no tour
  useEffect(() => {
    if (!reduce) return;
    setPlaying(false);
    setTouring(false);
    setT(spec.duration - 2);
  }, [reduce, spec.duration]);

  // the clock: time only passes while the section is on screen and playing
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      acc = inView.current ? acc + dt : 0;
      if (acc > 1 / 30) {
        const step = acc;
        acc = 0;
        setT((v) => (v + step) % spec.duration);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, spec.duration]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (inView.current = e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // any real input hands control to the visitor; 25 s of quiet hands it back
  const takeOver = useCallback(() => {
    if (reduce) return;
    setTouring(false);
    setCursor(null);
    if (idle.current) clearTimeout(idle.current);
    idle.current = setTimeout(() => {
      setSelected(null);
      setTouring(true);
    }, 25000);
  }, [reduce]);

  useEffect(
    () => () => {
      if (idle.current) clearTimeout(idle.current);
    },
    []
  );

  // the auto tour: the cursor opens each stage in turn, then the overview
  useEffect(() => {
    if (!touring) return;
    const steps: (number | null)[] = [...spec.stages.map((_, i) => i), null];
    let i = 0;
    let press: ReturnType<typeof setTimeout> | undefined;
    const go = () => {
      const target = steps[i % steps.length];
      i++;
      const box = stage.current?.getBoundingClientRect();
      const btn = target !== null ? buttons.current[target]?.getBoundingClientRect() : null;
      if (box && btn) {
        setCursor((c) => ({ x: btn.left - box.left + btn.width * 0.6, y: btn.top - box.top + btn.height * 0.6, click: c?.click ?? 0 }));
        press = setTimeout(() => {
          setSelected(target);
          setCursor((c) => (c ? { ...c, click: c.click + 1 } : c));
        }, 1000);
      } else {
        setSelected(null);
      }
    };
    go();
    const iv = setInterval(go, 4600);
    return () => {
      clearInterval(iv);
      if (press) clearTimeout(press);
    };
  }, [touring, spec.stages]);

  const f = frameAt(spec, t);
  const focus = selected ?? f.ev.stage;
  const focusStage = spec.stages[focus];

  // the log: events that carry a line, the newest one typing out
  const logs = spec.events.map((e, k) => ({ e, k })).filter(({ e }) => e.log && e.t <= t);
  const allLogTimes = spec.events.filter((e) => e.log).map((e) => e.t);

  // the latest payload the focused stage has produced so far
  let payload: string | null = null;
  for (let k = f.idx; k >= 0; k--) {
    const e = spec.events[k];
    if (e.stage === focus && e.payload && e.t <= t) {
      payload = e.payload;
      break;
    }
  }

  const out = spec.output;
  const highlight = out.items.find((it) => it.ev !== undefined && t >= it.at && t < it.at + 1.5)?.ev;
  const done = t >= out.done.at;

  return (
    <section
      ref={root}
      aria-labelledby={`td-${id}`}
      className="pt-24"
      onPointerDown={(e) => e.isTrusted && takeOver()}
      onKeyDown={(e) => e.isTrusted && takeOver()}
      onWheel={(e) => e.isTrusted && touring && takeOver()}
    >
      <p className="m-0 font-serif text-[18px] italic text-[var(--subtle)]">Teardown</p>
      <h2 id={`td-${id}`} className="m-0 mt-2 font-serif text-[clamp(30px,4vw,48px)] font-normal leading-[1.05] tracking-[-0.01em]">
        {spec.title}
      </h2>
      <p className="m-0 mt-3 max-w-[640px] text-[16px] leading-[1.6] text-[var(--muted)]">{spec.intro}</p>

      <div ref={stage} className="relative mt-8 rounded-[20px] border border-[var(--line)] bg-white p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#868686]">
            <span className={`h-2 w-2 rounded-full ${done ? "bg-[#2fa36b]" : "bg-[#f2a900]"} ${playing ? "twinkle" : ""}`} />
            {f.status}
          </div>
          <div className="font-mono text-[11px] tracking-[0.12em] text-[#868686]">{spec.note}</div>
        </div>

        <div className="mt-2">
          <Machine spec={spec} f={f} t={t} focus={selected} />
        </div>

        <div role="group" aria-label="Open a stage" className="mt-1 flex flex-wrap justify-center gap-2">
          {spec.stages.map((st, i) => (
            <button
              key={st.label}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              aria-pressed={selected === i}
              onClick={() => setSelected((v) => (v === i ? null : i))}
              className={`inline-flex h-10 items-center gap-2 rounded-[10px] border px-3.5 text-[14px] transition-colors ${
                selected === i ? "gloss" : "border-[var(--line)] bg-[#f6f5f0] text-[#3d3d3d] hover:border-[var(--line-strong)]"
              }`}
            >
              {f.ev.stage === i && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#f2a900]" />}
              {st.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_1fr_1fr]">
          <div className="rounded-2xl border border-[var(--line)] p-4">
            <p className="m-0 font-mono text-[11px] uppercase tracking-[0.16em] text-[#868686]">{spec.logTitle}</p>
            <ol className="m-0 mt-3 flex max-h-[260px] list-none flex-col justify-end gap-2 overflow-hidden p-0">
              {logs.map(({ e }, n) => {
                const text = e.log!.text;
                const next = allLogTimes.find((x) => x > e.t) ?? spec.duration;
                const typed = n === logs.length - 1 ? clamp((t - e.t) / ((next - e.t) * 0.7)) : 1;
                return (
                  <li key={n} className={`rounded-lg px-2.5 py-1.5 text-[13.5px] leading-[1.5] transition-colors ${highlight === n ? "bg-[#fff1c7]" : ""}`}>
                    {e.log!.who && (
                      <span className="mr-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#868686]">
                        {e.log!.who} · {n + 1}
                      </span>
                    )}
                    <span className="text-[#3d3d3d]">{text.slice(0, Math.round(text.length * typed))}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="rounded-2xl border border-[var(--line)] p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="m-0 font-mono text-[11px] uppercase tracking-[0.16em] text-[#868686]">Inspector</p>
              <span className={`font-mono text-[10.5px] uppercase tracking-[0.12em] ${f.ev.stage === focus ? "text-[#b07a00]" : "text-[#a3a3a3]"}`}>
                {f.ev.stage === focus ? "Working now" : "Idle"}
              </span>
            </div>
            <h3 className="m-0 mt-3 font-serif text-[26px] font-normal leading-none text-[#141414]">{focusStage.label}</h3>
            <p className="m-0 mt-2 inline-block rounded-md bg-[#f6f5f0] px-2 py-0.5 font-mono text-[11.5px] text-[#5d5d5d]">{focusStage.tech}</p>
            <p className="m-0 mt-3 text-[14px] leading-[1.6] text-[#5d5d5d]">{focusStage.what}</p>
            <pre className="m-0 mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-[#141414] p-3 font-mono text-[12px] leading-[1.6] text-[#f5f5f5]">
              {payload ?? "// waiting for its turn"}
              {f.ev.stage === focus && playing && <span className="twinkle"> ▍</span>}
            </pre>
          </div>

          <div className="rounded-2xl border border-[var(--line)] p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="m-0 font-mono text-[11px] uppercase tracking-[0.16em] text-[#868686]">{out.title}</p>
              {done && out.total && <span className="text-[13px] font-medium text-[#141414]">{out.total}</span>}
            </div>
            <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
              {out.items.map((it) => {
                if (out.kind === "bars") {
                  const v = clamp((t - it.at) / 1.4);
                  return (
                    <li key={it.label} className="grid grid-cols-[1fr_auto] items-center gap-x-3 text-[13px] text-[#3d3d3d]">
                      <span>{it.label}</span>
                      <span className="w-6 text-right font-mono text-[12px] text-[#141414]">{v >= 1 ? it.score : ""}</span>
                      <span className="col-span-2 mt-1 h-1.5 overflow-hidden rounded-full bg-[#efede6]">
                        <span className="block h-full rounded-full bg-[#141414]" style={{ width: `${v * (it.score ?? 10) * 10}%` }} />
                      </span>
                    </li>
                  );
                }
                const on = t >= it.at;
                return (
                  <li key={it.label} className={`flex items-center gap-2.5 text-[13.5px] transition-colors ${on ? "text-[#141414]" : "text-[#a3a3a3]"}`}>
                    <span
                      aria-hidden="true"
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
                        on ? "border-[#141414] bg-[#141414] text-white" : "border-[#d6d3c9]"
                      }`}
                    >
                      {on && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      )}
                    </span>
                    <span className="flex-1">{it.label}</span>
                    {it.value && on && <span className="font-mono text-[12px] text-[#5d5d5d]">{it.value}</span>}
                    <span className="sr-only">{on ? "done" : "pending"}</span>
                  </li>
                );
              })}
            </ul>
            <p className={`m-0 mt-4 text-[13px] ${done ? "text-[#141414]" : "text-[#a3a3a3]"}`}>{done ? `✓ ${out.done.text}` : out.pending}</p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause the simulation" : "Play the simulation"}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-[var(--line)] bg-[#f6f5f0] text-[#141414]"
          >
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="1" y="0" width="3.5" height="12" rx="1" /><rect x="7.5" y="0" width="3.5" height="12" rx="1" /></svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M1 0l11 6-11 6z" /></svg>
            )}
          </button>
          <label className="flex flex-1 items-center">
            <span className="sr-only">Seconds into the sample run</span>
            <input
              type="range"
              min={0}
              max={spec.duration}
              step={0.1}
              value={t}
              onChange={(e) => setT(Number(e.target.value))}
              className="w-full accent-[#141414]"
            />
          </label>
          <span className="w-12 shrink-0 text-right font-mono text-[12px] text-[#868686]">{Math.floor(t)}s</span>
        </div>

        {cursor && touring && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-10"
            initial={false}
            animate={{ x: cursor.x, y: cursor.y }}
            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
          >
            <motion.span
              key={cursor.click}
              initial={{ scale: 0.4, opacity: 0.6 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute -left-3 -top-3 h-6 w-6 rounded-full border-2 border-[#f2a900]"
            />
            <svg width="22" height="24" viewBox="0 0 22 24">
              <path d="M2 2 L2 19 L7 14.5 L10.5 22 L14 20.5 L10.6 13 L17.5 13 Z" fill="#141414" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </motion.div>
        )}
      </div>

      <dl className="m-0 mt-4 grid grid-cols-2 overflow-hidden rounded-[16px] border border-[var(--line)] md:grid-cols-4">
        {spec.facts.map(([k, v], i) => (
          <div
            key={k}
            className={`border-[var(--line)] p-4 md:p-5 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b md:border-b-0" : ""} ${
              i === 1 ? "md:border-r" : ""
            }`}
          >
            <dt className="text-[13px] text-[var(--subtle)]">{k}</dt>
            <dd className="m-0 mt-1.5 text-[15px] text-[var(--fg)]">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
