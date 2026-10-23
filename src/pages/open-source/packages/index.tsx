import { motion } from "motion/react";
import { Link } from "react-router";
import {
  BackLink,
  GUTTER,
  INDEX_ROW,
  IndexTitle,
  Screen
} from "@/components/primitives";
import { PACKAGES, pad } from "@/helpers/content.helper";
import { fade } from "@/helpers/motion.helper";
import type { LinkTarget } from "@/helpers/navigation.helper";
import { cn } from "@/lib/utils";

interface Props {
  openTo: (i: number) => LinkTarget;
  closeTo: LinkTarget;
}

export function PackageIndexPage({ openTo, closeTo }: Props) {
  return (
    <Screen
      aria-label="All packages"
      className={cn(
        "grid grid-cols-1 content-start gap-index pt-screen-y pb-screen-end md:grid-rows-[auto_1fr] md:content-normal",
        GUTTER
      )}>
      <motion.div
        {...fade()}
        className="flex items-center justify-between gap-6">
        <div className="flex flex-wrap items-baseline gap-x-4.5 gap-y-1.5">
          <IndexTitle>All packages</IndexTitle>
          <span className="mono-label hidden sm:inline">
            {pad(PACKAGES.length)} public · MIT unless noted
          </span>
        </div>
        <BackLink label="Open source" to={closeTo} />
      </motion.div>

      {/* Past ten entries the index splits into two columns. */}
      <div
        className={cn(
          "grid grid-cols-1 content-start gap-x-[clamp(20px,3vw,48px)] md:min-h-0 md:overflow-y-auto",
          PACKAGES.length > 10 && "sm:grid-cols-2"
        )}>
        {PACKAGES.map((r, i) => (
          <Link
            key={r.slug}
            {...openTo(i)}
            className={cn(
              INDEX_ROW,
              "py-[clamp(3px,0.8vh,11px)]",
              "grid-cols-[30px_minmax(0,1fr)_auto] sm:grid-cols-[clamp(26px,3.5vw,44px)_minmax(0,1.1fr)_minmax(0,1.4fr)_clamp(80px,8vw,104px)_clamp(76px,8vw,104px)]"
            )}>
            <span className="font-mono text-label tracking-widest text-faint">
              {pad(i + 1)}
            </span>
            <span className="truncate font-mono text-[clamp(13px,1.9vh,22px)] font-bold tracking-title text-foreground">
              {r.name}
            </span>
            <span className="hidden truncate text-meta text-muted-foreground sm:block">
              {r.summaryText.split(/[.,]/)[0]}
            </span>
            <span className="font-mono text-label tracking-label whitespace-nowrap text-primary uppercase">
              {r.stars} stars
            </span>
            <span className="hidden text-right font-mono text-tag tracking-label whitespace-nowrap text-faint uppercase sm:block">
              {r.license}
            </span>
          </Link>
        ))}
      </div>
    </Screen>
  );
}
