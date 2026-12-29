# Path URLs, prerendered without SSR

Every Location has a path (`/work/harbor`, `/open-source/all`). The pure Location module (`location.helper.ts`) is still the only code that knows what a URL means: it reads a URL into a Location, writes a Location's canonical href, and decides every move. react-router only keeps the URL and the history. It has one catch-all route, never parses params, and navigates where `move()` says. Real pages, with search engines and social previews seeing each page's own head, come from the existing `seo` Vite plugin: it writes one HTML file per page with that page's head and the site-wide static fallback body. React doesn't render on the server. Old `?page=…` links are deliberately not redirected: they land on Home.

## Considered Options

- **Query-string URLs synced by nuqs** (the previous design): one HTML file means one head for every Location until JavaScript runs, and the addresses aren't readable.
- **A route tree with one route per kind of Location**: tried first and dropped. The Location module has to have the last word anyway, because `/work/missing` matches the Case study pattern but shows the Carousel. Every route rendered the same element, and link targets had to be passed down through the outlet into every page. That was ceremony with no behaviour behind it.
- **react-router framework mode with built-in prerender**: real server-rendered HTML, but it takes over `index.html`, the build output and the entry files, makes every page SSR-safe (the intro Curtain and theme read `sessionStorage` and `document`), and replaces the `seo` plugin. That's too much churn for a site whose fallback body already serves crawlers.
- **SPA rewrite fallback** (one `index.html`, with the server rewriting every path to it): no per-page head, and it depends on host-specific rewrite rules.

## Consequences

- A Legal document (`/privacy`, `/terms`) is the one exception to the site-wide fallback body: its file carries its own text, because app-store checks may not run JavaScript.
- `all` is the Index's path segment, so no Case study or Package may use it as a slug. Creating the navigation throws, and the build fails.
- Links (`MoveLink`) take an intent rather than an address, and ask `move()` where it leads from the current Location. A link and its keyboard shortcut can't disagree.
