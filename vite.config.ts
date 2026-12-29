import fs from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { marked } from "marked";
import { defineConfig, type Plugin } from "vite";
import { parse as parseYaml } from "yaml";
import {
  type ArchiveRow,
  linkCaseStudies
} from "./src/helpers/archive.helper.ts";
import { type HeadContent, headFor } from "./src/helpers/head.helper.ts";
import {
  createNavigation,
  type Location,
  mainOf
} from "./src/helpers/location.helper.ts";
import { type LegalSlug, PAGE_SLUGS, PAGES } from "./src/helpers/nav.helper.ts";

/*
 * Vite config (at the bottom) plus the site's three build-time plugins, all in one file:
 *   1. markdownContent  — /src/content/*.md → { data, html, text } modules (no parser shipped to the browser)
 *   2. seo              — head tags, JSON-LD, static fallback, sitemap, robots, llms.txt, manifest
 *   3. preloadFonts     — <link rel="preload"> for the fonts the first screen needs
 * Everything here runs in Node during `vite dev` / `vite build`; none of it ships to the browser.
 */

/* ==========================================================================================
   1. Markdown content: parse front matter + inline Markdown at build time
   ========================================================================================== */

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

interface ParsedMarkdown<T = Record<string, unknown>> {
  /** YAML front matter. */
  data: T;
  /** Body rendered as inline Markdown (HTML), or as full Markdown for a Legal document. */
  html: string;
  /** Body with Markdown syntax stripped. */
  text: string;
}

/** Legal documents have headings and lists; every other body is a single paragraph. */
const isLegalFile = (file: string) => /[\\/]content[\\/]legal[\\/]/.test(file);

/** Splits a content file into front matter and body, rendering the body as inline or full Markdown. */
function parseMarkdown<T = Record<string, unknown>>(
  src: string,
  file: string
): ParsedMarkdown<T> {
  const m = FRONT_MATTER.exec(src);
  const data = (m ? (parseYaml(m[1]) ?? {}) : {}) as T;
  const body = (m ? m[2] : src).trim();
  const render = isLegalFile(file) ? marked.parse : marked.parseInline;
  const html = body ? (render(body, { async: false }) as string) : "";
  const text = body
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return { data, html, text };
}

/**
 * Turns `*.md` imports into `{ data, html, text }` at build time, so the browser
 * receives plain data instead of a YAML and Markdown parser.
 */
function markdownContent(): Plugin {
  return {
    name: "markdown-content",
    transform(src, id) {
      if (!id.endsWith(".md")) {
        return null;
      }
      return {
        code: `export default ${JSON.stringify(parseMarkdown(src, id))};`,
        map: null
      };
    }
  };
}

/* ==========================================================================================
   Content reader (Node side, mirrors src/helpers/content.helper.ts) — used by the SEO plugin
   ========================================================================================== */

/**
 * Node-side reader for /src/content, used at build time by the SEO plugin.
 * Mirrors src/helpers/content.helper.ts (same files, same ordering and slugs).
 */

interface SeoSettings {
  url: string;
  title: string;
  description: string;
  locale: string;
  topics: string[];
  location: {
    city: string;
    region: string;
    country: string;
    latitude: number;
    longitude: number;
  };
}

interface SiteContent {
  name: string;
  role: string;
  email: string;
  intro: string;
  home: { curtain: string; headline: string[]; facts: string[][] };
  contact: { links: { label: string; href: string }[] };
  seo: SeoSettings;
  about: { statement: string; columns: { title: string; text: string }[] };
  experience: { when: string; title: string; text: string }[];
  archive: {
    range?: string;
    entries: ArchiveRow[];
  };
  caseStudies: {
    slug: string;
    title: string;
    year?: string;
    kind: string;
    tagline: string;
    role: string;
    client?: string;
    scope: string;
    url?: string;
    shots: unknown[];
    points: string[];
    summary: string;
  }[];
  packages: {
    slug: string;
    name: string;
    stars?: string;
    forks?: string;
    license: string;
    since: string;
    url: string;
    install: string;
    points: string[];
    summary: string;
  }[];
  legal: Record<LegalSlug, LegalContent>;
}

