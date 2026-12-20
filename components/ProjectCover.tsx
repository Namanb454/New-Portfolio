import ProjectArt from "@/components/ProjectArt";
import type { Project } from "@/lib/projects";

/* Real screenshot when the project has one, generated cover art otherwise. */
export default function ProjectCover({ p }: { p: Project }) {
  if (p.img) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={p.img}
        alt={p.name}
        className="art absolute inset-0 h-full w-full object-cover object-top"
        loading="lazy"
      />
    );
  }
  return (
    <ProjectArt
      variant={p.v}
      name={p.name}
      type={p.type}
      fgc={p.fgc}
      gridc={p.gridc}
    />
  );
}
