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
- The Legal documents (`/privacy`, `/terms`) cover the mobile apps, and the app stores link to them. The privacy policy also covers this site: no cookies, no analytics, nothing loaded from other companies. Both have to match what the apps and the site really do, and their addresses must not change.
- All copy lives in Markdown under `src/content/`; layout code holds no copy.
- Stack and hosting are already decided: Vite, React, TypeScript, Tailwind CSS v4, shadcn/ui on Base UI, Motion, react-router. It's served as static files by nginx on a VPS (`docs/adr/0001-path-urls-prerendered-without-ssr.md`).
- There's a dark and light theme toggle (`T`). The OS reduce-motion setting is honoured.
- **Open:** real screenshots for Alter, and the Projects' years and live URLs (see Evidence on Hand).

## Brand Commitments

- Name: Mümin Celal Pinar. Role line: Software Engineer.
- Domain: mumincelal.com. Handle `mumincelal` on GitHub and LinkedIn. Contact email: mumincelalpinar@gmail.com.

## Evidence on Hand

**From the résumé (December 2026), and real:** the Roles and their metrics, the four Projects and their stacks, the About columns, and the Home facts and marquee.

**Not on the résumé, so left out rather than guessed:** the Projects' years and live URLs, and the client of Alter. (Syntonym, the client of both AI Projects, was confirmed separately.) Those fields are optional, and the pages skip them until they are known.

**From GitHub (29 December 2026), and real:** the Packages and their star, fork, licence and activity figures. They are a snapshot, so they go stale.

**From Raf's source code (30 December 2026), and real:** what the privacy policy says about Raf. Check it again whenever the app changes how it stores or sends data.

**The résumé itself** is served from `public/resume.pdf`.

Future work must not invent facts to fill the gaps. Alter's screenshot is an abstract sketch until a real image exists (`README.md`, "Placeholders still to replace").

## Product Principles

1. **Real work is the proof.** The site claims only what a Case study, a Role or a Package can back up. Until real content arrives, placeholders stay clearly placeholders.
2. **One practice, not four skills.** Design, build, performance and systems show up together in every Case study, not as separate sections.
3. **Every page stands alone.** Any Location can be someone's first and only view, so each one has to carry its own context and a way to make contact.
4. **The site demonstrates what it claims.** It has to be fast, durable and accessible itself, because it's the first sample of the work.

## Accessibility & Inclusion

The site is fully usable by keyboard, honours reduced motion, and offers both a dark and a light theme. No formal standard has been chosen yet.
