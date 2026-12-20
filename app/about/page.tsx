import Image from "next/image";
import Link from "next/link";
import BlurLines from "@/components/day/BlurLines";
import { EDUCATION, EXPERIENCE, SKILL_GROUPS } from "@/lib/profile";

const LOGO_TONES = ["#f2a900", "#8b9bff", "#4fd1a1", "#ff8a65"];

function Polaroids() {
  return (
    <div className="group relative h-[360px] w-[280px]">
      <div className="absolute inset-0 rotate-[-9deg] rounded-[6px] bg-[#e9e6dd] shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-10 group-hover:rotate-[-14deg]" />
      <div className="absolute inset-0 rotate-[5deg] rounded-[6px] bg-[#f3f1ea] shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-10 group-hover:rotate-[10deg]" />
      <figure className="absolute inset-0 m-0 rotate-[-2deg] rounded-[6px] bg-white p-3 pb-14 shadow-[0_24px_48px_-18px_rgba(0,0,0,0.9)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-0">
        <div className="relative h-full w-full overflow-hidden bg-[#ddd]">
          <Image
            src="/images/profile.png"
            alt="Portrait of Naman Bansal"
            fill
            sizes="280px"
            className="object-cover"
            style={{ objectPosition: "50% 18%" }}
          />
        </div>
        <figcaption className="absolute inset-x-0 bottom-3 text-center font-hand text-[26px] leading-none text-[#1c1c1c]">
          the engineer, off duty ♡
        </figcaption>
      </figure>
    </div>
  );
}

export default function Story() {
  return (
    <>
      <section aria-labelledby="story-h" className="cell relative overflow-hidden">
        <div className="moon-glow" aria-hidden="true" />
        <div className="relative px-5 pb-10 pt-[26vh] md:px-8 md:pb-12 md:pt-[32vh]">
          <BlurLines
            as="h1"
            id="story-h"
            onMount
            lines={["I build software that listens,", "thinks and ships, the kind", "people trust with real work"]}
            className="max-w-[1050px] font-serif text-[clamp(38px,6.3vw,80px)] leading-[1.06] tracking-[-0.015em]"
          />
          <Link href="/book-a-call" className="gloss mt-9 h-12 px-5 text-[16px]">
            Start a project with me
            <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true" className="opacity-70">
              <path d="M0 0l10 6-10 6z" />
            </svg>
          </Link>
        </div>
      </section>

      <section aria-labelledby="got-here-h" className="cell plain grid md:grid-cols-2">
        <div className="border-b border-[var(--line)] p-6 md:border-b-0 md:border-r md:p-8">
          <h2 id="got-here-h" className="lined -mx-6 -mt-6 border-b border-[var(--line)] px-6 py-5 font-serif md:-mx-8 md:-mt-8 md:px-8 text-[19px] font-normal italic text-[var(--fg)]">
            How I got here
          </h2>
          <div className="mt-5 flex flex-col gap-4 text-[16px] leading-[1.7] text-[var(--muted)]">
            <p className="m-0">
              I&apos;m Naman, a full-stack engineer based in Delhi NCR. I studied Information Technology at GGSIPU, picked up
              a couple of hackathon wins along the way (1st at Innovation Invasion, runner-up at NASA Space Apps), and found
              that what I love most is taking an idea all the way to something people use.
            </p>
            <p className="m-0">
              Over the last 2+ years I&apos;ve shipped e-commerce at Mono, cloud-cost observability at XEqualTo and
              multi-agent proptech at Star Estate. Today I&apos;m an AI Full Stack Engineer at GrowthYari, building real-time
              voice AI for hiring assessments.
            </p>
            <p className="m-0">
              Off the keyboard, you&apos;ll find me on long bike rides, playing cricket, or on a badminton court.
            </p>
          </div>
        </div>
        <div className="flex min-h-[460px] items-center justify-center p-10">
          <Polaroids />
        </div>
      </section>

      <section aria-labelledby="roles-h" className="cell plain grid md:grid-cols-2">
        <div className="border-b border-[var(--line)] p-3 md:border-b-0 md:border-r md:p-4">
          <h2 id="roles-h" className="sr-only">
            Experience
          </h2>
          <ul className="m-0 list-none p-0">
            {EXPERIENCE.map((r, i) => (
              <li key={r.company} className="border-b border-[var(--line)] last:border-b-0">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-4 rounded-xl px-3 py-4 transition-colors hover:bg-[var(--tile)] [&::-webkit-details-marker]:hidden">
                    <span
                      aria-hidden="true"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[15px] font-semibold text-[#0b0d14]"
                      style={{ background: LOGO_TONES[i % LOGO_TONES.length] }}
                    >
                      {r.company.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15.5px] text-[var(--fg)]">{r.role.replace(" · Contract", "")}</span>
                      <span className="block text-[14px] text-[var(--subtle)]">at {r.company}</span>
                    </span>
                    <span className="hidden shrink-0 text-[14px] text-[var(--subtle)] sm:block">{r.dates}</span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                      className="shrink-0 text-[var(--subtle)] transition-transform duration-300 group-open:rotate-45"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </summary>
                  <div className="px-3 pb-5 pl-[76px]">
                    <p className="m-0 text-[14px] text-[var(--subtle)] sm:hidden">{r.dates}</p>
                    <ul className="m-0 mt-1 flex list-none flex-col gap-2 p-0 text-[14px] leading-[1.6] text-[var(--muted)]">
                      {r.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                </details>
              </li>
            ))}
            <li className="flex items-center gap-4 px-3 py-4">
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--line)] text-[13px] text-[var(--muted)]">
                IT
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] text-[var(--fg)]">{EDUCATION.degree}</span>
                <span className="block text-[14px] text-[var(--subtle)]">at {EDUCATION.school}</span>
              </span>
              <span className="shrink-0 text-[14px] text-[var(--subtle)]">{EDUCATION.dates}</span>
            </li>
          </ul>
        </div>
        <div className="p-6 md:p-8">
          <h2 className="lined -mx-6 -mt-6 border-b border-[var(--line)] px-6 py-5 font-serif md:-mx-8 md:-mt-8 md:px-8 text-[19px] font-normal italic text-[var(--fg)]">Where I stand</h2>
          <div className="mt-5 flex flex-col gap-4 text-[16px] leading-[1.7] text-[var(--muted)]">
            <p className="m-0">
              I own products end to end, from database schema and APIs to frontend and deployment, mostly in the TypeScript
              ecosystem: Next.js, React, NestJS and PostgreSQL.
            </p>
            <p className="m-0">
              I&apos;m an early adopter of AI-first development. I build custom tooling and evals so I can ship faster without
              lowering the bar, and I&apos;m happiest on problems where voice, agents and real users meet.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="tools-h" className="cell plain">
        <h2 id="tools-h" className="lined m-0 border-b border-[var(--line)] px-6 py-5 font-serif text-[19px] font-normal italic text-[var(--fg)] md:px-8">
          Tools I reach for
        </h2>
        <dl className="m-0">
          {SKILL_GROUPS.map((g, i) => (
            <div
              key={g.group}
              className={`grid gap-3 px-6 py-5 md:grid-cols-[180px_1fr] md:px-8 ${i < SKILL_GROUPS.length - 1 ? "border-b border-[var(--line)]" : ""}`}
            >
              <dt className="pt-1.5 text-[14px] text-[var(--subtle)]">{g.group}</dt>
              <dd className="m-0">
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {g.items.map((s) => (
                    <li key={s} className="rounded-[9px] border border-[var(--line)] bg-[var(--tile)] px-3 py-1.5 text-[14px] text-[var(--muted)]">
                      {s}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
