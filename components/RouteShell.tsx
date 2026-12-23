"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function RouteShell({ children }: { children: React.ReactNode }) {
  const home = usePathname() === "/";
  return (
    <>
      <Navbar home={home} />
      <main className={home ? "" : "mx-auto w-full max-w-[1720px] px-5 sm:px-10 lg:px-14"}>{children}</main>
      <Footer />
    </>
  );
}
