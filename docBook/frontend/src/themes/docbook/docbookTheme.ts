import { defineTheme } from "@astryxdesign/core/theme";
import { themePalette } from "@astryxdesign/core/palette";
import { neutralTheme } from "@astryxdesign/theme-neutral";

/**
 * DocBook: the neutral theme with an emerald accent and softer, rounder corners.
 * Colors come from seeds, so light and dark mode and every derived token stay in step.
 */
export const docbookTheme = defineTheme({
  name: "docbook",
  extends: neutralTheme,
  palette: themePalette({
    accent: "#10b981",
    neutral: "#64748b",
    vibrancy: 40,
    recipe: "astryx-oklch-v2",
  }),
  radius: { base: 6, multiplier: 1.1 },
  motion: { tempo: 1, character: "smooth" },
});
