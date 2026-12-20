"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Starfield from "./Starfield";

/* Works (and every other page) is day; Story is night. Decided from the route,
   so it renders correctly on the server with no flash. */
export default function RouteShell({ children }: { children: React.ReactNode }) {
  const night = usePathname().startsWith("/about");

  return (
    <div className={`${night ? "night" : ""} blueprint relative min-h-screen`}>
      {night && (
        <>
          <Starfield />
          <div className="grid-lines" aria-hidden="true" />
        </>
      )}
      <div className="relative z-10 mx-auto w-full max-w-[1180px] border-x border-[var(--line)]">
        <Navbar night={night} />
        <main>{children}</main>
        <Footer night={night} />
      </div>
    </div>
  );
}
