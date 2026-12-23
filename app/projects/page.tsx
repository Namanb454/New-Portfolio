"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProjectCover from "@/components/ProjectCover";
import ProjectTeardown from "@/components/teardown/ProjectTeardown";
import { scrollToTarget } from "@/components/SmoothScroll";
import PeekOverlay from "@/components/teardown/PeekOverlay";
import LiveSite from "@/components/LiveSite";
import PromptBlock from "@/components/PromptBlock";
import { PROMPTS } from "@/lib/prompts";
import { TEARDOWNS } from "@/lib/teardowns";
import { PROJECTS as RAW, STACK, type Group } from "@/lib/projects";

const FILTERS: { id: "all" | Group; label: string }[] = [
  { id: "all", label: "All" },
  { id: "code", label: "Code" },
  { id: "design", label: "Design" },
  { id: "ai", label: "AI" },
];

function primary(href: string) {
  if (href.includes("github.com")) return "Source code";
  return "Visit site";
}

export default function ProjectsPage() {
  // useSearchParams needs a Suspense boundary on a statically rendered page
  return (
    <Suspense fallback={null}>
      <Projects />
    </Suspense>
  );
}

function Projects() {
  // deep links from the Works grid: /projects?p=<id>
  const linked = useSearchParams().get("p");
  const [filter, setFilter] = useState<"all" | Group>("all");
  const [sel, setSel] = useState<string | null>(linked && RAW.some((p) => p.id === linked) ? linked : null);


  const count = (g: "all" | Group) =>
    RAW.filter((p) => g === "all" || p.groups.includes(g as Group)).length;
  const visible = RAW.filter(
    (p) => filter === "all" || p.groups.includes(filter as Group)
  );

  const selected = sel ? RAW.find((p) => p.id === sel) ?? null : null;

  if (selected) {
    const idx = RAW.findIndex((p) => p.id === selected.id);
    const more = [RAW[(idx + 1) % RAW.length], RAW[(idx + 2) % RAW.length]];
    const open = (id: string) => {
      setSel(id);
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {}
    };
    return (
      <div className="mx-auto w-full max-w-[1100px] px-5 md:px-8">
        <article className="pt-[72px]">
          <button
            type="button"
            onClick={() => {
              setSel(null);
              try {
                window.scrollTo({ top: 0, behavior: "smooth" });
              } catch {}
            }}
            className="vback bi d1 inline-flex min-h-11 items-center gap-2 border-0 bg-transparent text-sm text-[var(--muted)]"
          >
            <svg
              className="ar"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
            All projects
          </button>
          <h1 className="bi d2 mt-6 font-serif text-[clamp(48px,7vw,96px)] font-normal leading-[0.95] tracking-[-0.015em]">
            {selected.name}
          </h1>
          <div className="bi d3 mt-3.5 flex flex-wrap items-center text-[15px] font-medium">
            {selected.href && (
              <a
                href={selected.href}
                target="_blank"
                rel="noreferrer"
                className="va inline-flex items-center gap-1.5 pr-3.5"
              >
                <span className="ul">{primary(selected.href)}</span>
                <svg
                  className="ar"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            )}
            {selected.href && (
              <span aria-hidden className="h-3.5 w-px bg-[var(--line)]" />
            )}
            {PROMPTS[selected.id] && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("prompt");
                    if (el) scrollToTarget(el.getBoundingClientRect().top + window.scrollY - 64);
                  }}
                  className="va inline-flex min-h-11 items-center border-0 bg-transparent px-3.5 font-medium"
                >
                  <span className="ul">Get the prompt</span>
                </button>
                <span aria-hidden className="hidden h-3.5 w-px bg-[var(--line)] sm:block" />
              </>
            )}
            <Link
              href="/book-a-call"
              className={`va inline-flex items-center gap-1.5 text-[var(--muted)] ${PROMPTS[selected.id] ? "sm:pl-3.5" : "pl-3.5"}`}
            >
              <span className="ul">Build something similar</span>
              <svg
                className="ar"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </Link>
          </div>
        </article>

        {selected.site ? (
          <LiveSite key={`site-${selected.id}`} name={selected.name} src={selected.site.src} scene={selected.site.scene} />
        ) : (
          <div className="bi d4 mt-10">
            <div
              className="relative overflow-hidden rounded-[20px] border border-[var(--line)]"
              style={{ aspectRatio: "16 / 9", background: selected.bg }}
            >
              <ProjectCover p={selected} />
            </div>
          </div>
        )}

        <section className="pt-12">
          <dl className="rv m-0 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-6 border-b border-[var(--line)] pb-8">
            {[
              ["Type", selected.type],
              ["Role", selected.role],
              ["Year", selected.year ?? "2025"],
              ["Status", selected.status],
              ...(selected.org ? [["Built at", selected.org]] : []),
            ].map(([k, val]) => (
              <div key={k}>
                <dt className="text-[13px] text-[var(--subtle)]">{k}</dt>
                <dd className="m-0 mt-1.5 text-[15px] font-medium">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="rv mt-8 max-w-[680px] text-base leading-[1.75] text-[var(--muted)]">
            {selected.overview}
          </p>
        </section>

        {PROMPTS[selected.id] && (
          <PromptBlock key={`prompt-${selected.id}`} name={selected.name} text={PROMPTS[selected.id]} />
        )}

        {TEARDOWNS[selected.id] && (
          // keyed so switching projects starts the new teardown from zero
          <ProjectTeardown key={selected.id} id={selected.id} spec={TEARDOWNS[selected.id]} />
        )}

        {selected.stack.length > 0 && (
          <section aria-label="Project stack" className="pt-24">
            <h2 className="rv mb-6 font-serif text-[clamp(34px,4vw,48px)] font-normal leading-none tracking-[-0.01em]">
              Project stack
            </h2>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-3.5 p-0">
              {selected.stack.map((s) => {
                const m = STACK[s] ?? [s.slice(0, 2), "00"];
                return (
                  <li
                    key={s}
                    title={s}
                    className="tile rv flex flex-col justify-between rounded-[18px] bg-[var(--tile)] p-2.5 px-3"
                    style={{ aspectRatio: "1" }}
                  >
                    <span className="font-mono text-[10px] text-[var(--subtle)]">
                      {m[1]}
                    </span>
                    <span className="text-center text-[28px] font-medium leading-none tracking-[-0.03em]">
                      {m[0]}
                    </span>
                    <span className="text-center text-[11px] text-[var(--muted)]">
                      {s}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="more-h" className="pt-28">
          <h2 id="more-h" className="rv mb-6 font-serif text-[clamp(34px,4vw,48px)] font-normal leading-none tracking-[-0.01em]">
            More projects
          </h2>
          <div className="plain grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-5 rounded-[20px] p-3">
            {more.map((m) => {
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => open(m.id)}
                  className="wcard group rv block w-full border-0 bg-transparent p-0 text-left"
                >
                  <div
                    className="frame relative overflow-hidden rounded-[18px] border border-[var(--line)]"
                    style={{ aspectRatio: "7 / 3", background: m.bg }}
                  >
                    <ProjectCover p={m} />
                    <PeekOverlay id={m.id} />
                  </div>
                  <div className="pt-4">
                    <div className="text-base font-medium">{m.name}</div>
                    <div className="mt-1.5 text-[15px] text-[var(--muted)]">
                      {m.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 md:px-8">
      <section className="pt-28">
        <h1 className="bi d2 m-0 font-serif text-[clamp(48px,7vw,96px)] font-normal leading-[0.95] tracking-[-0.015em]">
          Projects &amp; experiments
        </h1>
        <p className="bi d3 mt-3 max-w-[620px] text-[17px] leading-[1.6] text-[var(--muted)]">
          Products, open-source code and design work I&apos;ve built over the
          years.
        </p>
        <div
          role="group"
          aria-label="Filter projects"
          className="bi d4 mt-10 flex flex-wrap gap-2"
        >
          {FILTERS.map((f) => {
            const on = f.id === filter;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={on}
                className="chip inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm"
                style={{
                  borderColor: on ? "var(--fg)" : "var(--line)",
                  background: on ? "var(--tile)" : "transparent",
                  color: "var(--fg)",
                }}
              >
                {f.label}
                <span className="text-xs opacity-55">{count(f.id)}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Project list" className="pt-10">
        <div className="plain grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-x-5 gap-y-8 rounded-[20px] p-3">
          {visible.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSel(p.id);
                try {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } catch {}
              }}
              aria-label={`Open ${p.name} project`}
              className="wcard group rv block w-full border-0 bg-transparent p-0 text-left"
            >
              <div
                className="frame relative overflow-hidden rounded-[18px] border border-[var(--line)]"
                style={{ aspectRatio: "7 / 5", background: p.bg }}
              >
                <ProjectCover p={p} />
                <PeekOverlay id={p.id} />
              </div>
              <div className="pt-[18px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <span className="text-base font-medium">{p.name}</span>
                    {p.org && (
                      <span className="rounded-full bg-[var(--tile)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted)]">
                        @ {p.org}
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--subtle)]">
                    {p.kind}
                  </span>
                </div>
                <div className="mt-1.5 text-[15px] text-[var(--muted)]">
                  {p.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
