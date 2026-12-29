/**
 * The Archive owns every Project's title, year and kind; a case study only adds the write-up.
 * Shared by the app (content.helper.ts) and the build (vite.config.ts), so both join the same way.
 * No imports: vite.config.ts loads this file in Node, where the `@/` alias doesn't exist.
 */

export interface ArchiveRow {
  /** Left out when the Project has no known date. */
  year?: string;
  title: string;
  kind: string;
  /** Slug of the Project's case study, when it has one. */
  case?: string;
}

/**
 * Checks that every case study has exactly one Archive row and every row's `case` names a case
 * study, then returns a lookup from case-study slug to the row that owns it. Any mismatch throws,
 * which fails the build.
 */
export function linkCaseStudies<R extends ArchiveRow>(
  rows: readonly R[],
  slugs: readonly string[]
): (slug: string) => R {
  const bySlug = new Map<string, R>();
  for (const row of rows) {
    if (!row.case) {
      continue;
    }
    if (!slugs.includes(row.case)) {
      throw new Error(
        `Archive row "${row.title}" links to case study "${row.case}", but src/content/case-studies has no such file.`
      );
    }
    const taken = bySlug.get(row.case);
    if (taken) {
      throw new Error(
        `Archive rows "${taken.title}" and "${row.title}" both link to case study "${row.case}"; a Project appears once in the Archive.`
      );
    }
    bySlug.set(row.case, row);
  }
  for (const slug of slugs) {
    if (!bySlug.has(slug)) {
      throw new Error(
        `Case study "${slug}" has no row in src/content/archive.md (add one with case: ${slug}).`
      );
    }
  }
  return (slug) => {
    const row = bySlug.get(slug);
    if (!row) {
      throw new Error(
        `Case study "${slug}" has no row in src/content/archive.md`
      );
    }
    return row;
  };
}