interface LegalContent {
  title: string;
  description: string;
  updated: string;
  html: string;
}

/** A zero count is left out rather than shown. */
const countOf = (n: unknown) => (Number(n) === 0 ? undefined : String(n));

const slugOf = (file: string) =>
  file.replace(/\.md$/, "").replace(/^\d+[-_]/, "");

function loadContent(root: string): SiteContent {
  const dir = path.join(root, "src", "content");
  const read = <T>(name: string) => {
    const file = path.join(dir, name);
    return parseMarkdown<T>(fs.readFileSync(file, "utf8"), file);
  };
  const list = (sub: string) =>
    fs
      .readdirSync(path.join(dir, sub))
      .filter((f) => f.endsWith(".md"))
      .sort()
      .map((f) => ({
        slug: slugOf(f),
        doc: read<Record<string, unknown>>(path.join(sub, f))
      }));

  const site =
    read<
      Omit<
        SiteContent,
        | "intro"
        | "about"
        | "experience"
        | "archive"
        | "caseStudies"
        | "packages"
        | "legal"
      >
    >("site.md");
  const about = read<{ columns: SiteContent["about"]["columns"] }>("about.md");
  const experience = read<{ roles: SiteContent["experience"] }>(
    "experience.md"
  );
  const archive = read<SiteContent["archive"]>("archive.md");
  const entries = archive.data.entries.map((e) => ({
    ...e,
    year: e.year === undefined ? undefined : String(e.year)
  }));
  const caseStudies = list("case-studies");
  const legal = (slug: LegalSlug): LegalContent => {
    const { data, html } = read<Omit<LegalContent, "html">>(
      path.join("legal", `${slug}.md`)
    );
    return { ...data, html };
  };

  // The Archive owns every Project, so the build fails when a case study and its row disagree.
  const rowFor = linkCaseStudies(
    entries,
    caseStudies.map((s) => s.slug)
  );

  return {
    ...site.data,
    intro: site.text,
    about: { statement: about.text, columns: about.data.columns },
    experience: experience.data.roles,
    archive: { ...archive.data, entries },
    caseStudies: caseStudies.map(({ slug, doc }) => {
      const d = doc.data as Record<string, unknown>;
      const row = rowFor(slug);
      return {
        ...(d as object),
        slug,
        title: row.title,
        year: row.year,
        kind: row.kind,
        summary: doc.text
      } as SiteContent["caseStudies"][number];
    }),
    packages: list("packages").map(({ slug, doc }) => {
      const d = doc.data as Record<string, unknown>;
      return {
        ...(d as object),
        slug,
        stars: countOf(d.stars),
        forks: countOf(d.forks),
        since: String(d.since),
        url: String(d.url ?? "#"),
        summary: doc.text
      } as SiteContent["packages"][number];
    }),
    legal: { privacy: legal("privacy"), terms: legal("terms") }
  };
}

/* ==========================================================================================
   2. SEO + GEO
   ========================================================================================== */

/**
 * SEO + GEO at build time, generated from /src/content so there is one source of truth.
 *
 *  index.html   <head>: title, description, canonical, Open Graph / Twitter, icons, manifest,
 *               geo meta, and a JSON-LD graph (WebSite, ProfilePage, Person, projects, packages).
 *               <div id="root">: the whole site as static semantic HTML, so crawlers and AI
 *               answer engines that don't run JavaScript still read every page. React replaces
 *               it on load; a one-line head script hides it first, so visitors never see it.
 *  <path>/index.html  one copy per page (every Location in `documents()`), with that page's own
 *               title, description, canonical and social tags; the rest is identical, except that
 *               a Legal document's static HTML is its own text, for store checks that don't run
 *               JavaScript. Build only.
 *  404.html     Home's copy marked noindex, served by the web server for unknown paths.
 *  sitemap.xml, robots.txt (AI crawlers explicitly allowed), llms.txt, llms-full.txt,
 *  site.webmanifest — emitted into build/ and served by the dev server.
 */

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Absolute and root-relative page URLs, from the same builders the app uses (src/helpers/location.helper.ts). */
function urlsFor(c: SiteContent) {
  const base = c.seo.url.replace(/\/$/, "");
  const nav = createNavigation(c);
  const abs = (l: Location = { kind: "home" }) => `${base}${nav.href(l)}`;
  const rel = (l: Location) => nav.href(l);
  const caseStudy = (slug: string): Location => ({
    kind: "caseStudy",
    caseStudy: c.caseStudies.findIndex((s) => s.slug === slug),
    shot: 0
  });
  const pkg = (slug: string): Location => ({
    kind: "packageDetail",
    package: c.packages.findIndex((p) => p.slug === slug)
  });
  return { base, abs, rel, caseStudy, pkg };
}

