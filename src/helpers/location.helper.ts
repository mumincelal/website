// Relative import: vite.config.ts loads this file in Node, where the `@/` alias doesn't exist.
import { LEGAL_SLUGS, type LegalSlug, PAGE_SLUGS } from "./nav.helper.ts";

/**
 * Where the visitor is (GLOSSARY.md): one Page, plus at most one Index, Case study or Package
 * detail open inside it, or a Legal document, which belongs to no Page. The URL is the source of truth, and this module is the only place that
 * reads it, writes it and decides where each move goes. Pure: no React, no DOM, no content import,
 * so the app (navigation.helper.ts) and the build (vite.config.ts) share it.
 *
 *   /                          Home
 *   /work?project=harbor       Carousel on Harbor
 *   /work/all                  Archive (All works)
 *   /work/harbor?shot=2        Harbor case study, screenshot 02
 *   /open-source/all           Package index
 *   /open-source/pg-outbox     Package detail
 *   /privacy                   Legal document
 *
 * Unknown values fall back to the Page's main Location; defaults are left out of the URL.
 */

export type PageSlug = (typeof PAGE_SLUGS)[number];

/** Case studies and Packages are referred to by their position in the catalogue. */
export type Location =
  | { kind: "home" | "about" | "experience" | "contact" }
  | { kind: "carousel"; project: number }
  | { kind: "archive" }
  | { kind: "caseStudy"; caseStudy: number; shot: number }
  | { kind: "openSource" }
  | { kind: "packageIndex" }
  | { kind: "packageDetail"; package: number }
  | { kind: "legal"; document: LegalSlug };

export type Intent =
  /** Header nav and the number keys: a Page's main Location. */
  | { type: "jump"; page: number }
  /** ↑ ↓: the previous / next Page, always. */
  | { type: "stepPage"; by: 1 | -1 }
  /** ← →: through the Carousel, Case studies or Packages; elsewhere, the previous / next Page. */
  | { type: "step"; by: 1 | -1 }
  | { type: "goSlide"; project: number }
  | { type: "openArchive" }
  | { type: "openCaseStudy"; caseStudy: number }
  | { type: "showShot"; shot: number }
  | { type: "openPackageIndex" }
  | { type: "openPackage"; package: number }
  | { type: "openLegal"; document: LegalSlug }
  /** Esc: a Case study or the Archive closes to the Carousel; a Package detail or index to Open source; a Legal document to Home. */
  | { type: "close" };

/**
 * The next Location and how it enters history. Carousel moves and screenshot tabs replace the
 * entry, so Back leaves the Page instead of rewinding slides; every other move pushes one.
 */
export interface Move {
  location: Location;
  history: "push" | "replace";
}

/** The path segment of a Page's Index, so no Case study or Package may use it as a slug. */
export const INDEX_SLUG = "all";

/** The path of each kind of Location; `:slug` is a Case study's or Package's slug. */
const PATHS = {
  home: "/",
  carousel: "/work",
  archive: `/work/${INDEX_SLUG}`,
  caseStudy: "/work/:slug",
  about: "/about",
  experience: "/experience",
  openSource: "/open-source",
  packageIndex: `/open-source/${INDEX_SLUG}`,
  packageDetail: "/open-source/:slug",
  contact: "/contact",
  legal: "/:slug"
} as const satisfies Record<Location["kind"], string>;

export interface Catalogue {
  caseStudies: readonly { slug: string; shots: readonly unknown[] }[];
  packages: readonly { slug: string }[];
}

const wrap = (i: number, n: number) => (i + n) % n;

const pageSlugOf = (l: Location): PageSlug | null => {
  switch (l.kind) {
    case "carousel":
    case "archive":
    case "caseStudy":
      return "work";
    case "openSource":
    case "packageIndex":
    case "packageDetail":
      return "open-source";
    case "legal":
      return null;
    default:
      return l.kind;
  }
};

/** Position of the Location's Page in the header nav; -1 for a Legal document, which has none. */
export const pageOf = (l: Location) => {
  const slug = pageSlugOf(l);
  return slug ? PAGE_SLUGS.indexOf(slug) : -1;
};

