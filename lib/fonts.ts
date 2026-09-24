import { DM_Serif_Display, Figtree } from "next/font/google";

/*
 * The two brand typefaces, shared by the site and the admin panel's sign-in
 * screen. Payload renders its own <html>, so the admin can't inherit these
 * from the site layout — both import them from here instead of each declaring
 * a copy.
 */

// Heading serif — "DM Serif Display" in the Figma file (Heading/H1 Serif).
export const dmSerifDisplay = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

// Body / UI sans — "Figtree" in the Figma file. Loaded as a variable font so
// the 400 / 550 / 600 weights the design calls for are all real weights
// rather than synthesised ones.
export const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
