/* A field of marigolds along the bottom of the Works pages. Positions come
   from a seeded generator so server and client markup match. */

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Flower = { x: number; h: number; s: number; d: number; dur: number; flip: boolean };

const W = 1180;
const H = 240;

const FLOWERS: Flower[] = (() => {
  const r = rng(108);
  const out: Flower[] = [];
  const n = 44;
  for (let i = 0; i < n; i++) {
    const depth = r();
    out.push({
      x: (i / n) * W + (r() - 0.5) * 30,
      h: 50 + depth * 110,
      s: 8 + depth * 11,
      d: -r() * 5,
      dur: 4 + r() * 3,
      flip: r() < 0.5,
    });
  }
  // smaller (farther) flowers first, so nearer ones overlap them
  return out.sort((a, b) => a.s - b.s);
})();

function Head({ x, y, s }: { x: number; y: number; s: number }) {
  const outer = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2);
  const inner = Array.from({ length: 9 }, (_, i) => (i / 9) * Math.PI * 2 + 0.3);
  return (
    <g>
      {outer.map((a, i) => (
        <circle key={`o${i}`} cx={x + Math.cos(a) * s * 0.62} cy={y + Math.sin(a) * s * 0.62} r={s * 0.42} fill={i % 2 ? "#f59a12" : "#f7b21f"} />
      ))}
      {inner.map((a, i) => (
        <circle key={`i${i}`} cx={x + Math.cos(a) * s * 0.32} cy={y + Math.sin(a) * s * 0.32} r={s * 0.32} fill={i % 2 ? "#f08a0c" : "#ffb92e"} />
      ))}
      <circle cx={x} cy={y} r={s * 0.2} fill="#b35a00" />
    </g>
  );
}

export default function MarigoldField() {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="meadowDay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe8c4" stopOpacity="0" />
          <stop offset="1" stopColor="#c9d9a0" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <rect x="0" y={H * 0.45} width={W} height={H * 0.55} fill="url(#meadowDay)" />
      {FLOWERS.map((f, i) => {
        const top = H - f.h;
        const lean = f.flip ? -1 : 1;
        return (
          <g key={i} className="sway" style={{ animationDelay: `${f.d}s`, animationDuration: `${f.dur}s` }}>
            <path
              d={`M${f.x} ${H} C ${f.x - 6 * lean} ${H - f.h * 0.5}, ${f.x + 6 * lean} ${H - f.h * 0.75}, ${f.x} ${top}`}
              stroke="#5f7f2e"
              strokeWidth={1.6 + f.s * 0.06}
              fill="none"
            />
            <path
              d={`M${f.x} ${H - f.h * 0.42} q ${-16 * lean} -5 ${-22 * lean} -17 q ${14 * lean} 2 ${22 * lean} 12`}
              fill="#6f9237"
            />
            <Head x={f.x} y={top} s={f.s} />
          </g>
        );
      })}
    </svg>
  );
}
