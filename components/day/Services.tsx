import BlurLines from "./BlurLines";

function IconFullStack() {
  return (
    <svg width="86" height="64" viewBox="0 0 86 64" aria-hidden="true">
      <rect x="1" y="6" width="58" height="46" rx="9" fill="#fff" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="0" />
      <rect x="1" y="6" width="58" height="12" rx="9" fill="#eef4ff" />
      <circle cx="10" cy="12" r="2" fill="#f87171" />
      <circle cx="17" cy="12" r="2" fill="#fbbf24" />
      <circle cx="24" cy="12" r="2" fill="#34d399" />
      <rect x="9" y="26" width="26" height="4" rx="2" fill="#d4d4d4" />
      <rect x="9" y="34" width="38" height="4" rx="2" fill="#e5e5e5" />
      {[[1, 6], [59, 6], [1, 52], [59, 52]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 2.5} y={y - 2.5} width="5" height="5" rx="1" fill="#fff" stroke="#3b82f6" />
      ))}
      <path d="M52 34 L52 58 L58 52 L62 61 L66 59 L62 50 L70 50 Z" fill="#141414" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function IconVoice() {
  return (
    <svg width="86" height="64" viewBox="0 0 86 64" aria-hidden="true">
      <defs>
        <linearGradient id="appDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4a4a" />
          <stop offset="1" stopColor="#0a0a0a" />
        </linearGradient>
      </defs>
      <rect x="1" y="4" width="54" height="54" rx="14" fill="url(#appDark)" />
      <rect x="2" y="5" width="52" height="20" rx="12" fill="#fff" opacity="0.1" />
      {[10, 18, 26, 14, 22, 8].map((h, i) => (
        <rect key={i} x={12 + i * 6} y={31 - h / 2} width="3.5" height={h} rx="1.75" fill="#ffc34d" />
      ))}
      <rect x="44" y="28" width="38" height="34" rx="11" fill="#fff" stroke="rgba(0,0,0,0.12)" />
      <rect x="58" y="34" width="10" height="15" rx="5" fill="#141414" />
      <path d="M54 44a9 9 0 0 0 18 0M63 53v5" stroke="#141414" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function IconAgents() {
  return (
    <svg width="86" height="64" viewBox="0 0 86 64" aria-hidden="true">
      <path d="M18 18 L43 46 L68 18" stroke="#c9c6bc" strokeWidth="1.5" fill="none" strokeDasharray="3 3" />
      {[
        { x: 4, y: 4, c: "#141414" },
        { x: 54, y: 4, c: "#f59a12" },
        { x: 29, y: 32, c: "#3b82f6" },
      ].map((a, i) => (
        <g key={i}>
          <rect x={a.x} y={a.y} width="28" height="28" rx="8" fill="#fff" stroke="rgba(0,0,0,0.12)" />
          <circle cx={a.x + 14} cy={a.y + 11} r="4.5" fill={a.c} />
          <rect x={a.x + 7} y={a.y + 18} width="14" height="4" rx="2" fill={a.c} opacity="0.35" />
        </g>
      ))}
    </svg>
  );
}

function IconDashboard() {
  return (
    <svg width="86" height="64" viewBox="0 0 86 64" aria-hidden="true">
      <rect x="1" y="4" width="62" height="50" rx="10" fill="#fff" stroke="rgba(0,0,0,0.12)" />
      {[16, 26, 20, 34, 24].map((h, i) => (
        <rect key={i} x={10 + i * 10} y={46 - h} width="6" height={h} rx="2" fill={i === 3 ? "#141414" : "#d6d3c9"} />
      ))}
      <rect x="50" y="38" width="34" height="20" rx="10" fill="#141414" />
      <circle cx="74" cy="48" r="7" fill="#ffc34d" />
    </svg>
  );
}

const SERVICES = [
  {
    title: "Full-stack products",
    body: "From database schema and API design to frontend architecture and deployment, mostly in the TypeScript ecosystem: Next.js, React, NestJS and PostgreSQL.",
    Icon: IconFullStack,
  },
  {
    title: "Voice AI",
    body: "Real-time voice pipelines with speech-to-text, an LLM agent and text-to-speech, in English, Hindi and Hinglish, with scoring you can trace back to the transcript.",
    Icon: IconVoice,
  },
  {
    title: "Multi-agent systems",
    body: "Role-scoped agents with their own tools, data and permissions, running in parallel and merging into one live view people can trust.",
    Icon: IconAgents,
  },
  {
    title: "Dashboards & internal tools",
    body: "Data-heavy dashboards, RBAC and no-code builders that teams use every day, built to stay fast as accounts and screens pile up.",
    Icon: IconDashboard,
  },
];

export default function Services() {
  return (
    <section aria-labelledby="services-h" className="cell plain">
      <div className="lined px-5 py-24 text-center md:py-32">
        <BlurLines
          id="services-h"
          lines={["Everything your product needs", "to ship and scale"]}
          className="font-serif text-[clamp(34px,5.4vw,68px)] leading-[1.05] tracking-[-0.01em]"
        />
      </div>
      <ul className="m-0 grid list-none border-t border-[var(--line)] p-0 md:grid-cols-2">
        {SERVICES.map(({ title, body, Icon }, i) => (
          <li
            key={title}
            className={`border-[var(--line)] p-6 md:p-8 ${i < SERVICES.length - 1 ? "border-b" : ""} ${
              i < 2 ? "md:border-b" : "md:border-b-0"
            } ${i % 2 === 0 ? "md:border-r" : ""}`}
          >
            <Icon />
            <h3 className="m-0 mt-10 font-serif text-[32px] font-normal leading-none">{title}</h3>
            <p className="m-0 mt-3 max-w-[460px] text-[15px] leading-[1.65] text-[var(--muted)]">{body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
