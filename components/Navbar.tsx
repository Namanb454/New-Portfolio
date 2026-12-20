import Link from "next/link";

function Sun() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function Moon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </svg>
  );
}

/* Works is the day side, Story the night side: the toggle is the navigation. */
export default function Navbar({ night }: { night: boolean }) {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)]/80 backdrop-blur-md">
      <div className="relative flex h-16 items-center justify-between px-3 sm:px-4">
        <nav aria-label="Primary" className="seg">
          <Link href="/" aria-current={night ? undefined : "page"} className={`seg-item ${night ? "" : "gloss"}`}>
            <Sun />
            Works
          </Link>
          <Link href="/about" aria-current={night ? "page" : undefined} className={`seg-item ${night ? "gloss" : ""}`}>
            <Moon />
            Story
          </Link>
        </nav>
        <Link
          href="/"
          className="absolute left-1/2 hidden -translate-x-1/2 text-[19px] font-medium tracking-[-0.01em] sm:block"
        >
          Naman Bansal
        </Link>
        <Link href="/book-a-call" className="gloss h-9 px-3.5 text-[14px]">
          Let&apos;s chat
        </Link>
      </div>
    </header>
  );
}
