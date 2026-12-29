# Mümin Celal Pinar — Portfolio

A full-screen, no-scroll portfolio built with **Vite + React + TypeScript**, styled with **Tailwind CSS v4** and **shadcn/ui** on **Base UI** primitives, animated with **Motion**. All copy lives in **Markdown** files under [`src/content/`](src/content).

It implements a Claude Design prototype. The original handoff bundle (prototype HTML, design transcripts and screenshots) is in this repository's first commit.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build → build/
npm run preview   # serve the build
npm run test      # Vitest: the Location and head modules
```

## Navigation

Six pages, one at a time: Home, Work, About, Experience, Open source, Contact. The domain vocabulary (Project, Case study, Archive, Package, Role…) is defined in [`GLOSSARY.md`](GLOSSARY.md).

| Input               | Action                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------- |
| Header nav, `1`–`6` | Jump to a page                                                                               |
| `↑` `↓`             | Previous / next page, always                                                                 |
| `←` `→`             | Move the Work carousel, or step through a case study or package; on other pages, change page |
| `Esc`               | Leave a case study, package, or index (a case study closes onto its own carousel slide)      |
| `T`                 | Toggle dark / light                                                                          |
| Swipe (touch)       | Move the Work carousel                                                                       |

### URLs

Every Location (the Page plus whatever is open inside it) has its own path. `src/helpers/location.helper.ts` is the one place that reads and writes it and decides where each key, click and swipe leads. [react-router](https://reactrouter.com) only keeps the URL and history in sync with the browser. It has one catch-all route (`src/main.tsx`) and a hook in `src/helpers/navigation.helper.ts`. Links are `MoveLink`s that take an intent, so a link and its keyboard shortcut always lead to the same place. Links can be shared or bookmarked, and the browser's Back and Forward buttons move between Locations. The reasoning is recorded in [`docs/adr/0001-path-urls-prerendered-without-ssr.md`](docs/adr/0001-path-urls-prerendered-without-ssr.md).

| URL                                   | Screen                          |
| ------------------------------------- | ------------------------------- |
| `/`                                   | Home                            |
| `/about` · `/experience` · `/contact` | That page                       |
| `/work?project=innova-website`        | Work carousel on Innova Website |
| `/work/all`                           | Archive ("All works")           |
| `/work/innova-website`                | Innova Website case study       |
| `/open-source`                        | Open source                     |
| `/open-source/all`                    | All packages                    |
| `/open-source/ngx-org-chart`          | Package detail                  |
| `/privacy` · `/terms`                 | Legal documents for the apps    |

Slugs are the content file names without their number prefix (`03-innova-website.md` → `innova-website`). `all` is reserved for the two indexes, so the build fails if a case study or package uses it. Default values are left out of the URL. Unknown values fall back to the page's main screen, and `shot` is limited to the screenshots that exist. The old `?page=…` addresses are not translated: they open Home. Whatever address a visitor lands on is rewritten in place to the canonical address of what it shows (`/work/missing` → `/work`, `?shot=9` → the last screenshot, a trailing slash dropped), so the address bar never shows a dead link. Changing page or opening and closing a detail view adds a history entry. Moving the carousel or switching screenshot tabs replaces the current entry instead. The theme is a preference, not a page, so it stays out of the URL.

### Legal documents

`/privacy` and `/terms` are the addresses to give the App Store, Google Play and the apps themselves. They sit outside the header nav, so nothing on the other pages links to them, but they are in `sitemap.xml`. They open without the intro, scroll at every screen size, and leave the arrow keys to the browser; `Esc` goes to Home.

The privacy policy states the defaults for every app, then what each app does, then what this site does. **When an app or the site changes how it stores or sends data, or a new app is released, update `src/content/legal/` and the `updated` date.**

### Serving

The build prerenders one HTML file per page: `build/index.html`, then `build/<path>/index.html` for each Page, case study, package, the two indexes and the legal documents (the same list as `sitemap.xml`). Each file carries that page's own title, description, canonical and social tags, written by `src/helpers/head.helper.ts`, the same module the app uses to update the tab as the visitor moves. The JSON-LD graph and the static fallback body are site-wide and identical in every file, except that a legal document's fallback body is its own text, so a store check that doesn't run JavaScript still finds it. React doesn't render on the server. `build/404.html` is Home's copy marked `noindex`.

The site runs on a VPS behind nginx. [`deploy/nginx.conf`](deploy/nginx.conf) serves `build/`:

- `/work/alter` serves `work/alter/index.html` with no redirect.
- A trailing slash gets a 301 to the path without it.
- Any path with no file returns `404.html` with status 404. The app still boots there and rewrites the address to its fallback.

`npm run preview` falls back to `index.html` for every path instead, so locally only the client-side title is per page.

Below 860px, screens stop being fixed frames and scroll their own content. The carousel stacks, and the nav collapses to numerals with only the active page labelled. Below 680px, the secondary columns step aside. `prefers-reduced-motion` removes all movement and keeps only fades.

## Editing content

Each file is YAML front matter plus an optional body. The body is a paragraph rendered as inline Markdown, so **bold**, _italic_ and [links](#) work. The legal documents are the exception: their body is full Markdown, with headings and lists. The files are parsed at build time by a small Vite plugin in `vite.config.ts`, so no Markdown or YAML parser ships to the browser.

| File                                   | Drives                                                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `src/content/site.md`                  | Name, role, email, the Home page (body = intro paragraph), footer marquee, Contact links                   |
| `src/content/about.md`                 | About page (body = the large statement)                                                                    |
| `src/content/experience.md`            | Experience: one row per role                                                                               |
| `src/content/archive.md`               | Every project: title, year and kind. "All works" index. Set `case: <slug>` to link a row to its case study |
| `src/content/case-studies/NN-slug.md`  | One carousel slide and case study per file (body = summary)                                                |
| `src/content/packages/NN-slug.md`      | One open-source card and detail page per file (body = summary)                                             |
| `src/content/legal/{privacy,terms}.md` | Legal documents for the mobile apps (body = the full text)                                                 |

The numeric filename prefix sets the order. The slug is the filename without it, so `03-cadence.md` has the slug `cadence`.

**Adding a project:** add a row to `archive.md`. To give it a case study, create `src/content/case-studies/05-something.md` with the same fields as an existing one and set `case: something` on the row. The case study takes its title, year and kind from that row. The carousel, dots, counters, case study and prev/next all pick it up. The build fails if a case study has no row, or a row links to a case study that doesn't exist.

**Adding a package:** create `src/content/packages/04-name.md`. Cards show the first six. Every package is listed in the "All packages" index, which splits into two columns past ten.

## Structure

```
components.json           shadcn/ui config (base-nova style = Base UI, CSS variables, @/ alias)
GLOSSARY.md               Domain glossary: the words used for pages, projects and packages
docs/adr/                 Architecture decisions
deploy/nginx.conf         Production web server config for build/
src/
  content/                Markdown content (see above)
  main.tsx                Entry: mounts the router (one catch-all route) and loads the global styles
  app.tsx                 Location → page switch, keyboard shortcuts, theme, intro curtain
  pages/                  One folder per page; a page's index and detail views sit inside it
    home/                 01 Home
    work/                 02 Work carousel
      archive/            02 All works (the Archive)
      case-study/         02 Case study
    about/                03 About
    experience/           04 Experience
    open-source/          05 Open source cards
      packages/           05 All packages index
      package/            05 Package detail
    contact/              06 Contact
    legal/                Privacy policy and terms, outside the page order
  components/             Shared pieces: header, footer, curtain, texture, primitives
    ui/                   shadcn components on Base UI: button, card, tabs, separator
  styles/globals.css      Tailwind entry: theme tokens, motion travel variables, custom utilities
  lib/utils.ts            cn() — clsx + tailwind-merge
  helpers/
    content.helper.ts     Typed access to the parsed Markdown content
    nav.helper.ts         Page labels and URL slugs
    location.helper.ts    Location: URL ⇄ Location, moves, keyboard map (pure; tested)
    navigation.helper.ts  React hook that syncs the Location with the URL through react-router
    archive.helper.ts     Links each case study to the Archive row that owns its Project
    head.helper.ts        Title and description per Location, shared with the build (pure; tested)
    meta.helper.ts        Keeps the tab title, description, canonical and social tags in step
    motion.helper.ts      Motion presets: one easing curve, shared durations
