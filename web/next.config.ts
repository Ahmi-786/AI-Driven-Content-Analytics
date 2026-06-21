import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },        // video thumbnails
      { protocol: "https", hostname: "yt3.ggpht.com" },      // channel avatars
      { protocol: "https", hostname: "yt3.googleusercontent.com" },
      { protocol: "https", hostname: "*.supabase.co" },      // thumbnail test uploads
    ],
  },
};

export default nextConfig;
