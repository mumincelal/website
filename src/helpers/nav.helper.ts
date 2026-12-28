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
