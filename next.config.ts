import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Panchatatva has several pages. Each one is a file, so its short address needs pointing at it.
  async rewrites() {
    return [
      { source: "/sites/panchatatva", destination: "/sites/panchatatva/index.html" },
      { source: "/sites/panchatatva/:path*", destination: "/sites/panchatatva/:path*.html" },
    ];
  },
  turbopack: {
    // Pin the workspace root so a stray lockfile in the home directory
    // doesn't get picked up as the project root.
    root: path.join(__dirname),
  },
};

export default nextConfig;
