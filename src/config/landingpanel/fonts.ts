import { Inter } from "next/font/google";

export const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export type FontSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface FontConfig {
  defaultFontFamily: string;
  defaultHeadingFont: string;
  defaultDescriptionFont: string;
  defaultButtonFont: string;
  defaultBodyFont: string;
  defaultTitleSize: FontSize;
  defaultDescriptionSize: FontSize;
  defaultButtonSize: FontSize;
  defaultTextSize: FontSize;
}

const baseFont = "var(--font-inter), system-ui, -apple-system, sans-serif";

export const fontConfig: FontConfig = {
  defaultFontFamily: baseFont,
  defaultHeadingFont: "var(--font-family)",
  defaultDescriptionFont: "var(--font-family)",
  defaultButtonFont: "var(--font-family)",
  defaultBodyFont: "var(--font-family)",
  defaultTitleSize: "md",
  defaultDescriptionSize: "md",
  defaultButtonSize: "md",
  defaultTextSize: "md",
};
