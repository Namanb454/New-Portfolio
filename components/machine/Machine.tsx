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
  leadline: "One long dive, from a grey morning sea to smoking vents at 2,400 metres, where sound draws the map.",
  fourthwheel: "You are standing inside a watch. Wind it up, walk between the wheels, then step out and hold it.",
  panchatatva: "Scroll through the studio’s own logo, built as a real place. Five shapes, five elements, one day from morning to night.",
  tarn: "Scroll and the roof comes off a lake house. Then you walk through it as the day turns to night.",
};

type Engine = {
  frame: (T: number, t: number, dt: number, ptr: { x: number; y: number }) => number;
  fit: () => void;
  talk: (line: number, step: (n: number) => void) => void;
  fact: (i: number) => void;
  pick: (x: number, y: number) => string | null | undefined;
  dispose: () => void;
};

const CHIPS = ["TypeScript", "Python", "React", "Next.js", "Node.js", "NestJS", "FastAPI", "PostgreSQL", "MongoDB", "GraphQL", "LangGraph", "LangChain", "RAG", "MCP", "Voice AI", "AWS", "Docker", "Supabase", "Firebase", "Zustand", "Tailwind"];
const PROOF = [
  ["25+", "voice assessments run in free trials with 4 companies.", "GrowthYari"],
  ["5 into 1", "data sources behind one schema. Reports went from 3 days to near-instant.", "Star Estate"],
  ["20–30%", "lower cloud costs, driven by dashboards I built. An AI chatbot cut support tickets by 40%.", "XEqualTo"],
  ["10 min", "or less for a wellness practitioner to go live and take bookings.", "Mono"],
];
const TALK = [
  { lang: "English", say: "I saw your bulk pricing and want to understand delivery timelines.", reply: "Delivery is a little slow right now. Why should I trust a new supplier?", score: "Discovery 7 of 10, linked to the line you picked." },
  { lang: "Hinglish", say: "Hum pehle do hafte ka pilot kar sakte hain, no lock-in.", reply: "Pilot ke baad price kya rahega?", score: "Objections 9 of 10, linked to the line you picked." },
  { lang: "Hindi", say: "Wahi rate rahega, aur volume badhne par discount bhi milega.", reply: "Theek hai. Friday tak proposal bhej dijiye.", score: "Value 9 of 10, linked to the line you picked." },
];

/* Pick a line and follow it through the board: heard, understood, answered, scored */
function Voice({ engine, ready }: { engine: React.RefObject<Engine | null>; ready: boolean }) {
  const [run, setRun] = useState<{ k: number; step: number } | null>(null);
  const go = (k: number) => {
    setRun({ k, step: 0 });
    if (engine.current) engine.current.talk(k, (step) => setRun({ k, step }));
    else setRun({ k, step: 5 });
  };
  const t = run && TALK[run.k];
  const now = !t ? "" : [
    "The microphone picks it up.",
    `Speech becomes text, and it knows this is ${t.lang}.`,
    "The agent stays in character and plans its answer.",
    `It answers out loud: “${t.reply}”`,
    "The scoring service checks the call against 8 skills.",
    t.score,
  ][Math.max(0, Math.min(5, run.step))];
  return (
    <>
      <div className="md:flex md:items-start md:justify-between md:gap-12">
        <h2 className="display m-0 max-w-[620px] text-[clamp(30px,3.9vw,62px)]">It listens, answers and keeps score</h2>
        <p className="m-0 mt-3 max-w-[400px] text-[15px] leading-[1.5] text-white/80 md:mt-1 md:text-[17px]">
          What I’m building now: GrowthYari, voice interviews for hiring in English, Hindi and Hinglish. In pilots with 4 companies.{" "}
          <Link href="/projects?p=growthyari" className="link text-white">See how it works</Link>
        </p>
      </div>
      <div className="mt-auto">
        <p className="m-0 min-h-[3em] max-w-[640px] text-[17px] leading-[1.5] md:min-h-0 md:text-[20px]" aria-live="polite">
          {now || "Say a line to it and follow the light."}
        </p>
        <div className="mt-3 grid gap-2 md:mt-5 md:grid-cols-3 md:gap-3">
          {TALK.map((x, k) => (
            <button key={x.lang} type="button" disabled={!ready} aria-pressed={run?.k === k} onClick={() => go(k)} className="say">
              <span className="text-white/65">{x.lang}</span> “{x.say}”
            </button>
          ))}
        </div>
        <p className="m-0 mt-3 text-[14px] text-white/65">
          Sample conversation and scores. Next up: <Link href="/projects?p=munimji" className="link text-white">Munimji</Link>, a shopkeeper’s ledger you talk to.
        </p>
      </div>
    </>
  );
}

function Stop({ id, dark, tall, label, children }: { id?: string; dark?: boolean; tall?: boolean; label?: string; children: React.ReactNode }) {
  return (
    <section data-stop id={id} aria-label={label} className={`relative ${tall ? "h-[200svh]" : "h-[170svh]"} ${dark ? "text-white" : ""}`}>
      <div className="pointer-events-none sticky top-0 flex h-[100svh] flex-col px-5 pb-8 pt-24 sm:px-10 md:pb-12 lg:px-14 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">{children}</div>
    </section>
  );
}