/** Joins the parts that exist: a Project's year and client are optional. */
const joined = (parts: (string | undefined)[], separator = " · ") =>
  parts.filter(Boolean).join(separator);

/** "6 stars · 10 forks · MIT", without the counts that are left out. */
const packageFacts = (r: SiteContent["packages"][number]) =>
  joined([
    r.stars && `${r.stars} stars`,
    r.forks && `${r.forks} forks`,
    r.license,
    `since ${r.since}`
  ]);

const isWeb = (href: string) => /^https?:\/\//.test(href);

/** "Staff product engineer · Brightline Labs" → "Brightline Labs" */
const orgOf = (title: string) => title.split(" · ").slice(1).join(" · ").trim();

/* ---------------------------------------------------------------- head */

const headContentOf = (c: SiteContent): HeadContent => ({
  ...c,
  about: c.about.columns.map((col) => col.text)
});

const INDEX = "index, follow, max-image-preview:large, max-snippet:-1";

/**
 * The tags that differ from page to page, from the same headFor() the app uses. Every built
 * page is index.html with Home's block swapped for its own, so this block must stay contiguous.
 */
function pageTags(c: SiteContent, l: Location, robots = INDEX) {
  const { title, description } = headFor(l, headContentOf(c));
  const url = urlsFor(c).abs(l);
  return `
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${esc(url)}" />
    <meta property="og:url" content="${esc(url)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />`;
}

