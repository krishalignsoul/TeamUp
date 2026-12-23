import type { Metadata } from "next";
import { fontClassName, fontCssVars } from "@/lib/fonts";
import { siteConfig } from "@/config/landingpanel/site.config";
import "./globals.css";

export const metadata: Metadata = siteConfig;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${fontClassName} h-full`} style={fontCssVars}>
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
