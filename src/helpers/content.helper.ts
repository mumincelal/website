/**
 * All copy lives in /src/content as Markdown with YAML front matter.
 * The `markdown-content` plugin in vite.config.ts parses each file at build time
 * into { data, html, text }: front matter carries structured fields, and the body
 * is the main paragraph (inline Markdown, so **bold**, _italic_ and [links](…) work).
 * Files in /src/content/legal are whole documents, so their body is full Markdown.
 */

import { type ArchiveRow, linkCaseStudies } from "@/helpers/archive.helper";
import type { LegalSlug } from "@/helpers/nav.helper";

interface RawDoc {
  data: unknown;
  /** Body rendered as inline HTML; as block HTML for a Legal document. */
  html: string;
  /** Body with Markdown syntax stripped, for truncation and labels. */
  text: string;
}

interface Doc<T> extends RawDoc {
  data: T;
}

const parseDoc = <T>(doc: RawDoc) => doc as Doc<T>;

/** Sorted by filename, so a numeric prefix ("01-ledger.md") sets the order. */
function collection(files: Record<string, RawDoc>) {
  return Object.keys(files)
    .sort()
    .map((path) => ({ slug: slugOf(path), raw: files[path] }));
}

function slugOf(path: string): string {
  const base = path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, "");
  return base.replace(/^\d+[-_]/, "");
}

function single(files: Record<string, RawDoc>, name: string): RawDoc {
  const key = Object.keys(files).find((p) => p.endsWith(`/${name}.md`));
  if (!key) {
    throw new Error(`src/content/${name}.md is missing`);
  }
  return files[key];
}

const pages = import.meta.glob<RawDoc>("../content/*.md", {
  import: "default",
  eager: true
});
const caseStudyFiles = import.meta.glob<RawDoc>(
  "../content/case-studies/*.md",
  {
    import: "default",
    eager: true
  }
);
const packageFiles = import.meta.glob<RawDoc>("../content/packages/*.md", {
  import: "default",
  eager: true
});

const legalFiles = import.meta.glob<RawDoc>("../content/legal/*.md", {
  import: "default",
  eager: true
});

/* ---------- Types ---------- */

export interface Site {
  name: string;
  role: string;
  email: string;
  home: { curtain: string; headline: [string, string]; facts: string[][] };
  marquee: string;
  contact: { links: { label: string; href: string }[] };
  /** Search, social and AI-engine settings (also read at build time by the SEO plugin in vite.config.ts). */
  seo: { url: string; title: string; description: string };
  introHtml: string;
}

export interface About {
  columns: { title: string; text: string }[];
  statementHtml: string;
}

export interface Role {
  when: string;
  title: string;
  text: string;
}

/** A Case study's screenshot; without a `src` the pages draw an abstract sketch. */
export interface Shot {
  label: string;
  src?: string;
}

/** A Project's write-up. Title and year come from its Archive row. */
export interface CaseStudy {
  slug: string;
  title: string;
  /** Year, client and live site are left out when unknown, and the pages skip them. */
  year?: string;
  tagline: string;
  role: string;
  client?: string;
  scope: string;
  url?: string;
  shots: Shot[];
  points: string[];
  summaryHtml: string;
  summaryText: string;
}

export interface ArchiveEntry {
  year?: string;
  title: string;
  kind: string;
  /** Index into CASE_STUDIES when the Project has a case study. */
  caseStudy: number | null;
}

export interface Package {
  slug: string;
  name: string;
  /** Left out at zero, and the pages skip them. */
  stars?: string;
  forks?: string;
  license: string;
  since: string;
  url: string;
  install: string;
  points: string[];
  activity: number[];
  summaryHtml: string;
  summaryText: string;
}

/** The privacy policy or terms of the mobile apps. */
export interface LegalDocument {
  title: string;
  description: string;
  updated: string;
  html: string;
}

/* ---------- Parsed content ---------- */

const siteDoc = parseDoc<Omit<Site, "introHtml">>(single(pages, "site"));
export const SITE: Site = { ...siteDoc.data, introHtml: siteDoc.html };

const aboutDoc = parseDoc<Omit<About, "statementHtml">>(single(pages, "about"));
export const ABOUT: About = { ...aboutDoc.data, statementHtml: aboutDoc.html };

const experienceDoc = parseDoc<{ roles: Role[] }>(single(pages, "experience"));
export const EXPERIENCE: Role[] = experienceDoc.data.roles;

const archiveDoc = parseDoc<{ range?: string; entries: ArchiveRow[] }>(
  single(pages, "archive")
);
export const ARCHIVE_RANGE = archiveDoc.data.range;

/** YAML reads an unquoted year as a number. */
const yearOf = ({ year }: ArchiveRow) =>
  year === undefined ? undefined : String(year);

const caseStudyDocs = collection(caseStudyFiles);
// The build fails first on a mismatch (loadContent in vite.config.ts runs the same check).
const rowFor = linkCaseStudies(
  archiveDoc.data.entries,
  caseStudyDocs.map((s) => s.slug)
);

export const CASE_STUDIES: CaseStudy[] = caseStudyDocs.map(({ slug, raw }) => {
  const d = parseDoc<
    Omit<
      CaseStudy,
      "slug" | "title" | "year" | "shots" | "summaryHtml" | "summaryText"
    > & { shots: (string | Shot)[] }
  >(raw);
  const row = rowFor(slug);
  return {
    ...d.data,
    title: row.title,
    year: yearOf(row),
    shots: d.data.shots.map((s) => (typeof s === "string" ? { label: s } : s)),
    slug,
    summaryHtml: d.html,
    summaryText: d.text
  };
});

export const ARCHIVE: ArchiveEntry[] = archiveDoc.data.entries.map(
  ({ case: c, ...e }) => {
    const i = c ? CASE_STUDIES.findIndex((s) => s.slug === c) : -1;
    return { ...e, year: yearOf(e), caseStudy: i >= 0 ? i : null };
  }
);

/** A zero count is left out rather than shown. */
const countOf = (n: unknown) => (Number(n) === 0 ? undefined : String(n));

export const PACKAGES: Package[] = collection(packageFiles).map(
  ({ slug, raw }) => {
    const d =
      parseDoc<Omit<Package, "slug" | "summaryHtml" | "summaryText">>(raw);
    return {
      ...d.data,
      stars: countOf(d.data.stars),
      forks: countOf(d.data.forks),
      since: String(d.data.since),
      url: d.data.url ?? "#",
      slug,
      summaryHtml: d.html,
      summaryText: d.text
    };
  }
);

const legalDocument = (slug: LegalSlug): LegalDocument => {
  const d = parseDoc<Omit<LegalDocument, "html">>(single(legalFiles, slug));
  return { ...d.data, html: d.html };
};

export const LEGAL: Record<LegalSlug, LegalDocument> = {
  privacy: legalDocument("privacy"),
  terms: legalDocument("terms")
};

/** "01", "02", … */
export const pad = (n: number) => String(n).padStart(2, "0");