function headTags(c: SiteContent, today: string) {
  const { base, abs, caseStudy, pkg } = urlsFor(c);
  const { seo } = c;
  const image = `${base}/og-image.png`;
  const imageAlt = c.home.headline.join(" ");
  const [first, ...rest] = c.name.split(" ");
  const sameAs = c.contact.links.map((l) => l.href).filter(isWeb);
  const personId = `${base}/#person`;
  const job = c.experience[0];

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: `${base}/`,
        name: c.name,
        description: seo.description,
        inLanguage: "en",
        publisher: { "@id": personId }
      },
      {
        "@type": "ProfilePage",
        "@id": `${base}/#profile`,
        url: `${base}/`,
        name: seo.title,
        isPartOf: { "@id": `${base}/#website` },
        mainEntity: { "@id": personId },
        dateModified: today,
        inLanguage: "en"
      },
      {
        "@type": "Person",
        "@id": personId,
        name: c.name,
        givenName: first,
        familyName: rest.join(" "),
        url: `${base}/`,
        image,
        email: `mailto:${c.email}`,
        jobTitle: c.role,
        description: c.intro,
        knowsAbout: seo.topics,
        address: {
          "@type": "PostalAddress",
          addressLocality: seo.location.city,
          addressRegion: seo.location.region,
          addressCountry: seo.location.country
        },
        homeLocation: {
          "@type": "Place",
          name: seo.location.city,
          geo: {
            "@type": "GeoCoordinates",
            latitude: seo.location.latitude,
            longitude: seo.location.longitude
          }
        },
        ...(job && orgOf(job.title)
          ? { worksFor: { "@type": "Organization", name: orgOf(job.title) } }
          : {}),
        ...(sameAs.length ? { sameAs } : {})
      },
      {
        "@type": "ItemList",
        "@id": `${base}/#work`,
        name: "Selected work",
        itemListElement: c.caseStudies.map((w, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "CreativeWork",
            "@id": `${abs(caseStudy(w.slug))}#case-study`,
            url: abs(caseStudy(w.slug)),
            name: w.title,
            headline: `${w.title} — ${w.tagline}`,
            description: w.summary,
            abstract: w.points.join(" "),
            dateCreated: w.year,
            genre: w.kind,
            creator: { "@id": personId },
            ...(w.client
              ? {
                  sourceOrganization: {
                    "@type": "Organization",
                    name: w.client
                  }
                }
              : {})
          }
        }))
      },
      {
        "@type": "ItemList",
        "@id": `${base}/#open-source`,
        name: "Open source",
        itemListElement: c.packages.map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "SoftwareSourceCode",
            "@id": `${abs(pkg(r.slug))}#repository`,
            url: abs(pkg(r.slug)),
            name: r.name,
            description: r.summary,
            dateCreated: r.since,
            license: `https://spdx.org/licenses/${r.license}.html`,
            author: { "@id": personId },
            ...(isWeb(r.url) ? { codeRepository: r.url } : {})
          }
        }))
      }
    ]
  };
  // "<" is escaped so content can never close the script tag early.
  const jsonLd = JSON.stringify(graph, null, 2).replace(/</g, "\\u003c");

  return `${pageTags(c, { kind: "home" })}
    <meta name="author" content="${esc(c.name)}" />

    <!-- Icons -->
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" href="/icon-192.webp" sizes="192x192" type="image/webp" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />

    <!-- Social previews -->
    <meta property="og:type" content="profile" />
    <meta property="og:site_name" content="${esc(c.name)}" />
    <meta property="og:locale" content="${esc(seo.locale)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(imageAlt)}" />
    <meta property="profile:first_name" content="${esc(first)}" />
    <meta property="profile:last_name" content="${esc(rest.join(" "))}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${esc(imageAlt)}" />

    <!-- Location -->
    <meta name="geo.region" content="${esc(seo.location.region)}" />
    <meta name="geo.placename" content="${esc(seo.location.city)}" />
    <meta name="geo.position" content="${seo.location.latitude};${seo.location.longitude}" />
    <meta name="ICBM" content="${seo.location.latitude}, ${seo.location.longitude}" />

    <!-- AI answer engines: plain-text summary of the whole site -->
    <link rel="alternate" type="text/plain" href="/llms.txt" title="${esc(c.name)} — summary for language models" />

    <!-- Structured data -->
    <script type="application/ld+json">
${jsonLd}
    </script>

    <!-- With JavaScript the app replaces the static fallback below; hide it so it never flashes. -->
    <script>document.documentElement.classList.add("js")</script>
    <style>.js #seo-static{display:none}</style>`;
}

/* ---------------------------------------------------- static fallback */

/** The static HTML around a page's <main>: styles, name and nav. */
function staticShell(c: SiteContent, main: string) {
  const { rel } = urlsFor(c);
  return `
    <div id="seo-static">
      <style>
        #seo-static{height:100%;overflow:auto;background:#fafafa;color:#3f403d;font:16px/1.6 "Bricolage Grotesque Variable",system-ui,sans-serif}
        #seo-static>*{max-width:760px;margin-inline:auto;padding-inline:24px}
        #seo-static h1,#seo-static h2,#seo-static h3{color:#0f0f0f;line-height:1.05;font-weight:800;letter-spacing:-.03em;margin:1.6em 0 .5em}
        #seo-static h1{font-size:44px;margin-top:.8em}#seo-static h2{font-size:30px}#seo-static h3{font-size:21px;margin-top:1.2em}
        #seo-static main{padding-bottom:64px}#seo-static ul,#seo-static ol{padding-left:1.2em;list-style:disc}#seo-static ol{list-style:decimal}
        #seo-static li{margin:.2em 0}#seo-static p{margin:.5em 0}#seo-static code{font-family:"JetBrains Mono Variable",monospace;font-size:.9em}
        #seo-static a{color:#b54f08}
        #seo-static nav{display:flex;flex-wrap:wrap;gap:8px 20px;padding-block:24px}
      </style>
      <header>
        <p><strong>${esc(c.name)}</strong> — ${esc(c.role)}</p>
        <nav aria-label="Pages">
          ${PAGES.map((label, i) => `<a href="${esc(rel(mainOf(PAGE_SLUGS[i])))}">${label}</a>`).join("")}
        </nav>
      </header>
      <main>${main}
      </main>
    </div>`;
}

