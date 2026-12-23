import type { Metadata } from "next";
import Link from "next/link";
import { EDUCATION, EXPERIENCE, SKILL_GROUPS } from "@/lib/profile";

export const metadata: Metadata = {
  title: "About Naman Bansal",
  description: "Full-stack and AI engineer in Delhi NCR, building real-time voice AI and multi-agent products.",
};

export default function About() {
  return (
    <div className="pb-28 pt-28 md:pt-36">
      <section aria-labelledby="about-h" className="grid gap-10 md:grid-cols-[5fr_7fr] md:gap-16 lg:gap-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hall/profile.jpg" alt="Portrait of Naman Bansal" className="block aspect-[4/5] w-full object-cover object-[50%_20%] md:sticky md:top-10 md:h-[calc(100svh-80px)] md:aspect-auto" />
        <div>
          <h1 id="about-h" className="display m-0 text-[clamp(40px,5.2vw,88px)]">
            I build software that listens, thinks and ships
          </h1>
          <div className="mt-10 flex max-w-[620px] flex-col gap-5 text-[18px] leading-[1.6]">
            <p className="m-0">
              I&apos;m Naman, a full-stack engineer based in Delhi NCR. I studied Information Technology at GGSIPU, won 1st
              place at Innovation Invasion and was runner-up at NASA Space Apps. What I love most is taking an idea all the
              way to something people use.
            </p>
            <p className="m-0">
              Over the last 2+ years I&apos;ve shipped e-commerce at Mono, cloud-cost tools at XEqualTo and multi-agent
              property search at Star Estate. Today I&apos;m at GrowthYari, building real-time voice AI for hiring.
            </p>
            <p className="m-0">
              I own products end to end, from the database to the screen to the deploy, mostly in TypeScript with Next.js,
              React, NestJS and PostgreSQL. I build my own AI tools and tests, so I can move fast and keep the quality up.
            </p>
            <p className="m-0">Off the keyboard: long bike rides, cricket and badminton.</p>
          </div>
          <Link href="/book-a-call" className="btn mt-9">Start a project with me</Link>

          <h2 className="display m-0 mt-24 text-[clamp(28px,3vw,44px)]">Where I&apos;ve worked</h2>
          <div className="mt-6 border-t border-[var(--line-strong)]">
            {EXPERIENCE.map((r, i) => (
              <details key={r.company} open={i === 0} className="group border-b border-[var(--line)]">
                <summary className="flex min-h-[76px] cursor-pointer list-none items-center gap-5 py-4 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[20px] font-semibold tracking-[-0.015em]">{r.company}</span>
                    <span className="block text-[15px] text-[var(--muted)]">{r.role.replace(" · ", ", ")}</span>
                    <span className="block text-[15px] text-[var(--subtle)] sm:hidden">{r.dates}</span>
                  </span>
                  <span className="hidden shrink-0 text-[15px] text-[var(--subtle)] sm:block">{r.dates}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="shrink-0 transition-transform duration-300 group-open:rotate-45">
                    <path d="M12 4v16M4 12h16" />
                  </svg>
                </summary>
                <ul className="m-0 flex max-w-[640px] list-none flex-col gap-3 p-0 pb-7 text-[16px] leading-[1.6] text-[var(--muted)]">
                  {r.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </details>
            ))}
            <div className="flex min-h-[76px] items-center gap-5 border-b border-[var(--line)] py-4">
              <span className="min-w-0 flex-1">
                <span className="block text-[20px] font-semibold tracking-[-0.015em]">{EDUCATION.school}</span>
                <span className="block text-[15px] text-[var(--muted)]">{EDUCATION.degree}</span>
              </span>
              <span className="shrink-0 text-[15px] text-[var(--subtle)]">{EDUCATION.dates}</span>
            </div>
          </div>

          <h2 className="display m-0 mt-24 text-[clamp(28px,3vw,44px)]">Tools I reach for</h2>
          <dl className="m-0 mt-6 border-t border-[var(--line-strong)]">
            {SKILL_GROUPS.map((g) => (
              <div key={g.group} className="grid gap-1 border-b border-[var(--line)] py-5 sm:grid-cols-[170px_1fr] sm:gap-6">
                <dt className="text-[16px] font-semibold">{g.group}</dt>
                <dd className="m-0 text-[16px] leading-[1.6] text-[var(--muted)]">{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