/** A Page's main Location: the Carousel at its first slide for Work, the cards for Open source. */
export const mainOf = (page: PageSlug): Location => {
  switch (page) {
    case "work":
      return { kind: "carousel", project: 0 };
    case "open-source":
      return { kind: "openSource" };
    default:
      return { kind: page };
  }
};

/**
 * The Location whose page this one is shown on: the slide and screenshot are query state, not
 * pages, so `/work?project=harbor` is on `/work` and `/work/harbor?shot=2` on `/work/harbor`.
 * Canonical links point here.
 */
export const documentOf = (l: Location): Location => {
  switch (l.kind) {
    case "carousel":
      return { kind: "carousel", project: 0 };
    case "caseStudy":
      return { ...l, shot: 0 };
    default:
      return l;
  }
};

/** The site's keyboard map. `T` (theme) is not navigation, so it isn't here. */
export function keyIntent(key: string): Intent | null {
  switch (key) {
    case "ArrowUp":
      return { type: "stepPage", by: -1 };
    case "ArrowDown":
      return { type: "stepPage", by: 1 };
    case "ArrowLeft":
      return { type: "step", by: -1 };
    case "ArrowRight":
      return { type: "step", by: 1 };
    case "Escape":
      return { type: "close" };
  }
  const n = Number(key);
  return /^[1-9]$/.test(key) && n <= PAGE_SLUGS.length
    ? { type: "jump", page: n - 1 }
    : null;
}

