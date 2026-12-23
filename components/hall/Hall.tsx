"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getLenis, scrollToTarget } from "@/components/SmoothScroll";
import CopyPrompt from "@/components/CopyPrompt";
import { PROJECTS, type Project } from "@/lib/projects";

const find = (id: string) => PROJECTS.find((p) => p.id === id) as Project;
const SCREENS = ["roomi", "mapledrive", "lpbuilder", "dashboard", "tipriyo"].map(find);
const SITES = PROJECTS.filter((p) => p.site);
const LINES: Record<string, string> = {
  roomi: "Finds you a room and someone to share it with. Search by map, price or roommate, with safety checks built in.",
  mapledrive: "A quiet, editorial website for a firm that finds executives for asset managers and family offices.",
  lpbuilder: "Edit a real-estate landing page by clicking on it, then download it as clean PHP. No sign-up needed.",
  dashboard: "Drag charts and tables onto a canvas, then export the dashboard as code you can ship.",
  tipriyo: "Upload a photo of an empty room and see it furnished, in more than seven styles.",
  space: "Scroll through a repair mission in orbit. A small tug finds a satellite, refuels it and brings it down.",
  daylong: "Scrolling moves the sun over a house, from sunrise until the battery runs the lights.",
  foolscap: "A storm of paper turns into three neat stacks, and the AI catches a $540 mistake on the way.",
  runout: "A needle drops, then you dive into the groove, where the damage is repaired and the crackle turns to music.",
  tarn: "Scroll and the roof comes off a lake house. Then you walk through it as the day turns to night.",
};

type Engine = {
  frame: (T: number, t: number, dt: number, ptr: { x: number; y: number }) => number;
  fit: () => void;
  pick: (x: number, y: number) => string | null | undefined;
  dispose: () => void;
};

function Stop({ id, dark, tall, label, children }: { id?: string; dark?: boolean; tall?: boolean; label?: string; children: React.ReactNode }) {
  return (
    <section data-stop id={id} aria-label={label} className={`relative ${tall ? "h-[200svh]" : "h-[170svh]"} ${dark ? "text-white" : ""}`}>
      <div className="pointer-events-none sticky top-0 flex h-[100svh] flex-col px-5 pb-8 pt-24 sm:px-10 md:pb-12 lg:px-14 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">{children}</div>
    </section>
  );
}

