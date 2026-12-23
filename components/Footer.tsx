import Link from "next/link";
import { FaGithub, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import CopyEmail from "./day/CopyEmail";

const SOCIALS = [
  { href: "https://www.instagram.com/namanbansaldev/", label: "Instagram", Icon: FaInstagram },
  { href: "https://x.com/namanbansaldev", label: "X", Icon: FaXTwitter },
  { href: "https://www.linkedin.com/in/naman-bansal-9585nb/", label: "LinkedIn", Icon: FaLinkedinIn },
  { href: "https://github.com/Namanb454", label: "GitHub", Icon: FaGithub },
];
const PAGES = [
  { href: "/projects", label: "All projects" },
  { href: "/websites", label: "Websites and prompts" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/book-a-call", label: "Book a call" },
];

export default function Footer() {
  return (
    <footer className="site-foot">
      <div className="mx-auto grid max-w-[1720px] gap-12 px-5 py-14 sm:px-10 md:grid-cols-[1.4fr_1fr_auto] md:py-20 lg:px-14">
        <div>
          <p className="m-0 text-[17px]">Open to new projects. Write to me:</p>
          <CopyEmail />
        </div>
        <nav aria-label="Footer" className="flex flex-col items-start">
          {PAGES.map((p) => (
            <Link key={p.href} href={p.href} className="link inline-flex min-h-10 items-center text-[17px]">{p.label}</Link>
          ))}
        </nav>
        <ul className="m-0 flex list-none gap-2 p-0 md:flex-col">
          {SOCIALS.map(({ href, label, Icon }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid h-11 w-11 place-items-center rounded-[3px] border border-white/25 transition-colors hover:border-white hover:bg-white hover:text-[#161719]">
                <Icon size={17} />
              </a>
            </li>
          ))}
        </ul>
        <p className="m-0 text-[14px] text-white/60 md:col-span-3">© {new Date().getFullYear()} Naman Bansal</p>
      </div>
    </footer>
  );
}
