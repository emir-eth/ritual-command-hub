import type { Metadata } from "next";
import Script from "next/script";
import { Cinzel, DM_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { AmbientBackground } from "@/components/AmbientBackground";
import { AppShell } from "@/components/shell/AppShell";
import { getRitualPublicEnvForScript } from "@/lib/contracts";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  weight: ["400", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Ritual Command Hub",
  description:
    "Something I built for Ritual testnet (1979): GM/GN, Wen/gRitual, guestbook, deploys, AI logs, live activity, and a tiny contract inspector.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ritualPublicEnv = getRitualPublicEnvForScript();
  return (
    <html lang="en" className={`${cinzel.variable} ${dmSans.variable}`}>
      <body className="font-sans antialiased">
        <Script
          id="ritual-public-env"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.__RITUAL_PUBLIC_ENV__=${JSON.stringify(ritualPublicEnv)};`,
          }}
        />
        <AmbientBackground />
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
