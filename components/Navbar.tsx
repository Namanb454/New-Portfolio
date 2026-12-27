"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { scrollToTarget } from "./SmoothScroll";

const LINKS = [
  { href: "/#work", hash: "#work", label: "Work", match: "/projects" },
  { href: "/websites", label: "Websites", match: "/websites" },
  { href: "/gallery", label: "Gallery", match: "/gallery", wide: true },
  { href: "/about", label: "About", match: "/about" },
];

export default function Navbar({ home }: { home: boolean }) {
  const path = usePathname();
  return (
    <header className={`site-nav ${home ? "is-home" : ""}`}>
      <Link href="/" className="wordmark" onClick={(e) => { if (home) { e.preventDefault(); scrollToTarget(0); } }}>
        Naman Bansal
      </Link>
      <nav aria-label="Primary" className="flex items-center gap-5 sm:gap-8">
        {LINKS.map((l) => (
          <Link
            key={l.label}
            href={l.href}
            aria-current={path.startsWith(l.match) ? "page" : undefined}
            onClick={(e) => { if (home && l.hash) { e.preventDefault(); scrollToTarget(l.hash); } }}
            className={`link min-h-11 items-center text-[15px] sm:text-[16px] ${l.wide ? "hidden sm:inline-flex" : "inline-flex"}`}
          >
            {l.label}
          </Link>
        ))}
        <Link href="/book-a-call" className="btn btn-small">Let&apos;s talk</Link>
      </nav>
    </header>
  );
}