```

All file names under `src/` are kebab-case. Components are imported through the `@/` alias, for example `@/pages/work/case-study` or `@/components/ui/button`.

## Styling

The design tokens are mapped onto **shadcn's CSS variables** in `src/styles/globals.css`. Light values are on `:root` and dark values on `.dark`. Light is the default, and `T` toggles `class="dark"` on `<html>`.

| Design role      | shadcn variable                 | Tailwind class                     |
| ---------------- | ------------------------------- | ---------------------------------- |
| Ground / text    | `--background` / `--foreground` | `bg-background`, `text-foreground` |
| Accent `#FC7A1E` | `--primary`                     | `text-primary`, `bg-primary`       |
| Panels, tiles    | `--card`                        | `bg-card`                          |
| Hover surface    | `--accent`                      | `hover:bg-accent`                  |
| Labels ("dim")   | `--muted-foreground`            | `text-muted-foreground`            |
| Hairlines        | `--border`                      | `border` (the default colour)      |
| Secondary copy   | `--fg2`                         | `text-fg2`                         |
| Faintest labels  | `--faint`                       | `text-faint`                       |
| Sketch fills     | `--stripe`                      | `bg-stripe`                        |

`--radius` is `0`, so shadcn components keep the design's square edges.

- **Breakpoints** come from the design and are mobile-first: base styles are for phones, `sm:` is ≥ 680px and `md:` is ≥ 860px (desktop, fixed frames).
- **Motion:** all animation runs on [Motion](https://motion.dev) (`motion/react`). Presets in `src/helpers/motion.helper.ts` (`fade`, `rise`, `wipe`, `maskUp`, `slideIn`, `roll`, `loop`) share one easing curve and duration scale: spread one onto a motion element, `<motion.div {...rise(0.28)} />`. Travel distances read the `--travel-x` / `--travel-y` CSS variables, which shrink below 860px. Base UI parts animate through their `render` prop (`<Separator render={<motion.div {...wipe()} />} />`). The carousel swipe uses Motion `drag`. `MotionConfig reducedMotion="user"` honours the OS setting: no movement, fades only, and the endless loops hold still. CSS keeps only simple hover transitions.
- **Custom utilities:** `mono-label`, `mono-eyebrow`, `text-outline` (ghost numerals) and `no-scrollbar`.
- **shadcn components** are built on [Base UI](https://base-ui.com) (`@base-ui/react`), not Radix. They were added as source and adapted to the design:
  - Button has `outline`, `line` and `ghost` variants, plus `none` and `lg` sizes.
  - Card takes Base UI's `render` prop, so a whole repo card can be a `<button>`: `<Card render={<button />}>`.
  - Tabs has a `line` variant, used for the case-study screenshot tabs. The active tab is styled through Base UI's `data-active` attribute.
- **Adding components:** run `npx shadcn@latest add <component>` (for example `dialog` or `tooltip`).

## Placeholders still to replace

- Alter still draws an abstract sketch; the other case studies have real screenshots. To replace it, put images in `public/screenshots/` and list them under `shots` as `{ label, src }`, as in `03-innova-website.md`.
- Package stars, forks and activity are a dated snapshot in `src/content/packages/`. Update them by hand; a zero star or fork count is not shown.
- The "GH" mark on repo cards is typographic. Use the official GitHub mark if you want the real logo.
