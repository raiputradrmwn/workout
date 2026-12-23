import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Anton, Barlow, Barlow_Condensed, Oswald, Space_Grotesk } from "next/font/google";
import { readPrefs } from "@/lib/prefs";
import { BottomNav, SideNav, TopBar } from "@/components/main-nav";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600"],
});

const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], weight: ["600", "700"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["700"] });

export const metadata: Metadata = {
  title: { default: "Logbook", template: "%s, Logbook" },
  description: "Workout program, set log and rest timer",
  appleWebApp: { capable: true, title: "Logbook", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f3f2" },
    { media: "(prefers-color-scheme: dark)", color: "#101010" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const p = readPrefs(await cookies());
  return (
    <html
      lang="en"
      data-style={p.style}
      data-accent={p.accent}
      data-mode={p.mode}
      data-font={p.font}
      data-size={p.size}
      data-motion={p.motion}
      className={`${barlow.variable} ${barlowCondensed.variable} ${anton.variable} ${oswald.variable} ${grotesk.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground lg:flex-row">
        <SideNav />
        <TopBar />
        <main className="w-full min-w-0 flex-1 px-4 pt-2 pb-32 sm:px-6 lg:px-8 lg:pt-8 lg:pb-16 xl:px-10">
          {children}
        </main>
        <BottomNav />
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
