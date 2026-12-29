import { useEffect, useRef } from "react";
import { MoveLink } from "@/components/primitives";
import { Button } from "@/components/ui/button";
import { pad, SITE } from "@/helpers/content.helper";
import { PAGES } from "@/helpers/nav.helper";
import { cn } from "@/lib/utils";

interface Props {
  active: number;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export function Header({ active, theme, onToggleTheme }: Props) {
  const navRef = useRef<HTMLElement>(null);

  // When the nav overflows (phones), keep the active item in view.
  useEffect(() => {
    const nav = navRef.current;
    const item = nav?.children[active] as HTMLElement | undefined;
    if (!nav || !item || nav.scrollWidth <= nav.clientWidth) {
      return;
    }
    const left = item.offsetLeft - (nav.clientWidth - item.offsetWidth) / 2;
    nav.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  return (
    <header className="relative z-2 flex items-stretch justify-between gap-2.5 px-4 sm:gap-[clamp(10px,1.6vw,26px)] sm:px-5.5">
      <div className="flex shrink-0 items-center gap-2.5">
        {/* Decorative: the name beside it already says who this is. */}
        <img
          src="/portrait.webp"
          alt=""
          width={36}
          height={36}
          className="size-8 sm:size-9"
        />
        <div className="flex flex-col justify-center gap-0.5">
          <span className="text-emphasis leading-compact font-extrabold tracking-subtle">
            {SITE.name}
          </span>
          <span className="hidden font-mono text-micro leading-compact tracking-label text-muted-foreground uppercase sm:block">
            {SITE.role}
          </span>
        </div>
      </div>

      <nav
        ref={navRef}
        aria-label="Pages"
        className="no-scrollbar relative flex min-w-0 flex-1 items-stretch justify-center-safe overflow-x-auto max-md:mask-[linear-gradient(90deg,transparent,#000_14px,#000_calc(100%-14px),transparent)]">
        {PAGES.map((label, i) => {
          const isActive = i === active;
          return (
            <MoveLink
              key={label}
              intent={{ type: "jump", page: i }}
              aria-current={isActive ? "page" : undefined}
              aria-label={label}
              // A mouse click must not leave focus behind: the next shortcut key would turn it
              // into a visible ring. Keyboard clicks (detail 0) keep their focus.
              onClick={(e) => {
                if (e.detail > 0) {
                  e.currentTarget.blur();
                }
              }}
              // The nav clips its overflow, so the focus ring sits inside the link.
              className="group -outline-offset-1 flex shrink-0 items-center justify-center gap-1.25 px-1.25 whitespace-nowrap sm:gap-1.75 sm:px-[clamp(7px,1vw,16px)] md:min-w-0 md:shrink">
              <span className="font-mono text-label tracking-[0.08em] text-faint">
                {pad(i + 1)}
              </span>
              {/* Label rolls up inside a mask; a second copy rises into its place.
                  Below 860px only the active item keeps its label. */}
              <span
                aria-hidden="true"
                className={cn(
                  "h-roll overflow-hidden text-sm tracking-subtle",
                  isActive
                    ? "block font-semibold"
                    : "hidden font-normal md:block"
                )}>
                <span className="flex flex-col transition-transform duration-500 ease-expo group-hover:-translate-y-roll">
                  <span
                    className={cn(
                      "h-roll leading-roll",
                      isActive ? "text-primary-ink" : "text-muted-foreground"
                    )}>
                    {label}
                  </span>
                  <span
                    className={cn(
                      "h-roll leading-roll",
                      isActive ? "text-primary-ink" : "text-foreground"
                    )}>
                    {label}
                  </span>
                </span>
              </span>
            </MoveLink>
          );
        })}
      </nav>

      <Button
        variant="outline"
        size="sm"
        onClick={onToggleTheme}
        aria-label="Toggle colour theme"
        className="gap-2 self-center p-2 uppercase sm:px-2.75 sm:py-1.75">
        <i
          aria-hidden="true"
          className="size-2.25 rounded-full border border-current bg-[linear-gradient(90deg,currentColor_0_50%,transparent_50%_100%)]"
        />
        <span className="hidden sm:inline">
          {theme === "dark" ? "Light" : "Dark"}
        </span>
      </Button>
    </header>
  );
}
