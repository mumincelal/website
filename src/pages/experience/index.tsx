import { motion } from "motion/react";
import { GUTTER, PAD_Y, PageTitle, Screen } from "@/components/primitives";
import { EXPERIENCE } from "@/helpers/content.helper";
import { rise } from "@/helpers/motion.helper";
import { cn } from "@/lib/utils";

export function ExperiencePage() {
  return (
    <Screen
      aria-label="Experience"
      className={cn(
        "grid grid-cols-1 content-start gap-6 md:grid-rows-[auto_1fr] md:content-normal",
        GUTTER,
        PAD_Y
      )}>
      <motion.div {...rise()}>
        <PageTitle>Experience</PageTitle>
      </motion.div>
      {/* Rows fit a laptop screen; on shorter ones the list scrolls inside the fixed frame. */}
      <div className="flex flex-col md:min-h-0 md:overflow-y-auto">
        {EXPERIENCE.map((r, i) => (
          <motion.div
            key={r.when}
            {...rise(0.08 * (i + 1))}
            className="grid grid-cols-1 items-baseline gap-1.5 border-t py-[clamp(8px,1.4vh,24px)] transition-colors duration-300 last:border-b hover:bg-accent sm:grid-cols-[clamp(104px,11vw,128px)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-row">
            <span
              className={cn(
                "font-mono text-eyebrow tracking-widest whitespace-nowrap",
                i === 0 ? "text-primary-ink" : "text-muted-foreground"
              )}>
              {r.when}
            </span>
            {/* Same display scale as the Archive's rows: a Role reads as an entry, not a caption. */}
            <span className="text-[clamp(18px,2.6vh,30px)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
              {r.title}
            </span>
            <span className="max-w-[60ch] text-body-sm leading-normal text-pretty text-muted-foreground">
              {r.text}
            </span>
          </motion.div>
        ))}
      </div>
    </Screen>
  );
}
