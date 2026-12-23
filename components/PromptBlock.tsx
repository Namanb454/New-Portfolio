"use client";

import { useEffect, useRef, useState } from "react";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {}
  // Instagram's built-in browser can refuse the clipboard API
  const t = document.createElement("textarea");
  t.value = text;
  t.readOnly = true;
  t.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.append(t);
  t.select();
  t.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {}
  t.remove();
  return ok;
}

/* The prompt that built the website, ready to copy. */
export default function PromptBlock({ name, text }: { name: string; text: string }) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");

  // the DM link lands here: /projects?p=<id>#prompt
  useEffect(() => {
    if (window.location.hash !== "#prompt") return;
    // the page above settles as its fonts arrive, so correct the landing a few
    // times, and stop as soon as the visitor scrolls themselves
    const land = () => {
      const el = ref.current;
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: "instant" });
    };
    const ids = [60, 300, 800, 1500].map((t) => setTimeout(land, t));
    const stop = () => ids.forEach(clearTimeout);
    const events = ["wheel", "touchstart", "keydown", "pointerdown"];
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => {
      stop();
      events.forEach((e) => window.removeEventListener(e, stop));
    };
  }, []);

  const copy = async () => {
    const ok = await copyText(text);
    if (!ok) setOpen(true);
    setState(ok ? "done" : "failed");
    setTimeout(() => setState("idle"), 2600);
  };

  return (
    <section ref={ref} id="prompt" aria-labelledby="prompt-h" className="pt-16">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h2 id="prompt-h" className="m-0 font-serif text-[clamp(34px,4.4vw,56px)] font-normal leading-[1] tracking-[-0.015em]">
            The {name} prompt
          </h2>
          <p className="m-0 mt-3 max-w-[520px] text-base leading-[1.6] text-[var(--muted)]">
            Paste it into Claude Code in an empty folder. You&apos;ll get a website very close to this one, though AI
            builds it a little differently each time.
          </p>
        </div>
        <button type="button" onClick={copy} className="gloss h-12 px-5 text-[16px]">
          {state === "done" ? "Copied" : state === "failed" ? "Select the text to copy" : "Copy the prompt"}
        </button>
        <span className="sr-only" aria-live="polite">
          {state === "done" ? "Prompt copied" : ""}
        </span>
      </div>
      <div
        className={`relative mt-7 overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--tile2)] ${open ? "" : "max-h-[460px]"}`}
      >
        <pre className="m-0 whitespace-pre-wrap p-5 font-sans text-[15px] leading-[1.7] [overflow-wrap:anywhere] md:p-8">
          {text}
        </pre>
        {!open && (
          <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-[var(--tile2)] from-40% to-transparent pb-6 pt-28">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-11 items-center rounded-[10px] border border-[var(--line-strong)] bg-[var(--tile)] px-5 text-[15px] font-medium"
            >
              Read all of it
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
