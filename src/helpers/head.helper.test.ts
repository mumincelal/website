import { describe, expect, it } from "vitest";
import { type HeadContent, headFor } from "@/helpers/head.helper";
import type { Location } from "@/helpers/location.helper";

const content: HeadContent = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  seo: { title: "Ada Lovelace — Engineer", description: "Home description." },
  caseStudies: [
    {
      title: "Ledger",
      tagline: "Books that balance",
      summary: "Ledger summary."
    },
    { title: "Harbor", tagline: "Ships on time", summary: "Harbor summary." }
  ],
  packages: [{ name: "pg-outbox", summary: "Outbox summary." }],
  about: ["First column.", "Second column."],
  experience: [
    { title: "Engineer · Analytical", when: "1843–" },
    { title: "Writer", when: "1840" }
  ]
};

describe("the head of each page", () => {
  it.each<[Location, string, string]>([
    [{ kind: "home" }, "Ada Lovelace — Engineer", "Home description."],
    [
      { kind: "carousel", project: 1 },
      "Work — Ada Lovelace",
      "Selected case studies by Ada Lovelace: Ledger, Harbor."
    ],
    [
      { kind: "archive" },
      "All works — Ada Lovelace",
      "Every project by Ada Lovelace, newest first."
    ],
    [
      { kind: "caseStudy", caseStudy: 1, shot: 0 },
      "Harbor: Ships on time — Ada Lovelace",
      "Harbor summary."
    ],
    [{ kind: "about" }, "About — Ada Lovelace", "First column. Second column."],
    [
      { kind: "experience" },
      "Experience — Ada Lovelace",
      "Engineer · Analytical (1843–); Writer (1840)."
    ],
    [
      { kind: "openSource" },
      "Open source — Ada Lovelace",
      "Open-source packages by Ada Lovelace: pg-outbox."
    ],
    [
      { kind: "packageIndex" },
      "All packages — Ada Lovelace",
      "Open-source packages by Ada Lovelace."
    ],
    [
      { kind: "packageDetail", package: 0 },
      "pg-outbox · Open source — Ada Lovelace",
      "Outbox summary."
    ],
    [
      { kind: "contact" },
      "Contact — Ada Lovelace",
      "Get in touch with Ada Lovelace: ada@example.com."
    ]
  ])("%o", (location, title, description) => {
    expect(headFor(location, content)).toEqual({ title, description });
  });
});
