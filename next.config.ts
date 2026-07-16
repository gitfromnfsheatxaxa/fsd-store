import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A stray lockfile in a parent directory makes Next infer the workspace root as
  // `…/Desktop/asadbek` rather than this project. That is not just a warning: the inferred root
  // drives output file tracing, so a deploy would trace from the wrong directory. Pinning it is
  // the fix Next itself recommends.
  turbopack: { root: path.resolve(__dirname) },

  images: {
    // Next 16 deprecates `images.domains` in favour of `remotePatterns`.
    // Both dummyjson hosts are needed: `dummyjson.com` serves generated user avatars,
    // `cdn.dummyjson.com` serves product imagery.
    remotePatterns: [
      new URL("https://dummyjson.com/**"),
      new URL("https://cdn.dummyjson.com/**"),
    ],
  },
};

export default nextConfig;
