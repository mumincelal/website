import { describe, expect, it } from "vitest";
import {
  createNavigation,
  documentOf,
  type Intent,
  keyIntent,
  type Location,
  pageOf
} from "@/helpers/location.helper";

const nav = createNavigation({
  caseStudies: [
    { slug: "ledger", shots: ["a", "b", "c"] },
    { slug: "harbor", shots: ["a", "b"] },
    { slug: "cadence", shots: ["a"] }
  ],
  packages: [{ slug: "swipe-router" }, { slug: "pg-outbox" }]
});

/** The Location a visitor lands on from this address. */
const at = (url: string) => {
  const { pathname, search } = new URL(url, "https://example.com");
  return nav.fromUrl(pathname, search);
};

/** Where pressing this key leads from this address, as an address. */
const press = (url: string, key: string) => {
  const intent = keyIntent(key);
  const next = intent && nav.move(at(url), intent);
  return next && { url: nav.href(next.location), history: next.history };
};

const send = (url: string, intent: Intent) => {
  const next = nav.move(at(url), intent);
  return next && { url: nav.href(next.location), history: next.history };
};

describe("reading the URL", () => {
  it.each<[string, Location]>([
    ["/", { kind: "home" }],
    ["/about", { kind: "about" }],
    ["/experience", { kind: "experience" }],
    ["/contact", { kind: "contact" }],
    ["/work", { kind: "carousel", project: 0 }],
    ["/work?project=harbor", { kind: "carousel", project: 1 }],
    ["/work/all", { kind: "archive" }],
    ["/work/harbor?shot=2", { kind: "caseStudy", caseStudy: 1, shot: 1 }],
    ["/open-source", { kind: "openSource" }],
    ["/open-source/all", { kind: "packageIndex" }],
    ["/open-source/pg-outbox", { kind: "packageDetail", package: 1 }]
  ])("%s", (url, location) => {
    expect(at(url)).toEqual(location);
    // Every Location writes back to the same address.
    expect(nav.href(location)).toBe(url);
  });

  it("falls back to the Page's main Location for unknown values", () => {
    expect(at("/nowhere")).toEqual({ kind: "home" });
    expect(at("/work/missing")).toEqual({ kind: "carousel", project: 0 });
    expect(at("/work?project=missing")).toEqual({
      kind: "carousel",
      project: 0
    });
    expect(at("/open-source/missing")).toEqual({ kind: "openSource" });
    expect(at("/work/harbor/extra")).toEqual({ kind: "carousel", project: 0 });
  });

  it("ignores query keys that belong to another Location", () => {
    expect(at("/about?project=harbor")).toEqual({ kind: "about" });
    expect(at("/work/all?shot=2")).toEqual({ kind: "archive" });
    expect(at("/open-source?shot=2")).toEqual({ kind: "openSource" });
  });

  it("does not translate the old query-string addresses", () => {
    expect(at("/?page=work&case=harbor")).toEqual({ kind: "home" });
  });

  it("reads a trailing slash like the path without it", () => {
    expect(at("/work/harbor/")).toEqual({
      kind: "caseStudy",
      caseStudy: 1,
      shot: 0
    });
  });

  it("limits the screenshot to the ones that exist", () => {
    expect(at("/work/harbor?shot=9")).toMatchObject({ shot: 1 });
    expect(at("/work/harbor?shot=0")).toMatchObject({ shot: 0 });
    expect(at("/work/harbor?shot=x")).toMatchObject({ shot: 0 });
  });

  it("names the Page each Location belongs to", () => {
    expect(pageOf(at("/work/harbor"))).toBe(1);
    expect(pageOf(at("/open-source/all"))).toBe(4);
    expect(pageOf(at("/"))).toBe(0);
  });
});

describe("canonical addresses", () => {
  /** The address a visitor's URL is rewritten to on landing. */
  const canonical = (url: string) => nav.href(at(url));

  it.each([
    ["/nowhere", "/"],
    ["/?page=work&case=harbor", "/"],
    ["/home", "/"],
    ["/work/missing", "/work"],
    ["/open-source/missing", "/open-source"],
    ["/about/extra", "/about"],
    ["/work/harbor?shot=9", "/work/harbor?shot=2"],
    ["/work/harbor?shot=0", "/work/harbor"],
    ["/work/harbor?shot=x", "/work/harbor"],
    ["/work/harbor?shot=1", "/work/harbor"],
    ["/work?project=ledger", "/work"],
    ["/work?project=missing", "/work"],
    ["/work/harbor/", "/work/harbor"],
    ["/about?project=harbor", "/about"]
  ])("%s → %s", (url, expected) => {
    expect(canonical(url)).toBe(expected);
  });

  it("leaves a canonical address as it is", () => {
    for (const url of ["/", "/work?project=harbor", "/work/ledger?shot=3"]) {
      expect(canonical(url)).toBe(url);
    }
  });
});

