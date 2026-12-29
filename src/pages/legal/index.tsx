import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import {
  GUTTER,
  MaskLine,
  MoveLink,
  PAD_Y_STATEMENT,
  Rule,
  Screen
} from "@/components/primitives";
import { LEGAL } from "@/helpers/content.helper";
import { rise } from "@/helpers/motion.helper";
import { LEGAL_SLUGS, type LegalSlug } from "@/helpers/nav.helper";
import { cn } from "@/lib/utils";

/** Reading styles for the document's Markdown, which arrives as plain HTML. */
const PROSE = cn(
  "text-[16px] leading-relaxed text-pretty text-fg2",
  "[&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-[24px] [&_h2]:leading-compact [&_h2]:font-extrabold [&_h2]:tracking-title [&_h2]:text-foreground",
  "[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-[18px] [&_h3]:leading-compact [&_h3]:font-bold [&_h3]:text-foreground",
  "[&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:my-2 [&_strong]:font-bold [&_strong]:text-foreground",
  "[&_a]:wrap-anywhere [&_a]:text-primary-ink [&_a]:underline [&_a]:underline-offset-3 [&_a]:transition-colors [&_a]:duration-300 [&_a:hover]:text-foreground"
);

/** A Legal document: the one screen that scrolls at every size, because it is read, not scanned. */
export function LegalPage({ document }: { document: LegalSlug }) {
  const { title, updated, html } = LEGAL[document];
  const ref = useRef<HTMLElement>(null);

  // Focused and back at the top for each document, so the arrow keys scroll it straight away.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs again when the document changes
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, [document]);

  return (
    <Screen
      ref={ref}
      tabIndex={-1}
      aria-label={title}
      className={cn(
        "outline-none md:overflow-y-auto",
        GUTTER,
        PAD_Y_STATEMENT
      )}>
      {/* Opaque, so the dot field behind it never reads as stray punctuation. */}
      <article className="mx-auto max-w-[68ch] bg-background pb-screen-end">
        <h1 className="text-[clamp(34px,5vw,64px)] leading-display font-extrabold tracking-display">
          <MaskLine>{title}</MaskLine>
        </h1>
        <motion.div
          {...rise(0.12)}
          className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <span className="mono-label">Updated {updated}</span>
          {LEGAL_SLUGS.filter((slug) => slug !== document).map((slug) => (
            <MoveLink
              key={slug}
              intent={{ type: "openLegal", document: slug }}
              className="font-mono text-eyebrow tracking-label text-primary-ink uppercase transition-colors duration-300 hover:text-foreground pointer-coarse:hit-area">
              {LEGAL[slug].title}
            </MoveLink>
          ))}
        </motion.div>
        <Rule delay={0.18} />
        <motion.div
          {...rise(0.22)}
          className={cn("mt-6", PROSE)}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: our own Markdown, rendered at build time
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </article>
    </Screen>
  );
}
