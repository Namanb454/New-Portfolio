import Link from "next/link";
import { FaGithub, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { PROJECTS } from "@/lib/projects";
import BlurLines from "./day/BlurLines";
import CopyEmail from "./day/CopyEmail";
import MarigoldField from "./day/MarigoldField";
import NightGround from "./day/NightGround";

const SHOTS = PROJECTS.filter((p) => p.img).map((p) => p.img as string);

const SOCIALS = [
  { href: "https://x.com/namanbansaldev", label: "X", Icon: FaXTwitter },
  { href: "https://www.instagram.com/namanbansaldev/", label: "Instagram", Icon: FaInstagram },
  { href: "https://www.linkedin.com/in/naman-bansal-9585nb/", label: "LinkedIn", Icon: FaLinkedinIn },
  { href: "https://github.com/Namanb454", label: "GitHub", Icon: FaGithub },
];

const PAGES = [
  { href: "/", label: "Works" },
  { href: "/about", label: "Story" },
  { href: "/projects", label: "All projects" },
  { href: "/gallery", label: "Gallery" },
  { href: "/book-a-call", label: "Book a call" },
];

export default function Footer({ night }: { night: boolean }) {
  return (
    <footer>
      <section aria-labelledby="curious-h" className="cell plain overflow-hidden">
        <div className="lined border-b border-[var(--line)] px-5 py-20 text-center md:py-24">
          <BlurLines
            id="curious-h"
            lines={["Pushing my limits", "through curiosity"]}
            className="font-serif text-[clamp(36px,5.2vw,64px)] leading-[1.05] tracking-[-0.01em]"
          />
        </div>
        <div className="pb-14 pt-6" aria-hidden="true">
          <div className="drift flex w-max gap-6 px-6 py-5">
            {[...SHOTS, ...SHOTS].map((src, i) => (
              <div
                key={i}
                className="card w-[260px] shrink-0 md:w-[340px]"
                style={{ transform: `rotate(${i % 2 ? 2.5 : -2.5}deg)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="block aspect-[16/10] w-full rounded-[15px] object-cover object-top" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cell plain grid md:grid-cols-2">
        <div className="border-b border-[var(--line)] p-6 md:border-b-0 md:border-r md:p-8">
          <p className="m-0 text-[15px] text-[var(--subtle)]">Currently open to collaborations</p>
          <CopyEmail />
        </div>
        <div className="p-6 md:p-8">
          <p className="m-0 text-[15px] text-[var(--subtle)]">Connect on socials</p>
          <ul className="m-0 mt-5 flex list-none gap-2 p-0">
            {SOCIALS.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-[10px] border border-[var(--line)] bg-[var(--tile)] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
                >
                  <Icon size={16} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cell">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 px-6 py-5 text-[14px] text-[var(--muted)] md:px-8">
          {PAGES.map((p) => (
            <Link key={p.href} href={p.href} className="ul hover:text-[var(--fg)]">
              {p.label}
            </Link>
          ))}
        </nav>
      </section>

      <div className="relative h-[220px] overflow-hidden md:h-[260px]">
        {night ? <NightGround /> : <MarigoldField />}
        <p className="absolute bottom-3 right-4 m-0 rounded-md bg-[var(--bg)]/70 px-2 py-1 text-[12px] text-[var(--subtle)] backdrop-blur-sm">
          © {new Date().getFullYear()} Naman Bansal
        </p>
      </div>
    </footer>
  );
}