/** A Legal document as static HTML, in place of the site-wide body. */
const legalBody = (c: SiteContent, { title, updated, html }: LegalContent) =>
  staticShell(
    c,
    `
        <h1>${esc(title)}</h1>
        <p>Updated ${esc(updated)}</p>
        ${html}`
  );

function staticBody(c: SiteContent) {
  const { rel, caseStudy, pkg } = urlsFor(c);
  const li = (s: string) => `<li>${s}</li>`;
  const work = c.caseStudies
    .map(
      (w) => `
      <article id="${w.slug}">
        <h3><a href="${esc(rel(caseStudy(w.slug)))}">${esc(w.title)}</a></h3>
        <p><strong>${esc(w.tagline)}</strong> · ${esc(joined([w.year, w.role, w.client, w.scope]))}</p>
        <p>${esc(w.summary)}</p>
        <ul>${w.points.map((p) => li(esc(p))).join("")}</ul>
      </article>`
    )
    .join("");
  const archive = c.archive.entries
    .map((a) =>
      li(
        `${a.year ? `${esc(a.year)} — ` : ""}${a.case ? `<a href="${esc(rel(caseStudy(a.case)))}">${esc(a.title)}</a>` : esc(a.title)} · ${esc(a.kind)}`
      )
    )
    .join("");
  const packages = c.packages
    .map(
      (r) => `
      <article id="${r.slug}">
        <h3><a href="${esc(rel(pkg(r.slug)))}">${esc(r.name)}</a></h3>
        <p>${esc(packageFacts(r))}</p>
        <p>${esc(r.summary)}</p>
        <ul>${r.points.map((p) => li(esc(p))).join("")}</ul>
        <p><code>${esc(r.install)}</code></p>
      </article>`
    )
    .join("");

  return staticShell(
    c,
    `
        <h1>${esc(c.home.headline.join(" "))}</h1>
        <p>${esc(c.intro)}</p>
        <ul>${c.home.facts
          .flat()
          .map((f) => li(esc(f)))
          .join("")}</ul>

        <section aria-labelledby="work"><h2 id="work">Work</h2>${work}</section>
        <section aria-labelledby="all-works"><h2 id="all-works">All works${c.archive.range ? ` (${esc(c.archive.range)})` : ""}</h2><ul>${archive}</ul></section>

        <section aria-labelledby="about">
          <h2 id="about">About</h2>
          <p>${esc(c.about.statement)}</p>
          ${c.about.columns.map((col) => `<h3>${esc(col.title)}</h3><p>${esc(col.text)}</p>`).join("")}
        </section>

        <section aria-labelledby="experience">
          <h2 id="experience">Experience</h2>
          <ol>${c.experience.map((e) => li(`<strong>${esc(e.title)}</strong> (${esc(e.when)}) — ${esc(e.text)}`)).join("")}</ol>
        </section>

        <section aria-labelledby="open-source"><h2 id="open-source">Open source</h2>${packages}</section>

        <section aria-labelledby="contact">
          <h2 id="contact">Contact</h2>
          <p><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
          <ul>${c.contact.links
            .filter((l) => isWeb(l.href))
            .map((l) => li(`<a href="${esc(l.href)}">${esc(l.label)}</a>`))
            .join("")}</ul>
        </section>`
  );
}

/* ------------------------------------------------------ generated files */

const PRIORITY: Record<Location["kind"], number> = {
  home: 1,
  carousel: 0.9,
  caseStudy: 0.8,
  archive: 0.6,
  about: 0.7,
  experience: 0.6,
  openSource: 0.7,
  packageDetail: 0.6,
  packageIndex: 0.5,
  contact: 0.6,
  legal: 0.3
};

