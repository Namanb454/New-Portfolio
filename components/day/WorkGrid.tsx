"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ProjectCover from "@/components/ProjectCover";
import PeekOverlay from "@/components/teardown/PeekOverlay";
import { PROJECTS, type Project } from "@/lib/projects";

const ORDER = ["space", "daylong", "foolscap", "tarn", "runout", "leadline", "fourthwheel", "panchatatva", "growthyari", "roomi", "mapledrive", "lpbuilder", "dashboard", "tipriyo", "webpforge", "munimji", "docugen", "reamor"];
const ITEMS = ORDER.map((id) => PROJECTS.find((p) => p.id === id)).filter((p): p is Project => !!p);
const ease = [0.16, 1, 0.3, 1] as const;

function tagsFor(p: Project) {
  const parts = p.type.split("·").map((t) => t.trim());
  return p.org ? [...parts, `@ ${p.org}`] : parts;
}

function WorkCard({ p, i }: { p: Project; i: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.9, ease, delay: (i % 2) * 0.08 }}
      className="mb-4 break-inside-avoid"
    >
      <Link href={`/projects?p=${p.id}`} aria-label={`${p.name}: ${p.desc}`} className="card group block">
        <div className="relative overflow-hidden rounded-[3px] bg-[#f2f1ec]">
          {p.img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.img}
              alt=""
              loading="lazy"
              className="block w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
            />
          ) : (
            <div className="relative aspect-[4/3]" style={{ background: p.bg }}>
              {/* the tags already carry the type, so the cover shows only the name */}
              <ProjectCover p={{ ...p, type: "" }} />
            </div>
          )}
          <PeekOverlay id={p.id} />
          <div className={`absolute inset-x-3 flex flex-wrap gap-1.5 ${p.img ? "bottom-3" : "top-3"}`}>
            <span className="tag tag-light">{p.name}</span>
            {tagsFor(p).map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function WorkGrid() {
  return (
    <section aria-labelledby="works-h" className="cell plain px-3 pt-4 md:px-4">
      <h2 id="works-h" className="sr-only">
        Selected work
      </h2>
      <div className="columns-1 gap-4 md:columns-2">
        {ITEMS.map((p, i) => (
          <WorkCard key={p.id} p={p} i={i} />
        ))}
        <div className="mb-4 break-inside-avoid">
          <div className="grid aspect-[4/3] place-items-center rounded-[3px] border border-[var(--line)] bg-[var(--tile)] p-8 text-center">
            <p className="m-0 font-serif text-[30px] leading-[1.15] text-[var(--subtle)]">
              More projects
              <br />
              coming soon
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
