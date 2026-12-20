import type { Glyph as GlyphName } from "@/lib/teardowns";

/* Stage icons, drawn around (0,0) inside a 48-unit box. */
export default function Glyph({ name }: { name: GlyphName }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "mic":
      return <g {...s}><rect x="-7" y="-18" width="14" height="22" rx="7" /><path d="M-13 -2a13 13 0 0 0 26 0M0 11v7" /></g>;
    case "waveText":
      return <g {...s}><path d="M-20 -6v12M-14 -12v24M-8 -4v8M2 -8h18M2 0h14M2 8h18" /></g>;
    case "textWave":
      return <g {...s}><path d="M-20 -8h18M-20 0h14M-20 8h18M8 -6v12M14 -12v24M20 -4v8" /></g>;
    case "spark":
      return <path d="M0 -18c1.2 10 7.8 16.8 18 18-10.2 1.2-16.8 8-18 18-1.2-10-7.8-16.8-18-18 10.2-1.2 16.8-8 18-18z" fill="currentColor" />;
    case "bars":
      return <g {...s}><path d="M-16 14V2M-6 14V-6M4 14V-12M14 14V-2" /></g>;
    case "layers":
      return <g {...s}><path d="M0 -16 20 -6 0 4 -20 -6z" /><path d="M-20 2 0 12 20 2M-20 10 0 20 20 10" /></g>;
    case "sliders":
      return <g {...s}><path d="M-18 -10h36M-18 0h36M-18 10h36" /><circle cx="-6" cy="-10" r="3.5" fill="#fff" /><circle cx="8" cy="0" r="3.5" fill="#fff" /><circle cx="-12" cy="10" r="3.5" fill="#fff" /></g>;
    case "search":
      return <g {...s}><circle cx="-4" cy="-4" r="11" /><path d="M4 4l12 12" /></g>;
    case "code":
      return <g {...s}><path d="M-8 -12-20 0l12 12M8 -12l12 12-12 12M4 -16-4 16" /></g>;
    case "form":
      return <g {...s}><rect x="-16" y="-18" width="32" height="36" rx="5" /><path d="M-9 -8h18M-9 0h18M-9 8h10" /></g>;
    case "grid":
      return <g {...s}><rect x="-17" y="-17" width="14" height="14" rx="3" /><rect x="3" y="-17" width="14" height="14" rx="3" /><rect x="-17" y="3" width="14" height="14" rx="3" /><rect x="3" y="3" width="14" height="14" rx="3" /></g>;
    case "cursor":
      return <path d="M-10 -16 -10 12-3 6 2 17 7 15 2 4 11 4z" fill="currentColor" />;
    case "chat":
      return <g {...s}><path d="M-18 -12h36v22H-4l-9 8v-8h-5z" /><path d="M-9 -2h18" /></g>;
    case "db":
      return <g {...s}><ellipse cx="0" cy="-12" rx="16" ry="5" /><path d="M-16 -12v24c0 3 7 5 16 5s16-2 16-5v-24M-16 0c0 3 7 5 16 5s16-2 16-5" /></g>;
    case "bell":
      return <g {...s}><path d="M-12 8V-3a12 12 0 0 1 24 0V8l4 5h-32z" /><path d="M-4 17a4 4 0 0 0 8 0" /></g>;
    case "home":
      return <g {...s}><path d="M-18 -2 0 -17 18 -2V16H-18z" /><path d="M-5 16V5h10v11" /></g>;
    case "shield":
      return <g {...s}><path d="M0 -18 16 -11v8c0 10-7 17-16 21-9-4-16-11-16-21v-8z" /><path d="M-6 0l5 5 8-9" /></g>;
    case "check":
      return <g {...s}><circle r="17" /><path d="M-8 0l6 6 10-11" /></g>;
    case "globe":
      return <g {...s}><circle r="17" /><path d="M-17 0h34M0 -17c-7 8-7 26 0 34M0 -17c7 8 7 26 0 34" /></g>;
    case "upload":
      return <g {...s}><path d="M0 8V-14M-9 -6 0 -15l9 9M-18 8v8h36V8" /></g>;
    case "scan":
      return <g {...s}><path d="M-18 -8v-10h10M8 -18h10v10M18 8v10H8M-8 18h-10V8M-12 0h24" /></g>;
    case "image":
      return <g {...s}><rect x="-18" y="-15" width="36" height="30" rx="5" /><circle cx="-7" cy="-5" r="3.5" /><path d="M-18 11 -4 0l8 7 6-5 8 7" /></g>;
    case "gauge":
      return <g {...s}><path d="M-17 8a17 17 0 1 1 34 0" /><path d="M0 8 9 -5" /></g>;
    case "download":
      return <g {...s}><path d="M0 -15V7M-9 -1 0 8l9-9M-18 10v6h36v-6" /></g>;
    case "file":
      return <g {...s}><path d="M-13 -18h17l9 9V18h-26z" /><path d="M4 -18v9h9M-6 2h12M-6 9h12" /></g>;
  }
}