export function createNavigation({ caseStudies, packages }: Catalogue) {
  const caseSlugs = caseStudies.map((s) => s.slug);
  const packageSlugs = packages.map((p) => p.slug);

  for (const [what, slugs] of [
    ["case study", caseSlugs],
    ["package", packageSlugs]
  ] as const) {
    if (slugs.includes(INDEX_SLUG)) {
      throw new Error(
        `A ${what} can't use the slug "${INDEX_SLUG}": it is the Index's address. Rename its content file.`
      );
    }
  }

  /** "/work/harbor" and "?shot=2" (or "shot=2"), as `window.location` splits them. */
  function fromUrl(pathname: string, search = ""): Location {
    // Empty segments are dropped, so a trailing slash reads like the path without it.
    const [segment = "home", item, ...rest] = pathname
      .split("/")
      .filter(Boolean);
    const document = LEGAL_SLUGS.find((d) => d === segment);
    if (document) {
      return { kind: "legal", document };
    }
    const page = PAGE_SLUGS.find((p) => p === segment) ?? "home";
    // Anything past the Page and its item belongs to no Location.
    if (rest.length > 0) {
      return mainOf(page);
    }
    const q = new URLSearchParams(search);
    if (page === "work") {
      if (item === INDEX_SLUG) {
        return { kind: "archive" };
      }
      if (item !== undefined) {
        const caseStudy = caseSlugs.indexOf(item);
        if (caseStudy < 0) {
          return mainOf(page);
        }
        // 1-based in the URL, 0-based here, limited to the screenshots that exist.
        const n = Number.parseInt(q.get("shot") ?? "", 10);
        const last = caseStudies[caseStudy].shots.length - 1;
        const shot = Number.isNaN(n) ? 0 : Math.max(0, Math.min(n - 1, last));
        return { kind: "caseStudy", caseStudy, shot };
      }
      const project = caseSlugs.indexOf(q.get("project") ?? "");
      return { kind: "carousel", project: Math.max(0, project) };
    }
    if (page === "open-source") {
      if (item === INDEX_SLUG) {
        return { kind: "packageIndex" };
      }
      const pkg = item === undefined ? -1 : packageSlugs.indexOf(item);
      return pkg >= 0 ? { kind: "packageDetail", package: pkg } : mainOf(page);
    }
    return mainOf(page);
  }

  /** "/work/harbor?shot=2": the Location's canonical address, defaults left out. */
  function href(l: Location): string {
    const withQuery = (path: string, query: Record<string, string>) => {
      const s = new URLSearchParams(query).toString();
      return s ? `${path}?${s}` : path;
    };
    switch (l.kind) {
      case "carousel":
        return l.project > 0
          ? withQuery(PATHS.carousel, { project: caseSlugs[l.project] })
          : PATHS.carousel;
      case "caseStudy": {
        const path = PATHS.caseStudy.replace(":slug", caseSlugs[l.caseStudy]);
        return l.shot > 0
          ? withQuery(path, { shot: String(l.shot + 1) })
          : path;
      }
      case "packageDetail":
        return PATHS.packageDetail.replace(":slug", packageSlugs[l.package]);
      case "legal":
        return PATHS.legal.replace(":slug", l.document);
      default:
        return PATHS[l.kind];
    }
  }

  /** Where an intent leads from a Location, or null when it does nothing there. */
  function move(l: Location, intent: Intent): Move | null {
    const push = (location: Location): Move => ({ location, history: "push" });
    const replace = (location: Location): Move => ({
      location,
      history: "replace"
    });
    const stepPage = (by: number) =>
      push(mainOf(PAGE_SLUGS[wrap(pageOf(l) + by, PAGE_SLUGS.length)]));

    // A Legal document is long text outside the Page order: the arrow keys are left to scroll it.
    if (
      l.kind === "legal" &&
      (intent.type === "step" || intent.type === "stepPage")
    ) {
      return null;
    }

    switch (intent.type) {
      case "jump":
        return push(mainOf(PAGE_SLUGS[intent.page]));
      case "stepPage":
        return stepPage(intent.by);
      case "step":
        if (l.kind === "carousel") {
          return replace({
            kind: "carousel",
            project: wrap(l.project + intent.by, caseSlugs.length)
          });
        }
        if (l.kind === "caseStudy") {
          return push({
            kind: "caseStudy",
            caseStudy: wrap(l.caseStudy + intent.by, caseSlugs.length),
            shot: 0
          });
        }
        if (l.kind === "packageDetail") {
          return push({
            kind: "packageDetail",
            package: wrap(l.package + intent.by, packageSlugs.length)
          });
        }
        return stepPage(intent.by);
      case "goSlide":
        return replace({ kind: "carousel", project: intent.project });
      case "openArchive":
        return push({ kind: "archive" });
      case "openCaseStudy":
        return push({
          kind: "caseStudy",
          caseStudy: intent.caseStudy,
          shot: 0
        });
      case "showShot":
        return l.kind === "caseStudy"
          ? replace({ ...l, shot: intent.shot })
          : null;
      case "openPackageIndex":
        return push({ kind: "packageIndex" });
      case "openPackage":
        return push({ kind: "packageDetail", package: intent.package });
      case "openLegal":
        return push({ kind: "legal", document: intent.document });
      case "close":
        switch (l.kind) {
          // Lands on the slide of the Case study that was open, wherever it was opened from.
          case "caseStudy":
            return push({ kind: "carousel", project: l.caseStudy });
          case "archive":
            return push({ kind: "carousel", project: 0 });
          case "packageDetail":
          case "packageIndex":
            return push({ kind: "openSource" });
          case "legal":
            return push({ kind: "home" });
          default:
            return null;
        }
    }
  }

  /**
   * Every Location that gets its own HTML file and sitemap entry: each Page's main Location, every
   * Case study and Package detail, both Indexes, and the Legal documents. Carousel slides and screenshots are query
   * state on another Location's page, so they are left out.
   */
  function documents(): Location[] {
    const pages = PAGE_SLUGS.flatMap((page): Location[] => {
      switch (page) {
        case "work":
          return [
            mainOf(page),
            ...caseSlugs.map(
              (_, caseStudy): Location => ({
                kind: "caseStudy",
                caseStudy,
                shot: 0
              })
            ),
            { kind: "archive" }
          ];
        case "open-source":
          return [
            mainOf(page),
            ...packageSlugs.map(
              (_, pkg): Location => ({ kind: "packageDetail", package: pkg })
            ),
            { kind: "packageIndex" }
          ];
        default:
          return [mainOf(page)];
      }
    });
    return [
      ...pages,
      ...LEGAL_SLUGS.map((document): Location => ({ kind: "legal", document }))
    ];
  }

  return { fromUrl, href, move, documents };
}

export type Navigation = ReturnType<typeof createNavigation>;
