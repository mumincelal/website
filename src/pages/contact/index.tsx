import { motion } from "motion/react";
import { GUTTER, PAD_Y_STATEMENT, Rule, Screen } from "@/components/primitives";
import { SITE } from "@/helpers/content.helper";
import { maskUp, rise } from "@/helpers/motion.helper";
import { cn } from "@/lib/utils";

export function ContactPage() {
  const { links } = SITE.contact;
  // When the address can't fit on one line, it breaks before the "@", never mid-word.
  const at = SITE.email.indexOf("@");
  return (
    <Screen
      aria-label="Contact"
      className={cn(
        "flex flex-col justify-center-safe gap-7.5",
        GUTTER,
        PAD_Y_STATEMENT
      )}>
      <a
        href={`mailto:${SITE.email}`}
        className="block overflow-hidden pb-[0.05em] text-[clamp(28px,4.9vw,84px)] leading-title font-extrabold tracking-display wrap-anywhere text-foreground transition-colors duration-300 hover:text-primary-ink">
        <motion.span {...maskUp()} className="block">
          {SITE.email.slice(0, at)}
          <wbr />
          {SITE.email.slice(at)}
        </motion.span>
      </a>
      <Rule delay={0.18} />
      <motion.div
        {...rise(0.26)}
        className="flex flex-wrap gap-x-8.5 gap-y-3.5 font-mono text-xs tracking-label uppercase">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target={l.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="inline-flex items-center text-primary-ink transition-colors duration-300 hover:text-foreground pointer-coarse:min-h-11">
            {l.label} ↗
          </a>
        ))}
      </motion.div>
    </Screen>
  );
}
