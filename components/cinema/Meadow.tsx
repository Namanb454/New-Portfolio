"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import Fireflies from "./Fireflies";

const svgProps = {
  viewBox: "0 0 1440 400",
  preserveAspectRatio: "xMidYMax slice",
  className: "absolute inset-0 h-full w-full",
  "aria-hidden": true,
} as const;

/* A small glowing laptop, used for the distant figures on the far hills. */
function DistantLaptop({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r="60" fill="url(#warmGlow)" opacity="0.55" />
      <circle cx="-14" cy="-6" r="7" fill="#081426" />
      <path d="M-24 14 C-24 2 -20 -2 -14 -2 C-8 -2 -4 2 -4 14 Z" fill="#081426" />
      <path d="M0 -6 L16 -9 L17 5 L1 7 Z" fill="#ffe3a3" />
      <path d="M-2 8 L19 5 L21 8 L0 11 Z" fill="#16213a" />
    </g>
  );
}

export default function Meadow({
  progress,
  mx,
}: {
  progress: MotionValue<number>;
  mx: MotionValue<number>;
}) {
  // the camera rises: nearer layers fall away faster
  const farY = useTransform(progress, [0, 1], ["0vh", "10vh"]);
  const midY = useTransform(progress, [0, 1], ["0vh", "22vh"]);
  const frontY = useTransform(progress, [0, 1], ["0vh", "38vh"]);
  const farX = useTransform(mx, (v) => v * -12);
  const midX = useTransform(mx, (v) => v * -24);
  const frontX = useTransform(mx, (v) => v * -40);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44vh] min-h-[260px]">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <radialGradient id="warmGlow">
            <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.55" />
            <stop offset="0.4" stopColor="#f39a4a" stopOpacity="0.18" />
            <stop offset="1" stopColor="#f39a4a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff6d6" />
            <stop offset="1" stopColor="#ffc861" />
          </linearGradient>
          <linearGradient id="farHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#173660" />
            <stop offset="1" stopColor="#0a1a33" />
          </linearGradient>
          <linearGradient id="midHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d2142" />
            <stop offset="1" stopColor="#071328" />
          </linearGradient>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>
      </svg>

      <motion.div style={{ y: farY, x: farX }} className="absolute inset-0">
        <svg {...svgProps}>
          <path d="M0 250 C 180 205, 330 220, 480 236 S 820 192, 1000 222 S 1300 204, 1440 232 L1440 400 L0 400 Z" fill="url(#farHill)" />
          <DistantLaptop x={290} y={236} s={0.9} />
          <DistantLaptop x={1160} y={218} s={0.75} />
        </svg>
      </motion.div>

      <motion.div style={{ y: midY, x: midX }} className="absolute inset-0">
        <svg {...svgProps}>
          <path d="M0 292 C 200 262, 380 282, 560 290 S 900 262, 1100 282 S 1340 270, 1440 286 L1440 400 L0 400 Z" fill="url(#midHill)" />
          {/* stacks of books, a nod to the late-night study scene */}
          <g fill="#0b1b36" stroke="#ffcf7a" strokeOpacity="0.18">
            <rect x="1238" y="236" width="46" height="9" rx="1.5" />
            <rect x="1234" y="245" width="54" height="10" rx="1.5" />
            <rect x="1240" y="255" width="44" height="9" rx="1.5" />
            <rect x="1232" y="264" width="58" height="11" rx="1.5" />
          </g>
        </svg>
      </motion.div>

      <motion.div style={{ y: frontY, x: frontX }} className="absolute inset-0">
        <svg {...svgProps}>
          <ellipse cx="760" cy="336" rx="220" ry="34" fill="url(#warmGlow)" opacity="0.5" />
          <circle cx="806" cy="300" r="170" fill="url(#warmGlow)" opacity="0.7" />
          <path d="M0 336 C 240 306, 420 322, 600 330 S 900 318, 1080 326 S 1340 308, 1440 322 L1440 400 L0 400 Z" fill="#050c1a" />

          {/* the engineer, seen from behind, lit by the screen */}
          <g>
            <path d="M648 334 C 648 292, 664 270, 700 263 C 736 270, 752 292, 752 334 Z" fill="#060d1c" />
            <rect x="692" y="246" width="16" height="20" rx="6" fill="#060d1c" />
            <circle cx="700" cy="234" r="19" fill="#060d1c" />
            <path d="M682 226 C 686 212, 712 208, 719 224 C 712 218, 692 218, 682 226 Z" fill="#0a1428" />
            <path
              d="M716 226 C 722 236, 718 248, 712 254 M736 272 C 748 286, 752 306, 752 334"
              fill="none"
              stroke="#ffcf7a"
              strokeOpacity="0.55"
              strokeWidth="2"
              filter="url(#soft)"
            />
          </g>

          {/* the laptop */}
          <g>
            <path d="M774 290 L836 280 L839 322 L777 328 Z" fill="url(#screen)" />
            <path d="M774 290 L836 280 L839 322 L777 328 Z" fill="#ffe7a8" opacity="0.6" filter="url(#soft)" />
            <path d="M768 330 L846 322 L853 330 L775 339 Z" fill="#18223a" />
            <g stroke="#c9963f" strokeOpacity="0.5" strokeWidth="1.2">
              <line x1="786" y1="296" x2="812" y2="292" />
              <line x1="786" y1="304" x2="824" y2="299" />
              <line x1="786" y1="312" x2="806" y2="309" />
            </g>
          </g>
        </svg>
        <Fireflies />
      </motion.div>
    </div>
  );
}
