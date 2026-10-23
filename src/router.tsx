import type { ComponentType } from "react";
import { createBrowserRouter, useOutletContext } from "react-router";
import { App, type Shell } from "@/app";
import { type Location, PATHS } from "@/helpers/location.helper";
import type { LinkTo } from "@/helpers/navigation.helper";
import { AboutPage } from "@/pages/about";
import { ContactPage } from "@/pages/contact";
import { ExperiencePage } from "@/pages/experience";
import { HomePage } from "@/pages/home";
import { OpenSourcePage } from "@/pages/open-source";
import { PackageDetailPage } from "@/pages/open-source/package";
import { PackageIndexPage } from "@/pages/open-source/packages";
import { WorkPage } from "@/pages/work";
import { ArchivePage } from "@/pages/work/archive";
import { CaseStudyPage } from "@/pages/work/case-study";

type Kind = Location["kind"];

/** A route element's props: the layout's Shell, with the Location narrowed to its kind. */
type ViewProps<K extends Kind> = Omit<Shell, "location"> & {
  location: Extract<Location, { kind: K }>;
};

const openCaseStudy = (linkTo: LinkTo) => (caseStudy: number) =>
  linkTo({ type: "openCaseStudy", caseStudy });
const openPackage = (linkTo: LinkTo) => (pkg: number) =>
  linkTo({ type: "openPackage", package: pkg });
const step = (linkTo: LinkTo) => (by: 1 | -1) => linkTo({ type: "step", by });

/** The element for each kind of Location. */
const VIEWS: { [K in Kind]: ComponentType<ViewProps<K>> } = {
  home: HomePage,
  carousel: ({ location, go, linkTo, dir, setDir }) => (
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
      openTo={openCaseStudy(linkTo)}
      allTo={linkTo({ type: "openArchive" })}
    />
  ),
  archive: ({ linkTo }) => (
    <ArchivePage
      openTo={openCaseStudy(linkTo)}
      closeTo={linkTo({ type: "close" })}
    />
  ),
  caseStudy: ({ location, go, linkTo }) => (
    <CaseStudyPage
      index={location.caseStudy}
      shot={location.shot}
      onShot={(shot) => go({ type: "showShot", shot })}
      stepTo={step(linkTo)}
      closeTo={linkTo({ type: "close" })}
    />
  ),
  about: AboutPage,
  experience: ExperiencePage,
  openSource: ({ linkTo }) => (
    <OpenSourcePage
      openTo={openPackage(linkTo)}
      allTo={linkTo({ type: "openPackageIndex" })}
    />
  ),
  packageIndex: ({ linkTo }) => (
    <PackageIndexPage
      openTo={openPackage(linkTo)}
      closeTo={linkTo({ type: "close" })}
    />
  ),
  packageDetail: ({ location, linkTo }) => (
    <PackageDetailPage
      index={location.package}
      stepTo={step(linkTo)}
      closeTo={linkTo({ type: "close" })}
    />
  ),
  contact: ContactPage
};

/**
 * Renders the current Location. The Location module has the last word over the matched route:
 * `/work/missing` matches the Case study pattern but reads as the Carousel, so the element is
 * chosen by the Location, not by the route.
 */
function LocationView() {
  const shell = useOutletContext<Shell>();
  const View = VIEWS[shell.location.kind] as ComponentType<Shell>;
  return <View {...shell} />;
}

const KINDS = Object.keys(PATHS) as Kind[];

/** One route per kind of Location, from the patterns in location.helper.ts, inside the layout. */
export const router = createBrowserRouter([
  {
    path: PATHS.home,
    element: <App />,
    children: [
      ...KINDS.filter((kind) => kind !== "home").map((kind) => ({
        path: PATHS[kind],
        element: <LocationView />
      })),
      { index: true, element: <LocationView /> },
      // Unknown paths still render: the Location module reads them as a fallback.
      { path: "*", element: <LocationView /> }
    ]
  }
]);
