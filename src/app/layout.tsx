import type { Metadata } from "next";
import { fontClassName } from "@/lib/fonts";
import { siteConfig } from "@/config/landingpanel/site.config";
import "./globals.css";

export const metadata: Metadata = siteConfig;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontClassName} h-full`}>
      <body className="min-h-full flex flex-col text-[#0f1a14] selection:bg-[#a3e635]/40 selection:text-[#0b1f14]">
        {children}
      </body>
    </html>
  );
}
