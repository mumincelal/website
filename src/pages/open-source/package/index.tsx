import { motion } from "motion/react";
import { DetailBar, GUTTER, PAD_Y, Screen } from "@/components/primitives";
import { Card } from "@/components/ui/card";
import { PACKAGES, pad } from "@/helpers/content.helper";
import { fade, rise } from "@/helpers/motion.helper";
import { cn } from "@/lib/utils";

export function PackageDetailPage({ index }: { index: number }) {
  const r = PACKAGES[index];
  const stats = [
    ["Stars", r.stars],
    ["Forks", r.forks],
    ["Licence", r.license]
  ].filter(([, v]) => v);

  return (
    <Screen
      aria-label={`${r.name} package`}
      className={cn(
        "grid grid-cols-1 content-start gap-[clamp(10px,1.9vh,24px)] md:grid-rows-[auto_auto_1fr] md:content-normal",
        GUTTER,
        PAD_Y
      )}>
      <DetailBar
        back="Open source"
        href={r.url}
        linkLabel="View on GitHub"
        shortLabel="GitHub"
        position={`${pad(index + 1)} / ${pad(PACKAGES.length)}`}
      />

      <motion.div
        {...rise()}
        className="flex flex-wrap items-baseline justify-between gap-6">
        <h2 className="font-mono text-[clamp(22px,3.4vw,52px)] leading-title font-medium tracking-title">
          {r.name}
        </h2>
        <span className="font-mono text-eyebrow tracking-label-wide text-primary-ink uppercase">
          Since {r.since}
        </span>
      </motion.div>

      <div className="grid grid-cols-1 gap-[clamp(20px,3vw,44px)] md:min-h-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="flex flex-col gap-[clamp(9px,1.7vh,20px)] md:min-h-0 md:overflow-hidden">
          <motion.p
            {...rise(0.08)}
            className="shrink-0 text-[clamp(13px,1.15vw,16px)] leading-normal text-pretty text-fg2"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: build-time HTML from our own src/content Markdown
            dangerouslySetInnerHTML={{ __html: r.summaryHtml }}
          />
          <motion.div {...rise(0.16)} className="flex flex-col md:min-h-0">
            {r.points.map((p, i) => (
              <div
                key={p}
                className="grid grid-cols-[32px_1fr] items-baseline gap-3 border-t py-[clamp(5px,1vh,12px)]">
                <span className="font-mono text-label text-primary-ink">
                  {pad(i + 1)}
                </span>
                <span className="text-body-sm leading-copy text-pretty text-muted-foreground">
                  {p}
                </span>
              </div>
            ))}
          </motion.div>
          <Card
            render={<motion.div {...fade(0.26, 0.6)} />}
            className="shrink-0 flex-row items-center gap-2.5 px-3 py-2.5 font-mono">
            <span className="text-eyebrow text-primary-ink">$</span>
            <span className="truncate text-code text-fg2">{r.install}</span>
          </Card>
        </div>

        <motion.div
          {...rise(0.14)}
          className="grid grid-rows-[auto_minmax(0,1fr)] gap-3.5 md:min-h-0">
          <div className="grid auto-cols-fr grid-flow-col gap-2.5">
            {stats.map(([k, v]) => (
              <Card key={k} className="gap-1 p-2.5 font-mono">
                <span className="text-tag tracking-label text-muted-foreground uppercase">
                  {k}
                </span>
                <span
                  className={cn(
                    "text-foreground",
                    k === "Licence" ? "text-xs" : "text-emphasis"
                  )}>
                  {v}
                </span>
              </Card>
            ))}
          </div>
          <Card className="min-h-45 gap-2 overflow-hidden p-3 md:min-h-0">
            <div
              role="img"
              aria-label="Commit activity over the last 12 months"
              className="flex flex-1 items-end gap-1">
              {r.activity.map((h, i) => (
                <i
                  // biome-ignore lint/suspicious/noArrayIndexKey: one bar per month; position is the identity
                  key={i}
                  // A month without commits keeps a sliver, so all twelve months stay countable.
                  className={cn(
                    "min-h-0.5 flex-1",
                    h > 75 ? "bg-primary" : "bg-stripe"
                  )}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <span className="font-mono text-tag tracking-label text-muted-foreground uppercase">
              Commits — last 12 months
            </span>
          </Card>
        </motion.div>
      </div>
    </Screen>
  );
}
