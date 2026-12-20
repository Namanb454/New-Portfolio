export type Role = {
  company: string;
  role: string;
  dates: string;
  summary: string;
  highlights: string[];
};

export const EXPERIENCE: Role[] = [
  {
    company: "GrowthYari",
    role: "AI Full Stack Engineer · Contract",
    dates: "Nov 2026 – Present",
    summary: "An AI voice hiring assessment platform.",
    highlights: [
      "Real-time voice AI pipeline for role-play hiring assessments in English, Hindi and Hinglish: Sarvam STT, an LLM role-play agent and Sarvam TTS.",
      "Scoring service on Gemini with schema-constrained JSON across 8 rubric dimensions, linking every score to the transcript lines behind it.",
      "FastAPI and PostgreSQL backend with a Next.js employer dashboard; 25+ assessments run across free trials with 4 companies.",
    ],
  },
  {
    company: "Star Estate",
    role: "SDE 1",
    dates: "Feb 2026 – Nov 2026",
    summary: "Multi-agent systems for proptech and internal reporting.",
    highlights: [
      "PropAdvise: a scoring layer of 4 specialist agents (RERA filings, builder history, locality, price trends) writing source-tagged rows for 40+ signals.",
      "StarIQ: a multi-agent reporting system with 4 role-scoped agents in isolated workspaces, merging into one live dashboard.",
      "Unified 5 data sources behind one schema, cutting report turnaround from 3 days to near-instant.",
    ],
  },
  {
    company: "XEqualTo",
    role: "Full Stack Developer",
    dates: "Apr 2025 – Apr 2026",
    summary: "Real-time multi-cloud cost observability.",
    highlights: [
      "Quper: architected the frontend of a multi-cloud cost platform across 30+ screens in Next.js 14, Zustand, shadcn/ui and Recharts.",
      "FastAPI APIs slicing 100+ enterprise accounts in real time; the dashboards drove a 20–30% infrastructure cost reduction.",
      "Hierarchical RBAC for 100+ users (35% fewer misconfigurations) and an SSE-streaming LLM chatbot that cut support tickets by 40%.",
    ],
  },
  {
    company: "Mono",
    role: "SDE",
    dates: "May 2025 – Feb 2026",
    summary: "E-commerce integrations and a wellness booking platform.",
    highlights: [
      "Livspace E-commerce: an integration proxy routing Shopify orders to the right designers via webhooks, with real-time status sync.",
      "Rebuilt the storefront in Shopify Liquid with a custom cost calculator, checkout flow and a pilot funnel for a new product line.",
      "Behealable: full-stack wellness booking with real-time availability, Stripe, auto-generated Google Meet links and magic-link sign-in; practitioners go live in under 10 minutes.",
    ],
  },
];

export const EDUCATION = {
  school: "GGSIPU, Delhi",
  degree: "B.Tech, Information Technology",
  dates: "May 2025",
};

// every skill on the resume, grouped the way the resume groups them
export const SKILL_GROUPS: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["JavaScript", "TypeScript", "Python"] },
  {
    group: "Frontend",
    items: ["React", "Next.js", "TanStack Query", "Redux", "Zustand", "GraphQL", "Framer Motion", "Tailwind CSS", "HTML/CSS"],
  },
  {
    group: "Backend & DB",
    items: ["Node.js", "Express.js", "NestJS", "FastAPI", "REST APIs", "PostgreSQL", "MongoDB", "SQL"],
  },
  {
    group: "AI",
    items: [
      "LLMs",
      "RAG",
      "LangChain",
      "LangGraph",
      "MCPs",
      "Voice AI (STT/TTS)",
      "Prompt engineering",
      "FAISS",
      "ChromaDB",
      "Tool calling",
    ],
  },
  {
    group: "Tools & Cloud",
    items: ["AWS", "Docker", "Git", "GitHub Actions", "CI/CD", "Postman", "Firebase", "Supabase", "Vercel", "Railway", "Render"],
  },
];
