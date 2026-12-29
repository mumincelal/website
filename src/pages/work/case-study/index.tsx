import { motion } from "motion/react";
import { DetailBar, GUTTER, Screen } from "@/components/primitives";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CASE_STUDIES, pad } from "@/helpers/content.helper";
import { fade, rise } from "@/helpers/motion.helper";
import { cn } from "@/lib/utils";

interface Props {
  index: number;
  shot: number;
  onShot: (i: number) => void;
}

const CHART = [38, 54, 44, 70, 50, 62, 86, 58, 74, 48, 92, 64, 52, 78, 46, 68];
const CHART_HOT = 10;
const GRID_CELLS = 24;
const GRID_HOT = 9;
const LIST = [92, 68, 80, 54, 74, 44, 86, 60];
const LIST_HOT = 2;

/** Abstract interface sketches standing in for screenshots 01 / 02 / 03. */
function Sketch({ kind }: { kind: number }) {
  if (kind % 3 === 1) {
    return (
      <div className="grid size-full auto-rows-fr grid-cols-8 gap-[clamp(4px,0.6vw,9px)]">
        {Array.from({ length: GRID_CELLS }, (_, i) => (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: static grid cells; position is the identity
            key={i}
            className={cn("border", i === GRID_HOT && "border-primary")}
          />
        ))}
      </div>
    );
  }
  if (kind % 3 === 2) {
    return (
      <div className="flex size-full flex-col justify-between gap-[clamp(2px,0.7vh,10px)]">
        {LIST.map((w, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: static decorative rows; position is the identity
            key={i}
            className="grid min-h-0 flex-1 items-center gap-2.5"
            style={{ gridTemplateColumns: `${w}% 1fr` }}>
            <i
              className={cn(
                "h-sketch-bar",
                i === LIST_HOT ? "bg-primary" : "bg-stripe"
              )}
            />
            <i className="h-sketch-bar bg-stripe opacity-50" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="relative flex size-full items-end gap-bars">
      {[14, 44, 74].map((top) => (
        <b
          key={top}
          className="absolute inset-x-0 h-px bg-stripe"
          style={{ top: `${top}%` }}
        />
      ))}
      {CHART.map((h, i) => (
        <i
          // biome-ignore lint/suspicious/noArrayIndexKey: static decorative bars; position is the identity
          key={i}
          className={cn(
            "flex-1 transition-[height] duration-700 ease-expo",
            i === CHART_HOT ? "bg-primary" : "bg-stripe"
          )}
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}

export function CaseStudyPage({ index, shot, onShot }: Props) {
  const w = CASE_STUDIES[index];
  const num = pad(index + 1);
  const hasImages = w.shots.some((s) => s.src);
  const meta = [
    ["Year", w.year],
    ["Role", w.role],
    ["Client", w.client],
    ["Scope", w.scope]
  ].filter(([, v]) => v);

  return (
    <Screen
      aria-label={`${w.title} case study`}
      className={cn(
        "grid grid-cols-1 content-start gap-[clamp(10px,1.8vh,22px)] pt-[clamp(14px,2.6vh,34px)] pb-screen-end md:grid-rows-[auto_minmax(0,3fr)_auto_minmax(0,1fr)] md:content-normal",
        GUTTER
      )}>
      <DetailBar
        back="Work"
        href={w.url}
        linkLabel="Visit live site"
        shortLabel="Live site"
        position={`${num} / ${pad(CASE_STUDIES.length)}`}
      />

      {/* Hero: screenshot tabs, title, tagline and ghost numeral. Sketches run full width above
          the title; real screenshots need the height, so on desktop they stand beside it. On
          phones that frame must not clip: overflow-hidden would let the page grid squash it. */}
      <Tabs
        value={String(shot)}
        onValueChange={(v) => onShot(Number(v))}
        render={<motion.div {...rise(0, 0.9)} />}
        className={cn(
          "relative gap-0 border bg-card md:min-h-0",
          hasImages
            ? "flex flex-col md:grid md:overflow-hidden md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:grid-rows-[auto_minmax(0,1fr)]"
            : "grid min-h-[clamp(240px,44vh,420px)] overflow-hidden grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto]"
        )}>
        <div className="mono-label flex items-center justify-between gap-4 px-[clamp(14px,2.2vw,30px)] pt-[clamp(14px,2.2vw,30px)] pb-[clamp(10px,1.6vh,18px)]">
          <span className="min-w-0 truncate">
            {(w.shots[shot] ?? w.shots[0]).label}
          </span>
          <TabsList variant="line" activateOnFocus aria-label="Screens">
            {w.shots.map(({ label }, i) => (
              <TabsTrigger
                key={label}
                variant="line"
                value={String(i)}
                aria-label={label}>
                {pad(i + 1)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <div
          className={cn(
            "relative min-h-0 overflow-hidden",
            hasImages
              ? "aspect-[16/10] shrink-0 border-t md:col-start-2 md:row-span-2 md:row-start-1 md:aspect-auto md:border-t-0 md:border-l"
              : "mx-[clamp(14px,2.2vw,30px)] mb-[clamp(14px,2.2vw,30px)]"
          )}>
          {w.shots.map(({ label, src }, i) => (
            <TabsContent
              key={label}
              value={String(i)}
              className="absolute inset-0"
              render={<motion.div {...fade(0, 0.3)} />}>
              {src ? (
                <img
                  src={src}
                  alt={`${w.title}: ${label}`}
                  className="size-full object-cover object-top"
                />
              ) : (
                <Sketch kind={i} />
              )}
            </TabsContent>
          ))}
        </div>
        <div
          className={cn(
            "flex min-h-0 items-end justify-between gap-[clamp(16px,3vw,44px)] border-t px-[clamp(14px,2.2vw,30px)] py-[clamp(8px,1.5vh,20px)]",
            hasImages && "md:border-t-0"
          )}>
          {/* The Tagline follows the title, as on the Carousel; nothing sits above a heading. */}
          <div className="flex min-w-0 flex-col gap-[clamp(6px,0.9vh,11px)]">
            <h2 className="text-[min(7.2vw,clamp(26px,7.2vh,96px))] leading-[0.82] font-extrabold tracking-display text-balance">
              {w.title}
            </h2>
            <span className="font-mono text-label tracking-label-wide text-primary-ink uppercase">
              {w.tagline}
            </span>
          </div>
          <span
            aria-hidden="true"
            className="text-outline shrink-0 font-mono text-[min(6vw,clamp(26px,6vh,104px))] leading-[0.78] font-bold">
            {num}
          </span>
        </div>
      </Tabs>

      <motion.div
        {...rise(0.1)}
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap-[clamp(14px,2.4vw,36px)] border-t pt-[clamp(8px,1.4vh,16px)]">
        {meta.map(([k, v]) => (
          <div key={k} className="flex flex-col gap-1.25">
            <span className="mono-label">{k}</span>
            <span className="text-sm text-fg2">{v}</span>
          </div>
        ))}
      </motion.div>

      <motion.div
        {...rise(0.18)}
        className="grid grid-cols-1 items-start gap-[clamp(20px,3.4vw,56px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <p
          className="text-[clamp(14px,1.35vw,19px)] leading-[1.42] tracking-[-0.015em] text-pretty text-fg2"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: build-time HTML from our own src/content Markdown
          dangerouslySetInnerHTML={{ __html: w.summaryHtml }}
        />
        <div className="grid grid-cols-1 gap-cluster sm:grid-cols-3">
          {w.points.map((p, i) => (
            <div
              key={p}
              className="flex flex-col gap-1.75 border-t pt-[clamp(7px,1.2vh,14px)]">
              <span className="font-mono text-label tracking-label text-primary-ink">
                {pad(i + 1)}
              </span>
              <span className="text-body-sm leading-copy text-pretty text-muted-foreground">
                {p}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </Screen>
  );
}
