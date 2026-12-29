---
name: Mümin Celal Pinar — Portfolio
description: Full-screen, numbered portfolio drawn like an annotated blueprint, with one orange signal on near-black.
colors:
  signal-orange: "#FC7A1E"
  burnt-signal: "#B54F08"
  ink: "#0F0F0F"
  paper: "#FAFAFA"
  night-panel: "#161616"
  night-hover: "#1C1C1C"
  night-copy: "#ABABAB"
  night-muted: "#8A8A8A"
  night-faint: "#6B6B6B"
  night-hairline: "rgba(250, 250, 250, 0.12)"
  paper-panel: "#F2F2F1"
  paper-hover: "#EBEBEA"
  paper-copy: "#3F403D"
  paper-muted: "#6B6C69"
  paper-faint: "#8A8B88"
  paper-hairline: "rgba(15, 15, 15, 0.14)"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(34px, 6.8vw, 96px)"
    fontWeight: 800
    lineHeight: 0.84
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(24px, 3.4vw, 56px)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Bricolage Grotesque Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(28px, 2.9vw, 46px)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Bricolage Grotesque Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: "Bricolage Grotesque Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "JetBrains Mono Variable, ui-monospace, monospace"
    fontSize: "10px"
    fontWeight: 400
    letterSpacing: "0.14em"
rounded:
  none: "0px"
  dot: "9999px"
spacing:
  gutter: "clamp(24px, 4vw, 60px)"
  screen-y: "clamp(16px, 3vh, 42px)"
  columns: "clamp(18px, 2.6vw, 40px)"
  cluster: "clamp(14px, 2vw, 28px)"
  index: "clamp(10px, 1.8vh, 20px)"
  row: "clamp(12px, 2vw, 30px)"
  row-indent: "clamp(16px, 2vw, 34px)"
components:
  button-ghost:
    textColor: "{colors.night-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0"
  button-ghost-hover:
    textColor: "{colors.signal-orange}"
  button-outline:
    backgroundColor: "{colors.night-panel}"
    textColor: "{colors.night-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 11px"
  button-outline-hover:
    textColor: "{colors.signal-orange}"
  button-line:
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "14px 21px"
    height: "44px"
  button-line-hover:
    backgroundColor: "{colors.signal-orange}"
    textColor: "{colors.ink}"
  nav-item:
    textColor: "{colors.night-muted}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.none}"
  nav-item-active:
    textColor: "{colors.signal-orange}"
  index-row:
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "clamp(4px, 0.95vh, 12px) clamp(6px, 0.8vw, 14px)"
  index-row-hover:
    backgroundColor: "{colors.night-hover}"
  tab-line:
    textColor: "{colors.night-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
  tab-line-active:
    textColor: "{colors.signal-orange}"
---

# Design System: Mümin Celal Pinar — Portfolio

## Overview

**Creative North Star: "The Annotated Blueprint"**

The site reads like a technical drawing of one person's practice. A sparse dot grid drifts behind every Page like graph paper. Hairline rules are its construction lines, and small mono uppercase labels annotate everything: page numbers (`01 / 06`), years, Kinds, star counts. Over that schematic layer sits heavy display type in Bricolage Grotesque: the name, the Page titles, the Project titles. It is set tight and large, so the drawing has one loud statement and many quiet notes.

Density is controlled, not sparse. Each Page is a full-screen frame with no page scroll on desktop, so composition replaces scrolling: rows, columns and panels fill a fixed sheet. Colour is almost absent. Ink, paper and four greys carry the structure, and Signal Orange appears only where something is live: the active Page, the hovered control, the current slide, the focus ring. Dark is the default sheet, and light is the same drawing printed on paper.

Motion is a single gesture repeated everywhere: things rise or slide into place on one expo-out curve, hairlines draw themselves left to right, and display lines lift out of a clipped line box. Nothing bounces, loops for attention or decorates. The only endless motion is the drifting dot grid and the footer marquee, and both stop when the OS asks for reduced motion.

**Key Characteristics:**
- Square corners everywhere (0px radius); circles only for tiny marks.
- Flat: no shadows; depth comes from tonal panels and hairlines.
- One accent, Signal Orange, for state and focus only.
- Heavy grotesque display against mono uppercase microlabels.
- Numbered everything: Pages, slides, rows, Packages (`01`, `02`…).
- One easing curve (expo out) for every transition.

## Colors

A near-monochrome drawing in ink and paper, with a single orange signal.

