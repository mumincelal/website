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
export interface LinkTarget {
  to: string;
  replace: boolean;
}

const targetOf = (next: Move): LinkTarget => ({
  to: NAVIGATION.href(next.location),
  replace: next.history === "replace"
});

/**
 * Syncs the router's URL with the Location module: the current Location, and two ways to move:
 * `go` for keys, swipes and buttons, `linkTo` for links. Both follow `move()`, so they never drift.
 * Called once, by the layout route; route elements get all three through the outlet.
 */
export function useCurrentLocation() {
  // The path is read by the Location module, never by route params, so there is one reader.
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

  // Whatever URL the visitor lands on is rewritten to the one the Location writes back, in place:
  // unknown paths and slugs, an out-of-range screenshot, default values, a trailing slash.
  const here = pathname + search;
  const canonical = NAVIGATION.href(location);
  useEffect(() => {
    if (here !== canonical) {
      navigate(canonical, { replace: true });
    }
  }, [here, canonical, navigate]);

  return { location, go, linkTo };
}

export type Go = ReturnType<typeof useCurrentLocation>["go"];
export type LinkTo = ReturnType<typeof useCurrentLocation>["linkTo"];
