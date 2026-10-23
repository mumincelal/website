import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router";
import { Curtain } from "@/components/curtain";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Texture } from "@/components/texture";
import { keyIntent, type Location, pageOf } from "@/helpers/location.helper";
import { useDocumentMeta } from "@/helpers/meta.helper";
import {
  type Go,
  type LinkTo,
  useCurrentLocation
} from "@/helpers/navigation.helper";

type Theme = "dark" | "light";

/** What the layout hands each route element through the outlet. */
export interface Shell {
  location: Location;
  go: Go;
  linkTo: LinkTo;
  /** The side the Carousel animates in from. */
  dir: 1 | -1;
  setDir: (d: 1 | -1) => void;
}

const INTRO_KEY = "nk-intro";

/** The overture plays once per browser session so it never taxes navigation. */
function shouldPlayIntro(): boolean {
  try {
    if (sessionStorage.getItem(INTRO_KEY) === "1") {
      return false;
    }
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    /* storage blocked: play it */
  }
  return true;
}

/** The root route: everything that stays put while the Location changes. */
export function App() {
  const { location, go, linkTo } = useCurrentLocation();
  useDocumentMeta(location);
  const [theme, setTheme] = useState<Theme>("dark");
  const [dir, setDir] = useState<1 | -1>(1);
  const [intro, setIntro] = useState(shouldPlayIntro);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0F0F0F" : "#FAFAFA");
  }, [theme]);

  const toggleTheme = useCallback(
    () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    []
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      if (e.key === "t" || e.key === "T") {
        return toggleTheme();
      }
      const intent = keyIntent(e.key);
      if (!intent) {
        return;
      }
      const arrow = intent.type === "step" || intent.type === "stepPage";
      // Arrow keys inside a focused tab list belong to the tabs.
      if (
        arrow &&
        (e.target as Element | null)?.closest?.('[role="tablist"]')
      ) {
        return;
      }
      if (arrow) {
        e.preventDefault();
      }
      // The carousel animates in from the side it came from.
      if (intent.type === "step") {
        setDir(intent.by);
      }
      go(intent);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, toggleTheme]);

  const active = pageOf(location);

  return (
    <div className="fixed inset-0 grid grid-rows-[64px_1fr_52px] [@media(max-height:500px)]:grid-rows-[48px_1fr_40px] overflow-hidden bg-background font-sans text-foreground">
      <Header
        active={active}
        pageLink={(page) => linkTo({ type: "jump", page })}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="relative z-2 min-h-0 overflow-hidden">
        <Outlet
          context={{ location, go, linkTo, dir, setDir } satisfies Shell}
        />
      </main>

      <Footer active={active} />

      <Texture />
      {intro && <Curtain onDone={() => setIntro(false)} />}
    </div>
  );
}
