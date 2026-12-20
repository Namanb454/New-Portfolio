"use client";

import { Fragment, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { TEARDOWNS } from "@/lib/teardowns";
import Glyph from "./Glyph";

/* On hover, a project card shows its workflow: the stage chain, the working
   stage lit, a packet heading to the next one. The full teardown lives on the
   project page. Runs only while hovered. */
export default function PeekOverlay({ id }: { id: string }) {
  const spec = TEARDOWNS[id];
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  const [i, setI] = useState(0);
  const n = spec?.stages.length ?? 0;

  useEffect(() => {
    if (!on || reduce || n === 0) return;
    const iv = setInterval(() => setI((v) => (v + 1) % n), 900);
    return () => clearInterval(iv);
  }, [on, reduce, n]);

  if (!spec) return null;
  const st = spec.stages[i];

  return (
    <div
      aria-hidden="true"
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => {
        setOn(false);
        setI(0);
      }}
      className={`absolute inset-0 grid place-items-center bg-[#fbfaf7]/55 backdrop-blur-[2px] transition-opacity duration-300 group-focus-visible:opacity-100 ${
        on ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="rounded-2xl border border-black/10 bg-white/95 px-4 py-3 shadow-[0_14px_32px_-14px_rgba(0,0,0,0.4)]">
        <p className="m-0 mb-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#868686]">How it works</p>
        <div className="flex items-center">
          {spec.stages.map((s, k) => (
            <Fragment key={s.label}>
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-[11px] border bg-white transition-colors duration-300 ${
                  k === i ? "border-[#f2a900] text-[#141414] shadow-[0_0_0_3px_rgba(242,169,0,0.16)]" : "border-black/10 text-[#9a9a9a]"
                }`}
              >
                <svg viewBox="-24 -24 48 48" width="22" height="22">
                  <Glyph name={s.glyph} />
                </svg>
              </span>
              {k < n - 1 && (
                <span className="relative mx-1 h-px w-4 bg-black/15 sm:w-5">
                  {k === i && on && !reduce && <span className="peek-dot absolute -top-[2px] h-[5px] w-[5px] rounded-full bg-[#f2a900]" />}
                </span>
              )}
            </Fragment>
          ))}
        </div>
        <p className="m-0 mt-2.5 text-[12.5px] text-[#141414]">
          <span className="font-medium">{st.label}</span> <span className="text-[#868686]">· {st.tech}</span>
        </p>
      </div>
    </div>
  );
}
