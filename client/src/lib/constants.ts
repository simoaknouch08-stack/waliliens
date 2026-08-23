/**
 * WALILIENS — brand constants & asset URLs
 * Style: Cinematic Dark Luxury (see ideas.md)
 */
export const BRAND = {
  name: "WALILIENS",
  tagline: "From Meknès to Space",
  email: "waliliens.ai@gmail.com",
  phone: "0713371030",
  phoneInternational: "+212713371030",
  whatsappNumber: "212713371030",
  instagram: "https://www.instagram.com/walili_aliens/",
  services: "Web Dev / AI / Automation",
} as const;

export const ASSETS = {
  logoSymbol: "/assets/waliliens-mark.png",
  logoFull: "/assets/waliliens-mark.png",
  videoIntroWebm: "/assets/waliliens-intro.webm",
  videoIntroMp4: "/assets/waliliens-intro.mp4",
  socialImage: "/assets/og.png",
  heroMeknes: "/assets/hero-meknes.webp",
  earthSpace: "/assets/earth-space.webp",
  corridor: "/assets/digital-corridor.webp",
  spaceVisionBg: "/assets/earth-space.webp",
} as const;

export const COLORS = {
  bg: "#02060A",
  navy: "#04111B",
  darkBlue: "#071A28",
  cyan: "#00D9FF",
  electricCyan: "#00BFFF",
  white: "#F3F7FA",
  muted: "#8A9AA8",
} as const;

export const SECTION_IDS = [
  "hero",
  "trust",
  "vision",
  "services",
  "work",
  "worlds",
  "process",
  "team",
  "space",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];