/** One entry per built page, so the sitemap and the files on disk never disagree. */
function sitemap(c: SiteContent, today: string) {
  const { abs } = urlsFor(c);
  const urls = createNavigation(c)
    .documents()
    .map(
      (l) =>
        `  <url><loc>${esc(abs(l))}</loc><lastmod>${today}</lastmod><priority>${PRIORITY[l.kind].toFixed(1)}</priority></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** AI crawlers named explicitly, so a stricter default elsewhere never shuts them out. */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended"
];

function robots(c: SiteContent) {
  const { base } = urlsFor(c);
  return [
    "User-agent: *",
    "Allow: /",
    "",
    "# Generative search and AI assistants are welcome to read and cite this site.",
    ...AI_CRAWLERS.map((bot) => `User-agent: ${bot}\nAllow: /\n`),
    `Sitemap: ${base}/sitemap.xml`,
    ""
  ].join("\n");
}

/** llms.txt (llmstxt.org): a short Markdown map of the site for language models. */
function llms(c: SiteContent) {
  const { abs, caseStudy, pkg } = urlsFor(c);
  return `# ${c.name}

> ${c.seo.description}

${c.intro} Based in ${c.seo.location.city}. Contact: ${c.email}.

## Work

${c.caseStudies.map((w) => `- [${w.title}](${abs(caseStudy(w.slug))}): ${w.tagline}${w.year ? ` (${w.year})` : ""}. ${w.summary}`).join("\n")}

## Open source

${c.packages.map((r) => `- [${r.name}](${abs(pkg(r.slug))}): ${r.summary} ${r.license}${r.stars ? `, ${r.stars} stars` : ""}.`).join("\n")}

## About

- [About](${abs(mainOf("about"))}): ${c.about.statement}
- [Experience](${abs(mainOf("experience"))}): ${c.experience.map((e) => `${e.title} (${e.when})`).join("; ")}.
- [Contact](${abs(mainOf("contact"))}): ${c.email}

## Optional

- [Full text](${abs().replace(/\/$/, "")}/llms-full.txt): every project, package and role in one file.
`;
}

/** llms-full.txt: all site content as Markdown, so a model can answer without crawling each page. */
function llmsFull(c: SiteContent) {
  const { abs, caseStudy, pkg } = urlsFor(c);
  return `# ${c.name} — ${c.role}

> ${c.seo.description}

- Location: ${c.seo.location.city}, ${c.seo.location.country}
- Email: ${c.email}
- Website: ${abs()}
- Topics: ${c.seo.topics.join(", ")}

${c.intro}

${c.home.facts
  .flat()
  .map((f) => `- ${f}`)
  .join("\n")}

## Work

${c.caseStudies
  .map(
    (w) => `### ${w.title} — ${w.tagline}

- URL: ${abs(caseStudy(w.slug))}
- ${joined([w.year && `Year: ${w.year}`, `Role: ${w.role}`, w.client && `Client: ${w.client}`, `Scope: ${w.scope}`])}

${w.summary}

${w.points.map((p) => `- ${p}`).join("\n")}`
  )
  .join("\n\n")}

### All works${c.archive.range ? ` (${c.archive.range})` : ""}

${c.archive.entries.map((a) => `- ${joined([a.year, a.title], " — ")} (${a.kind})`).join("\n")}

## About

${c.about.statement}

${c.about.columns.map((col) => `- **${col.title}:** ${col.text}`).join("\n")}

## Experience

${c.experience.map((e) => `- **${e.title}** (${e.when}): ${e.text}`).join("\n")}

## Open source

${c.packages
  .map(
    (r) => `### ${r.name}

- URL: ${abs(pkg(r.slug))}
- ${packageFacts(r)}
- Install: \`${r.install}\`

${r.summary}

${r.points.map((p) => `- ${p}`).join("\n")}`
  )
  .join("\n\n")}

## Contact

- Email: ${c.email}
${c.contact.links
  .filter((l) => isWeb(l.href))
  .map((l) => `- ${l.label}: ${l.href}`)
  .join("\n")}
`;
}

function manifest(c: SiteContent) {
  return JSON.stringify(
    {
      name: `${c.name} — Portfolio`,
      short_name: c.name.split(" ")[0],
      description: c.seo.description,
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#FAFAFA",
      theme_color: "#FAFAFA",
      icons: [
        { src: "/icon-192.webp", sizes: "192x192", type: "image/webp" },
        { src: "/icon-512.webp", sizes: "512x512", type: "image/webp" },
        {
          src: "/icon-maskable-512.webp",
          sizes: "512x512",
          type: "image/webp",
          purpose: "maskable"
        }
      ]
    },
    null,
    2
  );
}

/* --------------------------------------------------------------- plugin */

function seo(): Plugin {
  let root = process.cwd();
  const today = () => new Date().toISOString().slice(0, 10);
  // Rendered on demand, so the dev server only reads content for these names.
  const files: Record<string, [(c: SiteContent) => string, string]> = {
    "sitemap.xml": [(c) => sitemap(c, today()), "application/xml"],
    "robots.txt": [robots, "text/plain"],
    "llms.txt": [llms, "text/plain"],
    "llms-full.txt": [llmsFull, "text/plain"],
    "site.webmanifest": [manifest, "application/manifest+json"]
  };

  return {
    name: "seo-geo",
    configResolved(config) {
      root = config.root;
    },
    transformIndexHtml(html) {
      const c = loadContent(root);
      return html
        .replace("<!-- seo:head -->", headTags(c, today()))
        .replace(
          '<div id="root"></div>',
          `<div id="root">${staticBody(c)}\n    </div>`
        );
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url ?? "").split("?")[0].replace(/^\//, "");
        if (!Object.hasOwn(files, name)) {
          return next();
        }
        const [render, type] = files[name];
        res.setHeader("Content-Type", `${type}; charset=utf-8`);
        res.end(render(loadContent(root)));
      });
    },
    generateBundle() {
      const c = loadContent(root);
      for (const [fileName, [render]] of Object.entries(files)) {
        this.emitFile({ type: "asset", fileName, source: render(c) });
      }
    },
    // After every other plugin has finished index.html (scripts, styles, font preloads), copy it
    // once per page with Home's page-specific tags swapped for that page's own.
    writeBundle({ dir }, bundle) {
      const index = bundle["index.html"];
      if (!dir || index?.type !== "asset") {
        return;
      }
      const html = String(index.source);
      const c = loadContent(root);
      const home = pageTags(c, { kind: "home" });
      if (!html.includes(home)) {
        throw new Error("seo: index.html lost Home's page tags");
      }
      const body = staticBody(c);
      if (!html.includes(body)) {
        throw new Error("seo: index.html lost the static body");
      }
      const write = (file: string, tags: string, main = body) => {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        // A function replacer, so a "$" in the content is never read as a pattern.
        fs.writeFileSync(
          file,
          html.replace(home, () => tags).replace(body, () => main)
        );
      };
      const nav = createNavigation(c);
      for (const l of nav.documents()) {
        if (l.kind !== "home") {
          write(
            path.join(dir, nav.href(l), "index.html"),
            pageTags(c, l),
            l.kind === "legal" ? legalBody(c, c.legal[l.document]) : undefined
          );
        }
      }
      write(
        path.join(dir, "404.html"),
        pageTags(c, { kind: "home" }, "noindex")
      );
    }
  };
}

/* ==========================================================================================
   3. Font preloads
   ========================================================================================== */

/**
 * Preloads the font files the first screen needs, so the display type renders without
 * waiting for the stylesheet to be parsed. Matches built asset names, e.g.
 * assets/bricolage-grotesque-latin-opsz-normal-[hash].woff2. Build only (dev serves raw CSS).
 */
function preloadFonts(patterns: RegExp[]): Plugin {
  let base = "/";
  return {
    name: "preload-fonts",
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle) {
          return html;
        }
        // In pattern order (not bundle order), so the output is stable and the display font comes first.
        const names = Object.keys(ctx.bundle);
        const files = patterns.flatMap((p) => names.filter((f) => p.test(f)));
        return {
          html,
          tags: files.map((f) => ({
            tag: "link",
            attrs: {
              rel: "preload",
              href: base + f,
              as: "font",
              type: "font/woff2",
              crossorigin: ""
            },
            injectTo: "head-prepend" as const
          }))
        };
      }
    }
  };
}

/* ==========================================================================================
   Config
   ========================================================================================== */

export default defineConfig({
  plugins: [
    markdownContent(),
    seo(),
    // Latin subsets of the two Fontsource variable fonts: everything above the fold uses them.
    preloadFonts([
      /bricolage-grotesque-latin-opsz-normal-.*\.woff2$/,
      /jetbrains-mono-latin-wght-normal-.*\.woff2$/
    ]),
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
    tsconfigPaths: true
  },
  build: {
    outDir: "build",
    emptyOutDir: true
  }
});
