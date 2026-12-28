# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, served equally by one site:

- **Hiring teams**: recruiters, hiring managers and engineers assessing Mümin Celal Pinar for a full-time role.
- **Freelance clients**: founders and product leads deciding whether to hire him for an engagement.

Both arrive to judge one person's work quickly. For both, success is the same: they leave convinced and get in touch.

## Product Purpose

A personal portfolio for Mümin Celal Pinar, software engineer. It presents the Projects he built (each as a Case study or an Archive row), the open-source Packages he maintains, his Experience, and how to contact him. It succeeds when a visitor from either audience can assess his range in minutes, and then makes contact.

## Positioning

One engineer who covers the whole stretch that other portfolios split across several people:

- **Design and build**: designs the interface and ships it, end to end.
- **Performance**: fast front-ends with measurable results.
- **Systems**: design systems and platforms that teams keep maintaining after he leaves.

The site has to show all four as one practice, not as four separate claims.

## Operating Context

- Visitors reach any page directly from a shared link, a LinkedIn or GitHub profile, a search engine or an AI answer engine. Every Location has its own path, and each page is prerendered with its own title and description.
- The site is a set of full-screen Pages shown one at a time (Home, Work, About, Experience, Open source, Contact), not one long scroll. Below 860px each page scrolls its own content.
- Navigation works by the header nav, the keyboard (`1`–`6`, arrow keys, `Esc`), swipe on the Work Carousel, and the browser's Back and Forward buttons.

## Capabilities and Constraints

- The domain vocabulary is binding and defined in `GLOSSARY.md`: Page, Location, Index, Carousel, Project, Case study, Archive, Kind, Tagline, Package, Package detail, Experience, Role.
- All copy lives in Markdown under `src/content/`; layout code holds no copy.
- Stack and hosting are already decided: Vite, React, TypeScript, Tailwind CSS v4, shadcn/ui on Base UI, Motion, react-router. It's served as static files by nginx on a VPS (`docs/adr/0001-path-urls-prerendered-without-ssr.md`).
- There's a dark and light theme toggle (`T`). The OS reduce-motion setting is honoured.
- **Open:** the real content to replace every placeholder (see Evidence on Hand).

## Brand Commitments

- Name: Mümin Celal Pinar. Role line: Software Engineer.
- Domain: mumincelal.com. Handle `mumincelal` on GitHub and LinkedIn. Contact email: mumincelalpinar@gmail.com.

## Evidence on Hand

**None of the portfolio content is real yet.** Everything in `src/content/` beyond the identity above is placeholder text from the design prototype:

- the Roles (Brightline Labs, Cartogram, Meridian Group)
- the Case studies (Ledger, Harbor, Cadence, Field Notes), their clients and every metric in them
- the Archive rows
- the Packages and their star, fork and licence figures
- the About columns and statement
- the Home facts (location, availability), the marquee and the résumé link

Future work must not present any of it as fact, quote it as proof, or invent replacements. Screenshots are abstract sketches until real images exist (`README.md`, "Placeholders still to replace").

## Product Principles

1. **Real work is the proof.** The site claims only what a Case study, a Role or a Package can back up. Until real content arrives, placeholders stay clearly placeholders.
2. **One practice, not four skills.** Design, build, performance and systems show up together in every Case study, not as separate sections.
3. **Every page stands alone.** Any Location can be someone's first and only view, so each one has to carry its own context and a way to make contact.
4. **The site demonstrates what it claims.** It has to be fast, durable and accessible itself, because it's the first sample of the work.

## Accessibility & Inclusion

The site is fully usable by keyboard, honours reduced motion, and offers both a dark and a light theme. No formal standard has been chosen yet.
