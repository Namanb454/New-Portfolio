import Link from "next/link";
import BlurLines from "./BlurLines";

export default function WorksHero() {
  return (
    <>
      <section aria-labelledby="hero-h" className="cell relative overflow-hidden">
        <div className="sun-glow" aria-hidden="true" />
        <div className="dust" aria-hidden="true" />
        <div className="relative px-5 pb-10 pt-[26vh] md:px-8 md:pb-12 md:pt-[32vh]">
          <BlurLines
            as="h1"
            id="hero-h"
            onMount
            lines={["Hey! I'm Naman, an engineer who", "turns ideas into AI products", "people actually trust and use"]}
            className="max-w-[1050px] font-serif text-[clamp(36px,5.6vw,70px)] leading-[1.06] tracking-[-0.015em]"
          />
          <Link href="/book-a-call" className="gloss mt-9 h-12 px-5 text-[16px]">
            Start a project with me
            <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true" className="opacity-70">
              <path d="M0 0l10 6-10 6z" />
            </svg>
          </Link>
        </div>
      </section>
      <section className="cell px-5 py-6 md:px-8">
        <p className="m-0 max-w-[760px] text-[17px] leading-[1.6] text-[var(--muted)]">
          2+ years shipping production software: real-time voice AI, multi-agent systems and full-stack products, from
          database schema to deploy.
        </p>
      </section>
    </>
  );
}
