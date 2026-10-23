# Path URLs, prerendered without SSR

Every Location has a path (`/work/harbor`, `/open-source/all`), and the pure Location module (`location.helper.ts`) is still the only code that knows what a URL means: it exports the path patterns, reads a URL into a Location and writes a Location's canonical href. react-router runs in data mode as a thin layer. It builds its route tree from those patterns and navigates where `move()` says, but it never parses params itself. Real pages, with search engines and social previews seeing each page's own head, are delivered by having the existing `seo` Vite plugin write one HTML file per page with that page's head and the site-wide static fallback body. React doesn't render on the server. Old `?page=…` links are deliberately not redirected: they land on Home.

## Considered Options

- **Query-string URLs synced by nuqs** (the previous design): one HTML file means one head for every Location until JavaScript runs, and the addresses aren't readable.
- **react-router framework mode with built-in prerender**: real server-rendered HTML, but it takes over `index.html`, the build output and the entry files, makes every page SSR-safe (the intro Curtain and theme read `sessionStorage` and `document`), and replaces the `seo` plugin. That's too much churn for a site whose fallback body already serves crawlers.
- **SPA rewrite fallback** (one `index.html`, with the server rewriting every path to it): no per-page head, and it depends on host-specific rewrite rules.

## Consequences

- `all` is the Index's path segment, so no Case study or Package may use it as a slug. Creating the navigation throws, and the build fails.
- The route element is chosen from the Location, not from the matched route: `/work/missing` matches the Case study pattern but reads as the Carousel.
