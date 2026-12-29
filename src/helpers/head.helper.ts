// Relative import: vite.config.ts loads this file in Node, where the `@/` alias doesn't exist.
import type { Location } from "./location.helper.ts";
import type { LegalSlug } from "./nav.helper.ts";

/**
 * The content a page's head is written from. The app (meta.helper.ts) and the build
 * (vite.config.ts) each read src/content their own way and hand this module the same shape,
 * so a prerendered page and the live tab always carry the same title and description.
 */
export interface HeadContent {
  name: string;
  email: string;
  /** Home's own title and description. */
  seo: { title: string; description: string };
  caseStudies: readonly { title: string; tagline: string; summary: string }[];
  packages: readonly { name: string; summary: string }[];
  /** The About columns' paragraphs. */
  about: readonly string[];
  experience: readonly { title: string; when: string }[];
  legal: Readonly<Record<LegalSlug, { title: string; description: string }>>;
}

export interface Head {
  title: string;
  description: string;
}

/** Title and description for the Location. Pure: no React, no DOM, no content import. */
export function headFor(l: Location, c: HeadContent): Head {
  const titled = (label: string) => `${label} — ${c.name}`;
  switch (l.kind) {
    case "carousel":
      return {
        title: titled("Work"),
        description: `Selected case studies by ${c.name}: ${c.caseStudies.map((s) => s.title).join(", ")}.`
      };
    case "archive":
      return {
        title: titled("All works"),
        description: `Every project by ${c.name}, newest first.`
      };
    case "caseStudy": {
      const s = c.caseStudies[l.caseStudy];
      return {
        title: titled(`${s.title}: ${s.tagline}`),
        description: s.summary
      };
    }
    case "about":
      return { title: titled("About"), description: c.about.join(" ") };
    case "experience":
      return {
        title: titled("Experience"),
        description: `${c.experience.map((r) => `${r.title} (${r.when})`).join("; ")}.`
      };
    case "openSource":
      return {
        title: titled("Open source"),
        description: `Open-source packages by ${c.name}: ${c.packages.map((p) => p.name).join(", ")}.`
      };
    case "packageIndex":
      return {
        title: titled("All packages"),
        description: `Open-source packages by ${c.name}.`
      };
    case "packageDetail": {
      const p = c.packages[l.package];
      return {
        title: titled(`${p.name} · Open source`),
        description: p.summary
      };
    }
    case "contact":
      return {
        title: titled("Contact"),
        description: `Get in touch with ${c.name}: ${c.email}.`
      };
    case "legal": {
      const d = c.legal[l.document];
      return { title: titled(d.title), description: d.description };
    }
    case "home":
      return { title: c.seo.title, description: c.seo.description };
  }
}
