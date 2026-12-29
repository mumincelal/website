import { useEffect } from "react";
import {
  ABOUT,
  CASE_STUDIES,
  EXPERIENCE,
  LEGAL,
  PACKAGES,
  SITE
} from "@/helpers/content.helper";
import { type HeadContent, headFor } from "@/helpers/head.helper";
import { documentOf, type Location } from "@/helpers/location.helper";
import { NAVIGATION } from "@/helpers/navigation.helper";

const HEAD: HeadContent = {
  name: SITE.name,
  email: SITE.email,
  seo: SITE.seo,
  caseStudies: CASE_STUDIES.map((s) => ({ ...s, summary: s.summaryText })),
  packages: PACKAGES.map((p) => ({ ...p, summary: p.summaryText })),
  about: ABOUT.columns.map((c) => c.text),
  experience: EXPERIENCE,
  legal: LEGAL
};

function setMeta(selector: string, attr: "content" | "href", value: string) {
  document.head.querySelector(selector)?.setAttribute(attr, value);
}

/**
 * Keeps the tab title, meta description, canonical link and social tags in step with the
 * Location as the visitor moves. Each page's HTML already carries them from the build
 * (vite.config.ts), written by the same headFor().
 */
export function useDocumentMeta(location: Location) {
  const { title, description } = headFor(location, HEAD);
  // Built here so the effect depends on a string, not the fresh `location` object. The page's
  // address, not the slide or screenshot: the same canonical the build writes into its HTML.
  const url = `${SITE.seo.url.replace(/\/$/, "")}${NAVIGATION.href(documentOf(location))}`;
  useEffect(() => {
    document.title = title;
    setMeta('meta[name="description"]', "content", description);
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", description);
  }, [title, description, url]);
}
