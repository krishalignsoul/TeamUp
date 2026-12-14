import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TeamUp — Find Your Game. Book the Turf. Play Tonight.",
  description:
    "Book turfs, jump into random matches, or enter tournaments — solo or with your whole squad on TeamUp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col text-[#0f1a14] selection:bg-[#a3e635]/40 selection:text-[#0b1f14]">
        {children}
      </body>
    </html>
  );
}
