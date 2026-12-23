import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Jangan bundle Prisma — biar client + query engine dipakai apa adanya.
  serverExternalPackages: ["@prisma/client", "prisma"],
  // Old Indonesian addresses keep working.
  redirects: async () => [
    { source: "/progres", destination: "/progress", permanent: false },
    { source: "/gerakan", destination: "/exercises", permanent: false },
    { source: "/lainnya", destination: "/more", permanent: false },
    { source: "/nutrisi", destination: "/nutrition", permanent: false },
    { source: "/kredit", destination: "/credits", permanent: false },
    { source: "/tampilan", destination: "/appearance", permanent: false },
  ],
};

export default nextConfig;
