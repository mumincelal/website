export const PAGES = [
  "Home",
  "Work",
  "About",
  "Experience",
  "Open source",
  "Contact"
] as const;

/** First path segment of each Page (`/about`; Home is `/`), in the same order as PAGES. */
export const PAGE_SLUGS = [
  "home",
  "work",
  "about",
  "experience",
  "open-source",
  "contact"
] as const;

/** Path of each Legal document (`/privacy`), and its file name in src/content/legal. */
export const LEGAL_SLUGS = ["privacy", "terms"] as const;

export type LegalSlug = (typeof LEGAL_SLUGS)[number];