export default function Machine() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const live = useRef<Engine | null>(null);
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
      const next = night > 0.5 ? "dark" : "open";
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
    import("./engine.js")
      .then((m) =>
        m.createMachine(el, {
          small, calm, portrait: "/images/hall/profile.jpg",
          screens: SCREENS.map((p) => ({ img: `/images/hall/${p.id}.jpg`, href: `/projects?p=${p.id}` })),
          sites: SITES.map((p) => ({ id: p.id, name: p.name })),
          chips: CHIPS,
        }),
      )
      .then((e) => {
        if (dead) return e.dispose();
        engine = live.current = e as unknown as Engine;
        setState("ready");
      })
      .catch((err) => {
        console.error("The 3D machine could not start:", err);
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
    <div ref={root} data-machine={state} className="relative text-white">
      <canvas ref={canvas} aria-hidden="true" className="machine-canvas" />
      <div className="machine-foot" aria-hidden="true" />

      <Stop label="Introduction">
        <div className="mt-auto flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <h1 className="display m-0 max-w-[820px] text-[clamp(34px,4.2vw,68px)]">
            <span className="sr-only">Naman Bansal. </span>I turn ideas into AI products people trust and use
          </h1>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a href="#work" onClick={(e) => { e.preventDefault(); scrollToTarget("#work"); }} className="btn btn-light">See the work</a>
            <Link href="/book-a-call" className="btn btn-line">Start a project</Link>
          </div>
        </div>
      </Stop>

      <Stop id="now" tall label="What I'm building now">
        <Voice engine={live} ready={state === "ready"} />
      </Stop>

      {SCREENS.map((p, i) => (
        <Stop key={p.id} id={i === 0 ? "work" : undefined} label={p.name}>
          <div className={`mt-auto w-full md:my-auto md:w-[31%] ${i % 2 ? "" : "md:ml-auto"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/images/hall/${p.id}.jpg`} alt="" loading="lazy" className="machine-flat mb-6 w-full" />
            <h2 className="display m-0 text-[clamp(38px,4.6vw,72px)]">{p.name}</h2>
            <p className="m-0 mt-4 max-w-[400px] text-[17px] leading-[1.5] text-white/80">{LINES[p.id]}</p>
            <p className="m-0 mt-3 text-[15px] text-white/65">
              {p.role}{p.org ? ` at ${p.org}` : ""}, {p.year}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/projects?p=${p.id}`} className="btn btn-light">How it works</Link>
              <a href={p.href} target="_blank" rel="noreferrer" className="btn btn-line">Visit</a>
            </div>
            {i === SCREENS.length - 1 && (
              <Link href="/projects" className="link mt-6 inline-flex min-h-11 items-center text-[16px]">See all {PROJECTS.length} projects</Link>
            )}
          </div>
        </Stop>
      ))}

      <Stop id="proof" tall label="Results so far">
        <div className="mt-auto w-full md:my-auto md:ml-auto md:w-[37%]" onPointerLeave={() => live.current?.fact(-1)}>
          <h2 className="display m-0 text-[clamp(32px,4vw,62px)]">It has to work after launch</h2>
          <dl className="m-0 mt-5 md:mt-8">
            {PROOF.map(([n, text, org], i) => (
              <div key={org} onPointerEnter={() => live.current?.fact(i)} className="pointer-events-auto grid grid-cols-[104px_1fr] items-baseline gap-x-4 border-t border-white/20 py-3 md:grid-cols-1 md:gap-y-1 md:py-4 xl:grid-cols-[172px_1fr]">
                <dt className="display text-[clamp(24px,2.5vw,38px)]">{n}</dt>
                <dd className="m-0 text-[15px] leading-[1.45] text-white/80 md:text-[17px]">{text} <span className="text-white/65">{org}</span></dd>
              </div>
            ))}
          </dl>
        </div>
      </Stop>

      <Stop id="websites" label="Websites and their prompts">
        <h2 className="display m-0 max-w-[900px] text-[clamp(38px,5.2vw,92px)]">Websites, with the prompts</h2>
        <div className="mt-auto flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="m-0 max-w-[520px] text-[17px] leading-[1.5] text-white/80">
            I build these with AI, one industry at a time. Copy a prompt, paste it into Claude Code, and make your own.
          </p>
          <Link href="/websites" className="btn btn-light self-start">See them all</Link>
        </div>
      </Stop>

      {SITES.map((p, i) => (
        <Stop key={p.id} id={`site-${p.id}`} label={p.name}>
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
        <div className="mt-auto w-full md:my-auto md:ml-auto md:w-[37%]">
          <h2 className="display m-0 text-[clamp(34px,4.4vw,68px)]">Hi, I&apos;m Naman</h2>
          <p className="m-0 mt-4 max-w-[480px] text-[17px] leading-[1.55] text-white/80">
            I&apos;m a full-stack engineer in Delhi NCR. Over the last 2+ years I&apos;ve shipped e-commerce at Mono, cloud-cost
            tools at XEqualTo and multi-agent property search at Star Estate. Now I build real-time voice AI at GrowthYari.
          </p>
          <p className="m-0 mt-3 max-w-[480px] text-[17px] leading-[1.55] text-white/80">
            Off the keyboard: long bike rides, cricket and badminton.
          </p>
          <p className="sr-only">I work with {CHIPS.join(", ")}.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/about" className="btn btn-light">Read my story</Link>
            <a href="https://github.com/Namanb454" target="_blank" rel="noreferrer" className="btn btn-line">See my GitHub</a>
          </div>
        </div>
      </Stop>

      <Stop id="contact" label="Contact">
        <div className="machine-end m-auto text-center text-[var(--fg)]">
          <h2 className="display m-0 text-[clamp(38px,5.2vw,92px)]">What should we build?</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/book-a-call" className="btn">Book a call</Link>
            <a href="https://www.instagram.com/namanbansaldev/" target="_blank" rel="noreferrer" className="btn btn-line machine-ig">Message me on Instagram</a>
          </div>
        </div>
      </Stop>
    </div>
  );
}
