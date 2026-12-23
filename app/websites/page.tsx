import type { Metadata } from "next";
import Link from "next/link";
import CopyPrompt from "@/components/CopyPrompt";
import { PROJECTS } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Websites and their prompts, by Naman Bansal",
  description: "Real-time 3D landing pages, one for each industry, with the full prompt behind every one.",
};

const SITES = PROJECTS.filter((p) => p.site);

export default function Websites() {
  return (
    <>
      <header className="grid gap-6 pb-14 pt-36 md:grid-cols-[1.5fr_1fr] md:items-end md:pt-44">
        <h1 className="display bi d1 m-0 text-[clamp(44px,7.4vw,118px)]">Websites, with the prompts</h1>
        <p className="bi d2 m-0 max-w-[440px] text-[18px] leading-[1.5] text-[var(--muted)]">
          One landing page for each industry, all drawn live in 3D. Copy the prompt, paste it into Claude Code in an empty
          folder, and you&apos;ll get a website very close to it.
        </p>
      </header>
      <ul className="m-0 grid list-none gap-x-6 gap-y-16 p-0 pb-28 md:grid-cols-12 md:gap-y-24">
        {SITES.map((p, i) => (
          <li key={p.id} className={["md:col-span-12", "md:col-span-7", "md:col-span-5 md:mt-28"][i % 3]}>
            <Link href={`/projects?p=${p.id}`} aria-label={`Play the ${p.name} website`} className="shot block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.img} alt={`${p.name} website`} loading={i ? "lazy" : "eager"} className={`block w-full object-cover ${i % 3 ? "aspect-[4/3] object-top" : "aspect-[16/11] object-[50%_72%] md:aspect-[2/1]"}`} />
            </Link>
            <div className="mt-5 flex flex-wrap items-start justify-between gap-x-10 gap-y-5">
              <div className="max-w-[460px]">
                <h2 className="display m-0 text-[clamp(28px,3vw,44px)]">{p.name}</h2>
                <p className="m-0 mt-2 text-[17px] leading-[1.5] text-[var(--muted)]">{p.desc}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <CopyPrompt id={p.id} className="btn" />
                <Link href={`/projects?p=${p.id}`} className="btn btn-line">Play the website</Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