describe("the page a Location is shown on", () => {
  it.each([
    ["/work?project=harbor", "/work"],
    ["/work/harbor?shot=2", "/work/harbor"],
    ["/work/all", "/work/all"],
    ["/open-source/pg-outbox", "/open-source/pg-outbox"],
    ["/about", "/about"]
  ])("%s is canonical at %s", (url, page) => {
    expect(nav.href(documentOf(at(url)))).toBe(page);
  });

  it("is always one of the documents", () => {
    const pages = nav.documents().map(nav.href);
    for (const url of ["/work?project=cadence", "/work/ledger?shot=3"]) {
      expect(pages).toContain(nav.href(documentOf(at(url))));
    }
  });
});

describe("documents", () => {
  it("lists every Location with its own page: Pages, Case studies, Packages and Indexes", () => {
    expect(nav.documents().map(nav.href)).toEqual([
      "/",
      "/work",
      "/work/ledger",
      "/work/harbor",
      "/work/cadence",
      "/work/all",
      "/about",
      "/experience",
      "/open-source",
      "/open-source/swipe-router",
      "/open-source/pg-outbox",
      "/open-source/all",
      "/contact"
    ]);
  });
});

describe("the catalogue", () => {
  it("refuses the Index's slug for a Case study or Package", () => {
    expect(() =>
      createNavigation({
        caseStudies: [{ slug: "all", shots: [] }],
        packages: []
      })
    ).toThrow(/"all"/);
    expect(() =>
      createNavigation({ caseStudies: [], packages: [{ slug: "all" }] })
    ).toThrow(/"all"/);
  });
});

describe("the keyboard", () => {
  it("↑ ↓ always change Page, even with a Case study open", () => {
    expect(press("/work/harbor", "ArrowDown")).toEqual({
      url: "/about",
      history: "push"
    });
    expect(press("/work?project=harbor", "ArrowUp")).toEqual({
      url: "/",
      history: "push"
    });
  });

  it("← → move the Carousel, replacing the history entry", () => {
    expect(press("/work?project=harbor", "ArrowRight")).toEqual({
      url: "/work?project=cadence",
      history: "replace"
    });
    expect(press("/work", "ArrowLeft")).toEqual({
      url: "/work?project=cadence",
      history: "replace"
    });
  });

  it("← → step through Case studies from the first screenshot", () => {
    expect(press("/work/ledger?shot=3", "ArrowRight")).toEqual({
      url: "/work/harbor",
      history: "push"
    });
  });

  it("← → step through Packages, wrapping round", () => {
    expect(press("/open-source/pg-outbox", "ArrowRight")).toEqual({
      url: "/open-source/swipe-router",
      history: "push"
    });
  });

  it("← → change Page where there is nothing to step through", () => {
    expect(press("/about", "ArrowLeft")?.url).toBe("/work");
    expect(press("/contact", "ArrowRight")?.url).toBe("/");
    expect(press("/work/all", "ArrowRight")?.url).toBe("/about");
  });

  it("number keys jump to a Page's main Location", () => {
    expect(press("/work/harbor", "2")?.url).toBe("/work");
    expect(press("/", "5")?.url).toBe("/open-source");
    expect(keyIntent("7")).toBeNull();
    expect(keyIntent("0")).toBeNull();
  });

  it("leaves other keys alone", () => {
    expect(keyIntent("t")).toBeNull();
    expect(keyIntent("Enter")).toBeNull();
  });
});

describe("Esc", () => {
  it("closes a Case study onto its own Carousel slide, wherever it was opened from", () => {
    expect(press("/work/cadence", "Escape")?.url).toBe("/work?project=cadence");
  });

  it("closes the Archive onto the Carousel", () => {
    expect(press("/work/all", "Escape")?.url).toBe("/work");
  });

  it("closes a Package detail or the Package index onto Open source", () => {
    expect(press("/open-source/pg-outbox", "Escape")?.url).toBe("/open-source");
    expect(press("/open-source/all", "Escape")?.url).toBe("/open-source");
  });

  it("does nothing on a Page's main Location", () => {
    expect(press("/about", "Escape")).toBeNull();
    expect(press("/work", "Escape")).toBeNull();
  });
});

describe("opening things", () => {
  it("opens a Case study at its first screenshot", () => {
    expect(
      send("/work?project=harbor", { type: "openCaseStudy", caseStudy: 1 })
    ).toEqual({ url: "/work/harbor", history: "push" });
  });

  it("switches screenshots in place", () => {
    expect(send("/work/ledger", { type: "showShot", shot: 2 })).toEqual({
      url: "/work/ledger?shot=3",
      history: "replace"
    });
    expect(send("/about", { type: "showShot", shot: 2 })).toBeNull();
  });

  it("jumps the Carousel to a slide in place", () => {
    expect(send("/work", { type: "goSlide", project: 2 })).toEqual({
      url: "/work?project=cadence",
      history: "replace"
    });
  });

  it("opens the Archive, the Package index and a Package detail", () => {
    expect(send("/work?project=harbor", { type: "openArchive" })?.url).toBe(
      "/work/all"
    );
    expect(send("/open-source", { type: "openPackageIndex" })?.url).toBe(
      "/open-source/all"
    );
    expect(
      send("/open-source/all", { type: "openPackage", package: 0 })?.url
    ).toBe("/open-source/swipe-router");
  });
});
