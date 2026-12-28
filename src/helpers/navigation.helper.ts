import { useCallback, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { CASE_STUDIES, PACKAGES } from "@/helpers/content.helper";
import {
  createNavigation,
  type Intent,
  type Move
} from "@/helpers/location.helper";

/** The site's navigation over the Case studies and Packages in src/content. */
export const NAVIGATION = createNavigation({
  caseStudies: CASE_STUDIES,
  packages: PACKAGES
});

/** Props for a react-router `<Link>`: where a move leads and whether it replaces history. */
interface LinkTarget {
  to: string;
  replace: boolean;
}

const targetOf = (next: Move): LinkTarget => ({
  to: NAVIGATION.href(next.location),
  replace: next.history === "replace"
});

/**
 * The router's URL read through the Location module: the current Location, and two ways to move.
 * `go` for keys, swipes and buttons, `linkTo` for links. Both follow `move()`, so they never drift.
 */
export function useCurrentLocation() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const location = useMemo(
    () => NAVIGATION.fromUrl(pathname, search),
    [pathname, search]
  );

  const linkTo = useCallback(
    // An intent that does nothing here links to where the visitor already is.
    (intent: Intent): LinkTarget =>
      targetOf(
        NAVIGATION.move(location, intent) ?? { location, history: "replace" }
      ),
    [location]
  );

  const go = useCallback(
    (intent: Intent) => {
      const next = NAVIGATION.move(location, intent);
      if (next) {
        const { to, replace } = targetOf(next);
        navigate(to, { replace });
      }
    },
    [location, navigate]
  );

  return { location, go, linkTo };
}

/**
 * Whatever URL the visitor lands on is rewritten to the one the Location writes back, in place:
 * unknown paths and slugs, an out-of-range screenshot, default values, a trailing slash.
 * Called once, by the app.
 */
export function useCanonicalUrl() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const here = pathname + search;
  const canonical = NAVIGATION.href(NAVIGATION.fromUrl(pathname, search));
  useEffect(() => {
    if (here !== canonical) {
      navigate(canonical, { replace: true });
    }
  }, [here, canonical, navigate]);
}

export type Go = ReturnType<typeof useCurrentLocation>["go"];