export default function Hall() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [state, setState] = useState<"loading" | "ready" | "flat">("loading");

  useEffect(() => {
    const el = canvas.current, wrap = root.current;
    if (!el || !wrap) return;
    let engine: Engine | null = null, id = 0, dead = false;
    const small = window.innerWidth < 768, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const aim = { x: 0, y: 0 }, ptr = { x: 0, y: 0 };
    const stops = Array.from(wrap.querySelectorAll<HTMLElement>("[data-stop]"));
    let T = -1, prev = performance.now(), tone = "";

    const goal = () => {
      const y = window.scrollY;
      for (let i = stops.length - 1; i >= 0; i--) {
        const top = stops[i].offsetTop;
        if (y >= top || i === 0) return i + Math.max(0, (y - top) / stops[i].offsetHeight);
      }
      return 0;
    };
    // captions leave before the camera walks on, so they never cross a screen
    const words = stops.map((s) => s.firstElementChild as HTMLElement);
    const fade = () => {
      const vh = window.innerHeight;
      stops.forEach((s, i) => {
        const y = s.offsetTop - window.scrollY;
        const into = 1 - Math.max(0, y) / (vh * 0.42);
        const out = i === stops.length - 1 ? 1 : 1 - (-y - (s.offsetHeight - vh) + vh * 0.06) / (vh * 0.2);
        const o = Math.max(0, Math.min(1, into, out)).toFixed(3);
        if (words[i].style.opacity !== o) words[i].style.opacity = o;
      });
    };
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      if (!engine || window.scrollY > wrap.offsetTop + wrap.offsetHeight) return;
      fade();
      const g = goal();
      T = T < 0 || calm ? (calm ? Math.floor(g + 0.3) : g) : T + (g - T) * (1 - Math.exp(-dt * 7));
      const k = calm ? 0 : 1 - Math.exp(-dt * 3);
      ptr.x += (aim.x - ptr.x) * k;
      ptr.y += (aim.y - ptr.y) * k;
      const night = engine.frame(T, now / 1000, dt, ptr);
      const next = night > 0.5 ? "dark" : T > stops.length - 1.5 ? "open" : "light";
      if (next !== tone) document.documentElement.dataset.tone = tone = next;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      aim.x = (e.clientX / window.innerWidth) * 2 - 1;
      aim.y = 1 - (e.clientY / window.innerHeight) * 2;
      const free = !(e.target as Element).closest?.("a,button,header");
      wrap.style.cursor = free && engine?.pick(aim.x, aim.y) ? "pointer" : "";
    };
    const click = (e: MouseEvent) => {
      if ((e.target as Element).closest("a,button")) return;
      const href = engine?.pick((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
      if (!href) return;
      if (href.startsWith("#")) scrollToTarget(href);
      else router.push(href);
    };
    const resize = () => engine?.fit();
    window.addEventListener("pointermove", move, { passive: true });
    wrap.addEventListener("click", click);
    window.addEventListener("resize", resize);

    // the text is on screen first; the room arrives behind it
    import("./room.js")
      .then((m) =>
        m.createHall(el, {
          small, calm, portrait: "/images/hall/profile.jpg",
          screens: SCREENS.map((p) => ({ img: `/images/hall/${p.id}.jpg`, href: `/projects?p=${p.id}` })),
        }),
      )
      .then((e) => {
        if (dead) return e.dispose();
        engine = e as unknown as Engine;
        setState("ready");
      })
      .catch((err) => {
        console.error("The 3D room could not start:", err);
        setState("flat");
      });
    id = requestAnimationFrame(loop);
    // arriving from another page at /#work: go there once the page has its height
    const hash = window.location.hash;
    const land = [80, 400].map((t) => setTimeout(() => {
      const to = hash.length > 1 && document.getElementById(hash.slice(1));
      if (!to) return;
      const lenis = getLenis();
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(to.offsetTop + 2, { immediate: true, force: true });
      } else window.scrollTo({ top: to.offsetTop + 2, behavior: "instant" });
    }, t));
    return () => {
      dead = true;
      land.forEach(clearTimeout);
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
      wrap.removeEventListener("click", click);
      window.removeEventListener("resize", resize);
      delete document.documentElement.dataset.tone;
      engine?.dispose();
    };
  }, [router]);

  return (
    <div ref={root} data-hall={state} className="relative">
      <canvas ref={canvas} aria-hidden="true" className="hall-canvas" />
      <div className="hall-foot" aria-hidden="true" />

      <Stop label="Introduction">
        <div className="mt-auto flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <h1 className="display m-0 max-w-[820px] text-[clamp(34px,4.2vw,68px)]">
            <span className="sr-only">Naman Bansal. </span>I turn ideas into AI products people trust and use
          </h1>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a href="#work" onClick={(e) => { e.preventDefault(); scrollToTarget("#work"); }} className="btn">See the work</a>
            <Link href="/book-a-call" className="btn btn-line">Start a project</Link>
          </div>
        </div>
      </Stop>

      {SCREENS.map((p, i) => (
        <Stop key={p.id} id={i === 0 ? "work" : undefined} label={p.name}>
          <div className={`mt-auto w-full md:my-auto md:w-[31%] ${i % 2 ? "" : "md:ml-auto"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/images/hall/${p.id}.jpg`} alt="" loading="lazy" className="hall-flat mb-6 w-full" />
            <h2 className="display m-0 text-[clamp(38px,4.6vw,72px)]">{p.name}</h2>
            <p className="m-0 mt-4 max-w-[400px] text-[17px] leading-[1.5]">{LINES[p.id]}</p>
            <p className="m-0 mt-3 text-[15px] text-[var(--subtle)]">
              {p.role}{p.org ? ` at ${p.org}` : ""}, {p.year}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/projects?p=${p.id}`} className="btn">How it works</Link>
              <a href={p.href} target="_blank" rel="noreferrer" className="btn btn-line">Visit</a>
            </div>
            {i === SCREENS.length - 1 && (
              <Link href="/projects" className="link mt-6 inline-flex min-h-11 items-center text-[16px]">See all {PROJECTS.length} projects</Link>
            )}
          </div>
        </Stop>
      ))}

      <Stop id="now" label="What I'm building now">
        <h2 className="display m-0 max-w-[720px] text-[clamp(30px,4.6vw,72px)]">What I&apos;m building now</h2>
        <div className="mt-auto grid gap-7 md:max-w-[980px] md:grid-cols-2 md:gap-14">
          {[
            ["growthyari", "GrowthYari", "Voice interviews for hiring. A candidate talks with an AI in English, Hindi or Hinglish, and the employer gets a scorecard linked to what was said.", "In pilots with 4 companies"],
            ["munimji", "Munimji", "A shopkeeper’s ledger you talk to. Say who paid and how much, and it keeps the balance and the reminders.", "In progress"],
          ].map(([id, name, text, status]) => (
            <div key={id}>
              <h3 className="display m-0 text-[clamp(24px,2.2vw,34px)]">{name}</h3>
              <p className="m-0 mt-2 max-w-[440px] text-[15px] leading-[1.5] md:text-[17px]">{text}</p>
              <p className="m-0 mt-2 text-[15px]">
                <Link href={`/projects?p=${id}`} className="link inline-flex min-h-11 items-center">{status}. See how it works</Link>
              </p>
            </div>
          ))}
        </div>
      </Stop>

      <Stop id="websites" dark label="Websites and their prompts">
        <h2 className="display m-0 mt-auto text-[clamp(40px,5.5vw,104px)] md:mt-0">Websites, with the prompts</h2>
        <div className="mt-4 md:ml-auto md:mt-auto md:w-[31%]">
          <p className="m-0 max-w-[470px] text-[17px] leading-[1.5] text-white/80">
            I build these with AI, one industry at a time. Copy a prompt, paste it into Claude Code, and make your own.
          </p>
          <Link href="/websites" className="btn btn-light mt-7">See them all</Link>
        </div>
      </Stop>

      {SITES.map((p, i) => (
        <Stop key={p.id} id={`site-${p.id}`} dark label={p.name}>
          <div className={`mt-auto w-full md:my-auto md:w-[31%] ${i % 2 ? "md:ml-auto" : ""}`}>
            <h2 className="display m-0 text-[clamp(38px,4.6vw,72px)]">{p.name}</h2>
            <p className="m-0 mt-4 max-w-[400px] text-[17px] leading-[1.5] text-white/80">{LINES[p.id]}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <CopyPrompt id={p.id} className="btn btn-light" />
              <Link href={`/projects?p=${p.id}`} className="btn btn-line">Play the website</Link>
            </div>
          </div>
        </Stop>
      ))}

      <Stop id="about" label="About Naman">
        <div className="mt-auto w-full md:my-auto md:ml-auto md:w-[42%]">
          <h2 className="display m-0 text-[clamp(34px,4.4vw,68px)]">Hi, I&apos;m Naman</h2>
          <p className="m-0 mt-4 max-w-[480px] text-[17px] leading-[1.55]">
            I&apos;m a full-stack engineer in Delhi NCR. Over the last 2+ years I&apos;ve shipped e-commerce at Mono, cloud-cost
            tools at XEqualTo and multi-agent property search at Star Estate. Now I build real-time voice AI at GrowthYari.
          </p>
          <p className="m-0 mt-3 max-w-[480px] text-[17px] leading-[1.55]">
            Off the keyboard: long bike rides, cricket and badminton.
          </p>
          <Link href="/about" className="btn mt-6">Read my story</Link>
        </div>
      </Stop>

      <Stop id="contact" label="Contact">
        <div className="mt-[9svh] text-center">
          <h2 className="display m-0 text-[clamp(44px,8vw,132px)]">What should we build?</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/book-a-call" className="btn">Book a call</Link>
            <a href="https://www.instagram.com/namanbansaldev/" target="_blank" rel="noreferrer" className="btn btn-line">Message me on Instagram</a>
          </div>
        </div>
      </Stop>
    </div>
  );
}
