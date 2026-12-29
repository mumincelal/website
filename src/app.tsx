import { useCallback, useEffect, useState } from "react";
import { Curtain } from "@/components/curtain";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Texture } from "@/components/texture";
import { keyIntent, type Location, pageOf } from "@/helpers/location.helper";
import { useDocumentMeta } from "@/helpers/meta.helper";
import {
  type Go,
  NAVIGATION,
  useCanonicalUrl,
  useCurrentLocation
} from "@/helpers/navigation.helper";
import { AboutPage } from "@/pages/about";
import { ContactPage } from "@/pages/contact";
import { ExperiencePage } from "@/pages/experience";
import { HomePage } from "@/pages/home";
import { LegalPage } from "@/pages/legal";
import { OpenSourcePage } from "@/pages/open-source";
import { PackageDetailPage } from "@/pages/open-source/package";
import { PackageIndexPage } from "@/pages/open-source/packages";
import { WorkPage } from "@/pages/work";
import { ArchivePage } from "@/pages/work/archive";
import { CaseStudyPage } from "@/pages/work/case-study";

type Theme = "dark" | "light";

const INTRO_KEY = "mc-intro";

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

export function App() {
  useCanonicalUrl();
  const { location, go } = useCurrentLocation();
  useDocumentMeta(location);
  const [theme, setTheme] = useState<Theme>("light");
  const [dir, setDir] = useState<1 | -1>(1);
  const [intro, setIntro] = useState(
    // The app stores link straight to the Legal documents, so those open without the overture.
    () => location.kind !== "legal" && shouldPlayIntro()
  );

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
      // A key that leads nowhere from here keeps its browser meaning: arrows scroll a Legal document.
      if (!intent || !NAVIGATION.move(location, intent)) {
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
  }, [location, go, toggleTheme]);

  const active = pageOf(location);

  return (
    <div className="fixed inset-0 grid grid-rows-[64px_1fr_52px] [@media(max-height:500px)]:grid-rows-[48px_1fr_40px] overflow-hidden bg-background font-sans text-foreground">
      <Header active={active} theme={theme} onToggleTheme={toggleTheme} />

      <main className="relative z-2 min-h-0 overflow-hidden">
        <LocationView location={location} go={go} dir={dir} setDir={setDir} />
      </main>

      <Footer active={active} />

      <Texture />
      {intro && <Curtain onDone={() => setIntro(false)} />}
    </div>
  );
}

/** Links inside the pages move by themselves (MoveLink); only slide and screenshot state is wired here. */
function LocationView({
  location,
  go,
  dir,
  setDir
}: {
  location: Location;
  go: Go;
  dir: 1 | -1;
  setDir: (d: 1 | -1) => void;
}) {
  switch (location.kind) {
    case "home":
      return <HomePage />;
    case "carousel":
      return (
        <WorkPage
          index={location.project}
          dir={dir}
          onStep={(by) => {
            setDir(by);
            go({ type: "step", by });
          }}
          onGo={(project) => {
            setDir(project >= location.project ? 1 : -1);
            go({ type: "goSlide", project });
          }}
        />
      );
    case "archive":
      return <ArchivePage />;
    case "caseStudy":
      return (
        <CaseStudyPage
          index={location.caseStudy}
          shot={location.shot}
          onShot={(shot) => go({ type: "showShot", shot })}
        />
      );
    case "about":
      return <AboutPage />;
    case "experience":
      return <ExperiencePage />;
    case "openSource":
      return <OpenSourcePage />;
    case "packageIndex":
      return <PackageIndexPage />;
    case "packageDetail":
      return <PackageDetailPage index={location.package} />;
    case "contact":
      return <ContactPage />;
    case "legal":
      return <LegalPage document={location.document} />;
  }
}