### Primary
- **Signal Orange** (#FC7A1E): the only chromatic colour. It marks state and nothing else: the active nav item, the hovered text control, the active screenshot tab, the current Carousel dot, the "line" call to action's fill on hover, years and taglines, and the one highlighted bar in each placeholder chart. As a fill it is identical in both themes.
- **Burnt Signal** (#B54F08): the same signal as small text and focus rings on paper, where Signal Orange is only 2.6:1. In the dark theme the text token stays Signal Orange. It is never a fill.

### Neutral
- **Ink** (#0F0F0F): the dark theme's ground, and the light theme's text.
- **Paper** (#FAFAFA): the light theme's ground, and the dark theme's text. Ink and Paper swap roles between themes; nothing else changes meaning.
- **Night Panel** (#161616) / **Paper Panel** (#F2F2F1): card and stage surfaces, one tonal step off the ground (the Carousel stage, Package cards, outline buttons).
- **Night Hover** (#1C1C1C) / **Paper Hover** (#EBEBEA): the deeper panel tone a row or card takes on hover.
- **Night Copy** (#ABABAB) / **Paper Copy** (#3F403D): secondary body copy (intro paragraph, summaries).
- **Night Muted** (#8A8A8A) / **Paper Muted** (#6B6C69): every small label that informs, such as column titles, meta labels, counters, inactive tabs, the keyboard hint, inactive nav items and text controls at rest. It is at least 4.5:1 on ground and panel.
- **Night Faint** (#6B6B6B) / **Paper Faint** (#8A8B88): the faintest annotations only, such as index numerals, the secondary headline line, the dot grid and the marquee. It is 3:1, so it is never used for small text a visitor needs to read.
- **Night Hairline** (rgba(250, 250, 250, 0.12)) / **Paper Hairline** (rgba(15, 15, 15, 0.14)): every border, rule and outlined numeral.

### Named Rules
**The One Signal Rule.** Signal Orange means "this is live or active". Never use it for decoration, for a second brand colour, or for large fills at rest. The only exception is a small highlight inside a placeholder sketch.

**The Swap Rule.** Ink and Paper invert between dark and light; every other step has a matched pair. A new colour must arrive as a dark/light pair, or not at all.

**The Readable Note Rule.** An annotation that informs takes the muted step; only decoration takes the faint one. Orange text uses the text token, which turns burnt on paper. Ink sits on an orange fill in both themes.

## Typography

**Display Font:** Bricolage Grotesque Variable (with ui-sans-serif, system-ui)
**Body Font:** Bricolage Grotesque Variable, its optical-size axis tightening display sizes automatically
**Label/Mono Font:** JetBrains Mono Variable (with ui-monospace)

**Character:** a heavy, slightly quirky grotesque for statements, paired with a technical mono for every annotation. The grotesque speaks; the mono labels.

### Hierarchy
- **Display** (800, clamp(34px, 6.8vw, 96px), 0.84, -0.04em): the Home headline only. Two lines, the second in the faint tone.
- **Headline** (800, clamp(24px, 3.4vw, 56px), 0.9): Page titles (Work, About, Experience, Open source, Contact). They rise out of a clipped line box.
- **Title** (800, clamp(28px, 2.9vw, 46px), 0.9): Project titles on the Carousel and in Case studies; Index titles are a step smaller (clamp(22px, 3vw, 46px)).
- **Body** (400, 16px, 1.55): intro and statement copy in the copy tone, held to a 900px measure.
- **Body small** (400, 13–15px): summaries on the Carousel, cards and Index rows.
- **Label** (mono 400, 10px, 0.12–0.14em, uppercase): the most repeated style: page numbers, years, Kinds, Taglines, counters, tabs, text controls.

### Named Rules
**The Annotation Rule.** Anything that labels, counts or controls is mono, uppercase and tracked wide. Anything that states is the grotesque. Never set a label in the grotesque or a statement in mono.

**The Two-Digit Rule.** Numbers that index things are always two digits (`01`, `06`), mono and faint.

**The Heading First Rule.** Nothing sits above a heading. A Tagline or label follows the title it belongs to, and a page's statement or headline opens the page by itself.

## Layout

Each Page is a fixed full-viewport frame between a 64px header and a 52px footer (48px / 40px on very short screens). On desktop the frame clips and composition does the work. Below 860px each Page scrolls its own content, the Carousel stacks, and the nav collapses to numerals with only the active Page labelled. Below 680px, secondary columns step aside.

Space is fluid, set with `clamp()` rather than fixed steps: a side gutter of clamp(24px, 4vw, 60px), vertical screen padding of clamp(16px, 3vh, 42px), column gaps of clamp(18px, 2.6vw, 40px). Index rows sit flush with hairline tops, and on hover they indent by clamp(16px, 2vw, 34px). Copy is held to a 900px measure. The Work Carousel is a three-column sheet: a rail with the numeral and dots, a stage on a tonal panel, and a text column.

## Elevation & Depth

The system is flat. There are no shadows anywhere. Depth comes from two things only: a one-step tonal panel against the ground, and 1px hairlines. The intro Curtain is the one layered moment: a full-screen ground-coloured sheet that lifts away once per session.

### Named Rules
**The Drawing Board Rule.** Nothing floats. A surface is either ground, a panel one tone off it, or a hairline. Adding a shadow, blur or glow breaks the drawing.

## Shapes

Corners are square (0px radius) on every surface, button, card, tab and input; the shadcn radius tokens are all pinned to zero. The only round forms are tiny marks: the theme toggle's half-filled dot and the circular "GH" badge on Package cards. Ghosted numerals are drawn as 1px outlines in the hairline colour, so large numbers read as construction marks rather than solid type.

## Components

### Buttons
Quiet and typographic: most controls are text.
- **Shape:** square (0px).
- **Ghost (text control):** mono label in the muted tone, no box. It turns Signal Orange on hover. Used for "All works →", "All packages →" and "← Work". On touch, an invisible tap area extends it.
- **Outline (stepper):** a hairline box on the panel tone, muted mono label. On hover the border and label turn Signal Orange. Used for Prev / Next and the Carousel arrows.
- **Line (call to action):** a hairline box with a full-height mono label (44px minimum). On hover it floods with Signal Orange, with the label in Ink in both themes. Used once per screen ("View project").
- **Focus:** a 1px outline in the signal's text token (Signal Orange on night, Burnt Signal on paper), offset 2px, on every control.

### Cards / Containers
- **Corner Style:** square (0px).
- **Background:** the panel tone; the hover tone on hover.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px hairline, turning Signal Orange on hover.
- **Internal Padding:** clamp(12px, 1.6vw, 24px). Package cards carry a ghosted outline numeral behind their content.

### Navigation
- **Style:** a centred row of numbered items: a faint two-digit mono numeral plus a grotesque label (14px).
- **States:** inactive in the muted tone; active in Signal Orange and semibold. On hover the label rolls up inside a one-line mask, and a second copy rises into its place.
- **Mobile:** below 860px only the active item keeps its label; the row scrolls sideways and keeps the active item centred.

### Index Rows
The Archive and the Package index are lists of display-type rows on hairline tops. On hover a row fills with the hover tone and indents its content. Rows without a destination (an Archive Project with no Case study) keep the default cursor.

### Line Tabs
The screenshot tabs on a Case study are bare mono indices (`01 02 03`) with a hairline underline. The active tab turns Signal Orange, with an orange underline. Placeholder sketches run full width above the title; real screenshots stand beside it on desktop, cropped from the top.

### Dot Grid (signature)
A fixed field of 1px dots on a 120px grid in the faint tone at 60% opacity. It drifts diagonally over 64 seconds, as a compositor-only transform. It sits behind everything, never takes pointer events, and holds still under reduced motion.

## Do's and Don'ts

### Do:
- **Do** keep every corner square (0px); reserve circles for marks smaller than about 26px.
- **Do** use Signal Orange (#FC7A1E) only for active, hovered or focused state, years and Taglines; set orange text in the text token so it turns Burnt Signal (#B54F08) on paper.
- **Do** give every informative label the muted step (≥4.5:1); keep the faint step for decoration.
- **Do** theme the browser's own surfaces: selection floods with Signal Orange under Ink, the caret is the signal, and scrollbars are thin and faint.
- **Do** set every label, counter and control in JetBrains Mono, uppercase, tracked 0.12–0.16em.
- **Do** index things with two-digit numerals (`01 / 06`).
- **Do** move everything on the one expo-out curve (cubic-bezier(0.16, 1, 0.3, 1)), at 0.5s, 0.7s or 0.9s.
- **Do** add every new colour as a dark/light pair on the existing tonal steps.

### Don't:
- **Don't** add shadows, glows or blurs; depth is tone and hairline only.
- **Don't** introduce a second accent colour or use Signal Orange as a fill at rest.
- **Don't** round corners on buttons, cards, tabs or panels.
- **Don't** use an icon library for UI controls; arrows (← →, ↗) and typographic marks carry direction.
- **Don't** add bouncing, springy or attention-seeking motion; endless loops are limited to the dot grid and the marquee, and stop under reduced motion.
- **Don't** put a label, kicker or eyebrow above a heading.
- **Don't** set prose in mono; mono is for labels, numbers and code.
