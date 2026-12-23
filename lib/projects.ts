import type { ArtVariant } from "@/components/ProjectArt";

export type Group = "code" | "design" | "ai";
export type Project = {
  id: string;
  name: string;
  kind: string;
  type: string;
  desc: string;
  img?: string;
  org?: string;
  groups: Group[];
  v: ArtVariant;
  bg: string;
  fgc?: string;
  gridc?: string;
  stack: string[];
  href: string;
  role: string;
  status: string;
  year?: string;
  overview: string;
  /* a website hosted under public/sites, played live on the project page;
     scene is the section that plays as the visitor scrolls */
  site?: { src: string; scene: string };
};

export const STACK: Record<string, [string, string]> = {
  TypeScript: ["Ts", "01"],
  "Next.js": ["Nx", "02"],
  React: ["Re", "03"],
  "Node.js": ["Nd", "04"],
  "Tailwind CSS": ["Tw", "05"],
  NestJS: ["Ns", "06"],
  LLMs: ["Ai", "07"],
  FastAPI: ["Fa", "08"],
  PostgreSQL: ["Pg", "09"],
  TanStack: ["Tq", "10"],
  Zustand: ["Zu", "11"],
  Python: ["Py", "12"],
};

export const PROJECTS: Project[] = [
  {
    id: "space",
    name: "Space",
    kind: "WEBSITE",
    type: "Website · Real-time 3D",
    desc: "Landing page where you scroll through a space mission",
    img: "/images/space.jpg",
    groups: ["code", "design"],
    v: "type",
    bg: "#000000",
    fgc: "#F5F5F5",
    gridc: "#1C1C1C",
    stack: [],
    href: "/sites/space/index.html",
    year: "2026",
    role: "Concept, design & build",
    status: "Concept",
    site: { src: "/sites/space/index.html", scene: ".flight" },
    overview:
      "Space is a landing page for a fictional company that refuels satellites. As you scroll, a small tug finds a satellite, docks, refuels it, moves it to a higher orbit and finally brings it down. There are no photos or videos: the Earth, both spacecraft and the re-entry are 3D, drawn live in the browser with Three.js and custom shaders. I made it with Claude Code, and the full prompt is below.",
  },
  {
    id: "growthyari",
    name: "GrowthYari",
    kind: "VOICE AI",
    type: "AI · Hiring assessments",
    desc: "AI voice hiring assessment platform",
    groups: ["code", "ai"],
    v: "type",
    bg: "#0A0A0A",
    fgc: "#F5F5F5",
    gridc: "#1C1C1C",
    stack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "LLMs"],
    href: "",
    year: "2026",
    role: "AI Full Stack Engineer · Contract",
    status: "In pilots",
    overview:
      "GrowthYari runs AI voice role-play assessments for hiring. A candidate speaks with an LLM-driven agent in English, Hindi or Hinglish over a real-time pipeline (Sarvam speech-to-text and text-to-speech). After the call, a Gemini scoring service rates 8 rubric dimensions with schema-constrained JSON, links every score to the transcript lines behind it, and produces an evidence-linked scorecard and a 7-day improvement plan. I designed the FastAPI and PostgreSQL backend and built the employer dashboard and candidate flow in Next.js.",
  },
  {
    id: "roomi",
    name: "Roomi",
    kind: "PROPTECH",
    type: "Web app · Marketplace",
    desc: "Room rental & roommate-finding platform",
    img: "/images/roomi.png",
    org: "Mono",
    groups: ["code"],
    v: "type",
    bg: "#FFFFFF",
    fgc: "#0A0A0A",
    gridc: "#F0F0F0",
    stack: [],
    href: "https://roomiapp.com/",
    year: "2025",
    role: "Full-stack developer",
    status: "Live",
    overview:
      "Roomi is a room rental and roommate-finding platform that connects verified renters with available rooms and compatible roommates. It features map and list browsing with rich filters — price, urgency, layout, gender, verification, amenities and duration — plus roommate verification and in-app safety checks.",
  },
  {
    id: "mapledrive",
    name: "Maple Drive",
    kind: "WEBSITE",
    type: "Marketing website",
    desc: "Executive search firm website",
    img: "/images/maple_drive.png",
    org: "Mono",
    groups: ["code", "design"],
    v: "type",
    bg: "#0A0A0A",
    fgc: "#F5F5F5",
    gridc: "#1C1C1C",
    stack: [],
    href: "https://mapledrive.com/",
    year: "2025",
    role: "Design & development",
    status: "Live",
    overview:
      "Maple Drive Partners is the marketing site for a retained executive search firm serving institutional asset managers and family offices. A refined, editorial experience that communicates four decades of relationships, absolute discretion and a highly selective partnership model.",
  },
  {
    id: "dashboard",
    name: "Dashboard Builder",
    kind: "NO-CODE",
    type: "Web app",
    desc: "Drag-and-drop no-code dashboard builder",
    img: "/images/no_code_dashboard_builder.png",
    groups: ["code"],
    v: "bars",
    bg: "#FFFFFF",
    stack: ["React", "Next.js", "TypeScript", "TanStack", "Zustand", "Tailwind CSS"],
    href: "https://no-code-dashboard-builder-9ja4.vercel.app/",
    year: "2025",
    role: "Full-stack developer",
    status: "Shipped",
    overview:
      "A drag-and-drop dashboard builder — fully customisable, with a live canvas that exports the result as clean, production-ready code.",
  },
  {
    id: "lpbuilder",
    name: "LP Builder",
    kind: "NO-CODE",
    type: "No-code builder · Web app",
    desc: "No-code landing page builder, exports PHP",
    img: "/images/no_code_landing_page_builder.png",
    groups: ["code", "design"],
    v: "type",
    bg: "#0A0A0A",
    fgc: "#F5F5F5",
    gridc: "#1C1C1C",
    stack: [],
    href: "https://no-code-landing-page-builder.vercel.app/",
    year: "2026",
    role: "Design & development",
    status: "Live",
    overview:
      "LP Builder is a no-code builder for real-estate campaign landing pages. A three-pane visual editor lets you edit every text, image, colour and font, then export a ready-to-upload folder of clean PHP — with built-in lead capture, UTM/GCLID tracking, Find & Replace for relaunches, and analytics integrations (gtag, GTM, Meta Pixel). No sign-up, no build step.",
  },
  {
    id: "munimji",
    name: "Munimji",
    kind: "VOICE AI",
    type: "Voice AI · Ledger",
    desc: "Voice-first ledger for small businesses",
    groups: ["code", "ai"],
    v: "type",
    bg: "#0A0A0A",
    fgc: "#F5F5F5",
    gridc: "#1C1C1C",
    stack: ["TypeScript", "Next.js", "LLMs"],
    href: "",
    role: "Full-stack developer",
    status: "In progress",
    overview:
      "Munimji is a voice-first ledger for small businesses. Spoken entries in Hindi, English or Hinglish are transcribed with speech-to-text and parsed by an LLM with tool calling into structured transactions (party, amount, credit or debit, date). Entries are stored in PostgreSQL with per-customer running balances, dues tracking and payment reminders, so a shopkeeper can keep accounts without typing.",
  },
  {
    id: "webpforge",
    name: "WebP Forge",
    kind: "TOOL",
    type: "Browser tool · Web app",
    desc: "Batch image converter & compressor",
    img: "/images/webpforge.jpg",
    groups: ["code"],
    v: "type",
    bg: "#0A0A0A",
    fgc: "#F5F5F5",
    gridc: "#1C1C1C",
    stack: [],
    href: "https://image-converter-beryl-chi.vercel.app/",
    year: "2026",
    role: "Design & development",
    status: "Live",
    overview:
      "WebP Forge is a browser-based image converter and compressor. Drop in a batch of images, set a quality target with ECO / BAL / PRO presets, and export optimised WebP — all client-side, with a live spectral preview of each result.",
  },
  {
    id: "tipriyo",
    name: "Tipriyo",
    kind: "AI",
    type: "AI · Virtual staging",
    desc: "AI virtual staging with 7+ room styles",
    img: "/images/tipriyo.png",
    groups: ["design", "ai"],
    v: "phones",
    bg: "#1A1A1A",
    stack: [],
    href: "https://tipriyo.ai",
    year: "2024",
    role: "Design & development",
    status: "Shipped",
    overview:
      "Tipriyo is an AI virtual staging app with 7+ room categories and styles, saving up to 90% of traditional staging cost. I designed the flows and shipped the interface.",
  },
  {
    id: "docugen",
    name: "Docu Gen",
    kind: "AI",
    type: "AI · Docs",
    desc: "Document processing and summarization",
    img: "/images/p12.webp",
    groups: ["code", "ai"],
    v: "type",
    bg: "#EDEDED",
    fgc: "#0A0A0A",
    gridc: "#DCDCDC",
    stack: ["LLMs", "Node.js"],
    href: "https://docugen.ai",
    year: "2026",
    role: "Full-stack developer",
    status: "Shipped",
    overview:
      "Docu Gen is an intelligent document processing and summarization tool that streamlines writing workflows with NLP and LLMs.",
  },
  {
    id: "reamor",
    name: "Reamor UI",
    kind: "OPEN SOURCE",
    type: "UI library",
    desc: "Parallax animation library for React",
    img: "/images/p1.webp",
    groups: ["code", "design"],
    v: "type",
    bg: "#0A0A0A",
    fgc: "#F5F5F5",
    gridc: "#1C1C1C",
    stack: ["React", "TypeScript"],
    href: "https://reamor-ui.vercel.app/",
    year: "2024",
    role: "Creator",
    status: "Shipped",
    overview:
      "Reamor UI is an open-source library that lets developers add smooth parallax animations to their interfaces with minimal setup.",
  },
];
