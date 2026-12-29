import { motion } from "motion/react";
import type * as React from "react";
import { Link, type LinkProps } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Intent } from "@/helpers/location.helper";
import { fade, maskUp, wipe } from "@/helpers/motion.helper";
import { useCurrentLocation } from "@/helpers/navigation.helper";
import { cn } from "@/lib/utils";

/**
 * A real link for a move from the current Location: its address and its push / replace come
 * from `move()`, the same as the keyboard's, so cmd-click opens the same place in a new tab.
 */
export function MoveLink({
  intent,
  ...props
}: Omit<LinkProps, "to" | "replace"> & { intent: Intent }) {
  const { linkTo } = useCurrentLocation();
  return <Link {...linkTo(intent)} {...props} />;
}

/**
 * One full-screen view inside <main>. Desktop: a fixed frame that clips.
 * Below 860px: the screen scrolls its own content.
 */
export function Screen({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "absolute inset-0 min-h-0 overflow-auto overscroll-contain md:overflow-hidden",
        className
      )}
      {...props}
    />
  );
}

/** Horizontal page gutter and the two vertical rhythms used by screens. */
export const GUTTER = "px-gutter";
export const PAD_Y = "py-screen-y";
export const PAD_Y_STATEMENT = "py-statement-y";

/** Hairline that draws itself left to right: the shadcn Separator rendered as a motion element. */
export function Rule({
  delay,
  className
}: {
  delay?: number;
  className?: string;
}) {
  return (
    <Separator className={className} render={<motion.div {...wipe(delay)} />} />
  );
}

/**
 * Display type that rises out of a clipped line box. The padding keeps descenders and the last
 * glyph inside the clip; the negative margins take that room back out of the layout. The bottom
 * padding sits on the moving span so that `maskUp`, a percentage of its height, still hides it fully.
 */
export function MaskLine({
  children,
  delay,
  className
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "-mr-[0.08em] -mb-[0.16em] block overflow-hidden pr-[0.08em]",
        className
      )}>
      <motion.span className="block pb-[0.22em]" {...maskUp(delay)}>
        {children}
      </motion.span>
    </span>
  );
}

export function PageTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-page-title leading-display font-extrabold tracking-display">
      <MaskLine>{children}</MaskLine>
    </h2>
  );
}

export function IndexTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[clamp(22px,3vw,46px)] leading-display font-extrabold tracking-display">
      {children}
    </h2>
  );
}

/** "← Work": closes the Index or detail onto its Page, like Esc. */
export function BackLink({ label }: { label: string }) {
  return (
    <MoveLink
      intent={{ type: "close" }}
      className={buttonVariants({
        variant: "ghost",
        size: "none",
        className: "gap-2.25 text-eyebrow tracking-label-wide uppercase"
      })}>
      <span aria-hidden="true">←</span>
      <span>{label}</span>
    </MoveLink>
  );
}

/**
 * Detail-view top bar: back link on the left; external link, counter and prev / next on the right.
 * Below 680px the tools take their own full-width row and the link uses its short label.
 */
export function DetailBar({
  back,
  href,
  linkLabel,
  shortLabel,
  position
}: {
  back: string;
  /** External link; left out when there is none. */
  href?: string;
  linkLabel: string;
  shortLabel: string;
  position: string;
}) {
  const step = buttonVariants({ variant: "outline" });
  return (
    <motion.div
      {...fade()}
      className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 sm:flex-nowrap">
      <BackLink label={back} />
      <div className="flex w-full items-center justify-between gap-3.5 font-mono text-eyebrow tracking-label whitespace-nowrap text-muted-foreground uppercase sm:w-auto">
        {href && (
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="tracking-label-wide text-primary-ink transition-colors duration-300 hover:text-foreground pointer-coarse:hit-area">
            <span className="sm:hidden">{shortLabel}</span>
            <span className="hidden sm:inline">{linkLabel}</span> ↗
          </a>
        )}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <span>{position}</span>
          <MoveLink intent={{ type: "step", by: -1 }} className={step}>
            Prev
          </MoveLink>
          <MoveLink intent={{ type: "step", by: 1 }} className={step}>
            Next
          </MoveLink>
        </div>
      </div>
    </motion.div>
  );
}

/** Display-type index row (All works, All packages): indents and fills on hover. */
export const INDEX_ROW =
  "relative grid items-center gap-row border-t px-row-x text-left [transition:background-color_0.3s_ease,padding_0.5s_var(--ease-expo)] hover:bg-accent hover:pl-row-indent";
