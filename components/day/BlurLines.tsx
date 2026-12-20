"use client";

import { motion, type Variants } from "framer-motion";

// Teardown's entrance curve
const ease = [0.16, 1, 0.3, 1] as const;

const line: Variants = {
  hidden: { opacity: 0, filter: "blur(14px)", y: 16 },
  show: { opacity: 1, filter: "blur(0px)", y: 0, transition: { duration: 1.1, ease } },
};

/* A heading whose lines resolve from a blur, one after another. Lines break
   where written on wide screens and flow together on phones. */
export default function BlurLines({
  lines,
  as = "h2",
  id,
  className = "",
  onMount = false,
  delay = 0,
}: {
  lines: string[];
  as?: "h1" | "h2" | "p";
  id?: string;
  className?: string;
  onMount?: boolean;
  delay?: number;
}) {
  const Tag = as === "h1" ? motion.h1 : as === "p" ? motion.p : motion.h2;
  const trigger = onMount
    ? { animate: "show" }
    : { whileInView: "show", viewport: { once: true, margin: "-12% 0px" } };

  return (
    <Tag
      id={id}
      className={`m-0 font-normal ${className}`}
      initial="hidden"
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: delay } } }}
    >
      {lines.map((l, i) => (
        <motion.span key={l} variants={line} className="inline md:block">
          {l}
          {i < lines.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </Tag>
  );
}
