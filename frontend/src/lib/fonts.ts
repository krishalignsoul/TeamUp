import type { CSSProperties } from "react";
import { fontConfig, inter } from "@/config/landingpanel/fonts";

export const fontClassName = `${inter.variable} antialiased`;

export const fontCssVars = {
  "--font-family": fontConfig.defaultFontFamily,
  "--font-heading": fontConfig.defaultHeadingFont,
  "--font-description": fontConfig.defaultDescriptionFont,
  "--font-button": fontConfig.defaultButtonFont,
  "--font-body": fontConfig.defaultBodyFont,
  "--title-scale": `var(--font-scale-${fontConfig.defaultTitleSize})`,
  "--description-scale": `var(--font-scale-${fontConfig.defaultDescriptionSize})`,
  "--button-scale": `var(--font-scale-${fontConfig.defaultButtonSize})`,
  "--text-scale": `var(--font-scale-${fontConfig.defaultTextSize})`,
} as CSSProperties;
