import { motion } from "motion/react";
import type { CSSProperties } from "react";
import {
  GUTTER,
  MoveLink,
  PAD_Y,
  PageTitle,
  Screen
} from "@/components/primitives";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PACKAGES, pad } from "@/helpers/content.helper";
import { rise } from "@/helpers/motion.helper";
import { cn } from "@/lib/utils";

const MotionMoveLink = motion.create(MoveLink);

/** Cards show the first six; the rest live in the package index. */
const CARD_LIMIT = 6;

/** First sentence only; the card clamps it to two lines. */
function teaser(summary: string): string {
  return summary.split(". ")[0].replace(/\.?$/, ".");
}

/**
 * Columns that never leave a lone card on the last row: up to five in one row on wide screens,
 * otherwise rows of two or three.
 */
function cardColumns(n: number) {
  const md = n === 4 ? 2 : Math.min(n, 3);
  const xl = n <= 5 ? n : Math.ceil(n / 2);
  return { "--cards-md": md, "--cards-xl": xl } as CSSProperties;
}

export function OpenSourcePage() {
  const count = pad(PACKAGES.length);
  return (
    <Screen
      aria-label="Open source"
      className={cn(
        "grid grid-cols-1 content-start gap-6 md:grid-rows-[auto_1fr] md:content-normal",
        GUTTER,
        PAD_Y
      )}>
      <motion.div {...rise()} className="flex items-end justify-between gap-6">
        <PageTitle>Open source</PageTitle>
        <div className="flex items-baseline gap-cluster font-mono text-eyebrow tracking-label-wide uppercase">
          <span className="hidden text-muted-foreground sm:inline">
            {count} public packages
          </span>
          <MoveLink
            intent={{ type: "openPackageIndex" }}
            className={buttonVariants({
              variant: "ghost",
              size: "none",
              className: "text-eyebrow tracking-label"
            })}>
            All packages ({count}) →
          </MoveLink>
        </div>
      </motion.div>

      <div
        style={cardColumns(Math.min(PACKAGES.length, CARD_LIMIT))}
        className="grid auto-rows-[minmax(220px,auto)] grid-cols-[repeat(auto-fit,minmax(clamp(200px,20vw,270px),1fr))] gap-[clamp(10px,1.4vw,20px)] md:min-h-0 md:grid-cols-[repeat(var(--cards-md),minmax(0,1fr))] md:overflow-hidden md:auto-rows-[minmax(0,1fr)] xl:grid-cols-[repeat(var(--cards-xl),minmax(0,1fr))]">
        {PACKAGES.slice(0, CARD_LIMIT).map((r, i) => (
          <Card
            key={r.slug}
            render={
              <MotionMoveLink
                {...rise(0.05 * i)}
                intent={{ type: "openPackage", package: i }}
              />
            }
            className="relative min-h-0 justify-between gap-[clamp(10px,1.8vh,26px)] overflow-hidden p-[clamp(12px,1.6vw,24px)] text-left transition-colors duration-300 hover:border-primary hover:bg-accent">
            <span
              aria-hidden="true"
              className="text-outline pointer-events-none absolute top-1/2 left-[clamp(12px,1.6vw,24px)] -translate-y-[56%] font-mono text-[min(8vw,clamp(44px,13vh,128px))] leading-numeral font-bold">
              {pad(i + 1)}
            </span>
            <span className="mono-label relative flex items-center justify-between gap-3">
              <span>{pad(i + 1)} — Package</span>
              <span className="sr-only">GitHub</span>
              <span
                aria-hidden="true"
                className="flex size-6.5 shrink-0 items-center justify-center rounded-full border text-micro tracking-[0.04em] text-fg2">
                GH
              </span>
            </span>
            <span className="relative flex min-w-0 flex-col gap-[clamp(6px,1vh,13px)]">
              <span className="-mb-[0.2em] truncate pb-[0.2em] font-mono text-[clamp(18px,5vw,26px)] leading-title font-bold tracking-title text-foreground md:text-[min(1.9vw,clamp(15px,3.4vh,34px))]">
                {r.name}
              </span>
              {/* Always two lines tall, so titles and descriptions align across cards. */}
              <span className="line-clamp-2 min-h-[2lh] text-body-sm leading-normal text-pretty text-muted-foreground">
                {teaser(r.summaryText)}
              </span>
              <span className="flex min-w-0 items-center justify-between gap-3 border-t pt-[clamp(6px,1vh,13px)] font-mono text-label tracking-label text-primary-ink uppercase">
                <span className="truncate">
                  {r.stars && `${r.stars} stars · `}
                  {r.license}
                </span>
                <span className="text-faint">↗</span>
              </span>
            </span>
          </Card>
        ))}
      </div>
    </Screen>
  );
}
