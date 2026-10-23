import { motion } from "motion/react";
import type * as React from "react";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { fade, maskUp, wipe } from "@/helpers/motion.helper";
import type { LinkTarget } from "@/helpers/navigation.helper";
import { cn } from "@/lib/utils";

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

/** Display type that rises out of a clipped line box. */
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
    <span className={cn("block overflow-hidden pb-[0.06em]", className)}>
      <motion.span className="block" {...maskUp(delay)}>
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

/** "← Work" */
export function BackLink({ label, to }: { label: string; to: LinkTarget }) {
  return (
    <Link
      {...to}
      className={buttonVariants({
        variant: "ghost",
        size: "none",
        className: "gap-2.25 text-eyebrow tracking-label-wide uppercase"
      })}>
      <span aria-hidden="true">←</span>
      <span>{label}</span>
    </Link>
  );
}

/**
 * Detail-view top bar: back link on the left; external link, counter and prev / next on the right.
 * Below 680px the tools take their own full-width row and the link uses its short label.
 */
export function DetailBar({
  back,
  backTo,
  href,
  linkLabel,
  shortLabel,
  position,
  stepTo
}: {
  back: string;
  backTo: LinkTarget;
  href: string;
  linkLabel: string;
  shortLabel: string;
  position: string;
  /** Where Prev (-1) and Next (1) lead. */
  stepTo: (d: 1 | -1) => LinkTarget;
}) {
  const step = buttonVariants({ variant: "outline" });
  return (
    <motion.div
      {...fade()}
      className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 sm:flex-nowrap">
      <BackLink label={back} to={backTo} />
      <div className="flex w-full items-center justify-between gap-3.5 font-mono text-eyebrow tracking-label whitespace-nowrap text-faint uppercase sm:w-auto">
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer"
          className="tracking-label-wide text-primary transition-colors duration-300 hover:text-foreground pointer-coarse:hit-area">
          <span className="sm:hidden">{shortLabel}</span>
          <span className="hidden sm:inline">{linkLabel}</span> ↗
        </a>
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <span>{position}</span>
          <Link {...stepTo(-1)} className={step}>
            Prev
          </Link>
          <Link {...stepTo(1)} className={step}>
            Next
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

/** Display-type index row (All works, All packages): indents and fills on hover. */
export const INDEX_ROW =
  "relative grid items-center gap-row border-t px-row-x text-left [transition:background-color_0.3s_ease,padding_0.5s_var(--ease-expo)] hover:bg-accent hover:pl-row-indent";
