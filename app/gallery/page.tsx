import type { Metadata } from "next";
import Gallery from "@/components/gallery/Gallery";
import { SCREENS, WORKS } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Gallery, by Naman Bansal",
  description: `${SCREENS.length} screens from ${WORKS.length} projects: real-time 3D websites, voice AI dashboards, builders and client websites.`,
};

export default function GalleryPage() {
  return (
    <>
      <noscript>
        <style>{`[data-gallery="wall"] .g-wall,.g-bar{display:none}[data-gallery="wall"] .g-list,.site-foot{display:block!important}`}</style>
      </noscript>
      <Gallery />
    </>
  );
}
