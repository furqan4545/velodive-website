---
name: VeloDive
description: A Mac desktop under a winter sky that works when you talk to it.
colors:
  sky: "#72b5ec"
  ice: "#94c2de"
  dusk: "#bdb6d3"
  deep: "#2368a8"
  deep-2: "#1f5f9e"
  snow: "#fbf9fb"
  frost: "#f7f6f3"
  mist: "#e8f1fa"
  cloud: "#cfe5f7"
  ink: "#13203a"
  ink-2: "#435169"
  ink-3: "#5e6b82"
  line: "rgb(19 32 58 / 0.09)"
  night: "#0e1522"
  go: "#34c759"
typography:
  display:
    fontFamily: "Mona Sans, -apple-system, BlinkMacSystemFont, SF Pro Display, Helvetica Neue, sans-serif"
    fontSize: "clamp(2.75rem, 1.6rem + 4.2vw, 4.6rem)"
    fontWeight: 640
    lineHeight: 1.02
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Mona Sans, -apple-system, BlinkMacSystemFont, SF Pro Display, Helvetica Neue, sans-serif"
    fontSize: "clamp(2rem, 1.2rem + 2.6vw, 3.25rem)"
    fontWeight: 620
    lineHeight: 1.06
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 108"
  title:
    fontFamily: "Mona Sans, -apple-system, BlinkMacSystemFont, SF Pro Display, Helvetica Neue, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 104"
  lede:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Helvetica Neue, Segoe UI, sans-serif"
    fontSize: "clamp(1.0625rem, 0.98rem + 0.35vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Helvetica Neue, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Helvetica Neue, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.25
  mono:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.75
rounded:
  cap: "0.42em"
  control: "16px"
  window: "18px"
  card: "24px"
  bar: "26px"
  band: "32px"
  pill: "9999px"
spacing:
  gutter: "clamp(20px, 4vw, 48px)"
  section: "clamp(88px, 11vw, 144px)"
  head-gap: "16px"
  head-after: "clamp(36px, 5vw, 56px)"
  menubar: "44px"
  wrap: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.deep}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
  button-glass:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  request-chip:
    backgroundColor: "rgb(255 255 255 / 0.45)"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 14px"
    height: "44px"
  request-chip-selected:
    backgroundColor: "rgb(255 255 255 / 0.9)"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  keycap:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.cap}"
    height: "1.9em"
  keycap-down:
    backgroundColor: "{colors.cloud}"
    textColor: "{colors.ink}"
  mac-window:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.window}"
  mac-window-dark:
    backgroundColor: "#1c2230"
    textColor: "#ffffff"
    rounded: "{rounded.window}"
  card:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  hud-pill:
    backgroundColor: "rgb(255 255 255 / 0.8)"
    textColor: "{colors.ink}"
    rounded: "{rounded.bar}"
    height: "60px"
  menubar:
    backgroundColor: "rgb(251 249 251 / 0.82)"
    textColor: "{colors.ink}"
    height: "{spacing.menubar}"
---

# Design System: VeloDive

## Overview

**Creative North Star: "The Desktop Under a Winter Sky"**

The site is a light macOS desktop sitting under VeloDive's own winter sky. The nav is a menu bar with a live clock, the demos are real-looking Mac windows with traffic lights, and VeloDive's glass bar is the one object that keeps coming back. Every section shows one behaviour working. There is no headline-over-screenshot hero and no row of feature cards.

The colour is cold and quiet: snow ground, a sky-to-ice-to-dusk gradient used as a surface (the WebGL wallpaper in the hero, the `sky-ground` picture in later bands), and deep navy ink for every word. One saturated blue (deep) marks the action and the "listening" state. The type pairs a slightly wide Mona Sans display with the Mac's own system text, so headings feel branded and everything else feels native.

Motion is physical and calm: springs with no bounce, an ease-out curve for interface changes, a small press-down on anything you can press, hover only on devices with a real pointer. With reduced motion turned on, every demo stops on a readable still frame.

**Key Characteristics:**
- A light macOS desktop as the page's world: menu bar, windows, desktop files, a glowing AI cursor.
- Winter sky as a surface, never as text colour.
- Mona Sans wide display over system text.
- Soft, navy-tinted ambient shadows; no hard edges, and no dark slabs beyond the Terminal window and the laptop screen.
- No-bounce springs, press scale 0.97, hover gated to fine pointers.

## Colors

A cold winter palette of the user's own five colours, plus a navy ink and one deep blue for action.

### Primary
- **Winter Sky** (sky): the brand colour. Fills the V mark gradient (sky → dusk), the hero wallpaper and the `sky-ground` bands, selection highlight (at 38%), the "working" tint in the menu bar glyph (at 30%). Never used for reading text.
- **Deep Lake Blue** (deep): the one action colour. Background of the main Download button, the "listening" state in the menu bar and bar, the selected request's play dot, the focus ring. White text on it.
- **Deep Lake Blue, link** (deep-2): inline text links, underlined at 35% opacity until hover.

### Secondary
- **Ice** (ice): the middle stop of the sky gradient and the right blade of the mark.
- **Dusk Lilac** (dusk): the far end of the sky gradient; the bottom of the mark's left blade.

### Neutral
- **Snow** (snow): the page ground, html and body background, and the fade every sky band dissolves into.
- **Frost** (frost): the alternate section ground.
- **Mist** (mist) and **Cloud** (cloud): pale sky tints for selected cards and the pressed key cap.
- **Navy Ink** (ink): all headings and body text. Derived from the icon's shadow navy.
- **Ink 2** (ink-2): ledes, secondary lines, window titles. **Ink 3** (ink-3): the quietest text and idle dots.
- **Line** (line): hairline rings on cards and windows (navy at 9%).
- **Night** (night): the dark screen inside the laptop and the screen-reading demo; dark windows use a lifted #1c2230.
- **Go** (go): the "done" check in the bar. The window traffic lights use the macOS system red, yellow and green as literal values.

### Named Rules
**The Sky Never Speaks Rule.** Sky, ice and dusk are surfaces and marks. Reading text is always ink, ink-2, ink-3, deep-2 (links) or white on deep. The footer's giant VeloDive wordmark is a logotype (hidden from screen readers), not reading text.

**The One Blue Rule.** Deep is the only saturated colour that means "do this" or "it's listening". Don't add a second accent.

## Typography

**Display Font:** Mona Sans (variable, 200–900 weight, 75–125% width), falling back to SF Pro Display
**Body Font:** the system font (-apple-system / SF Pro Text)
**Mono Font:** ui-monospace / SF Mono

**Character:** A slightly wide, tightly tracked grotesque for headings over the Mac's own text, so the brand speaks in the headings and the rest reads like macOS.

### Hierarchy
- **Display** (640, 112% width, clamp 44–74px, line-height 1.02, -0.035em): the hero h1 only. The footer wordmark uses the same face at 118% width.
- **Headline** (620, 108% width, clamp 32–52px, 1.06, -0.03em): every section's h2, balanced.
- **Title** (600, 104% width, 20px, 1.25, -0.012em): card and step headings.
- **Lede** (400, clamp 17–20px, 1.5, ink-2): the one line under an h2; max 34em, pretty-wrapped.
- **Body** (400, 17px, 1.55): running text.
- **Label** (500–600, 12–15px): request buttons (15px), the menu bar (14px nav, 13px clock with tabular numbers), window titles (13px), captions (12–13px). Sentence case, no tracking added.
- **Mono** (12.5–13px, 1.75): Terminal commands only.

### Named Rules
**The Width-Not-Weight Rule.** Headings get their voice from Mona Sans' width axis (104–118%) and negative tracking, which tightens as size grows. Body and UI never use Mona Sans.

**The No-Kicker Rule.** Sections open with their h2. No small uppercase labels above headings anywhere in the build.

## Layout

A centred column of `min(1200px, 100% - 2 × gutter)`, gutter clamp(20px, 4vw, 48px); wide demos widen to 1440px. Sections are one idea per screen with vertical padding clamp(88px, 11vw, 144px); the section head (h2 + lede) is a 16px-gap stack capped at 760px, then clamp(36px, 5vw, 56px) before the demo. Grounds alternate snow, frost and sky bands; sky bands fade into snow over 112px at top and bottom so there are no hard edges.

The hero is a two-column grid at lg (text left, a 680px stage right) with min-height max(100svh, 760px) and the 44px menu bar fixed over it. Demo stages are drawn at a fixed size and scaled to fit; under 520px the stage switches to one larger window at a time. Request buttons become a horizontal snap row on small screens. Tap targets are at least 44px.

## Elevation & Depth

A soft ambient system: every shadow is navy (19 32 58) at low opacity, layered short and long, so objects float on the sky rather than sit on a grid. Rings of navy at 6–10% replace borders. The menu bar is clear over the sky and turns frosted (snow at 82%, blur, saturate 150%) once the hero is scrolled past. Real refraction comes only from the Liquid Glass kit's components.

### Shadow Vocabulary
- **Soft** (`0 1px 2px rgb(19 32 58 / 0.06), 0 8px 24px rgb(19 32 58 / 0.08)`): cards, the selected request, demo bands.
- **Window** (`0 1px 1px rgb(19 32 58 / 0.08), 0 18px 48px -8px rgb(19 32 58 / 0.28), 0 40px 80px -24px rgb(19 32 58 / 0.18)`): macOS windows.
- **Lift** (`0 2px 6px rgb(19 32 58 / 0.08), 0 24px 56px -12px rgb(19 32 58 / 0.22)`): hover on liftable cards (fine pointers only), with a 2px rise.

### Named Rules
**The Navy Shadow Rule.** Shadows are tinted with ink, never neutral black, and never hard-offset.

## Shapes

Generous, Apple-like continuous curves. Windows 18px, cards 24px, full-width sky bands 32px, the bar 26px, request buttons 16px, everything small and pressable fully round. Key caps scale their radius with type (0.42em). Window and card content clips to the parent's radius.

## Components

### Buttons
- **Shape:** fully round (pill), from the Liquid Glass kit's GlassButton.
- **Primary:** the kit's tinted material filled deep with white text: "Download for Mac" (large, with a drawn download arrow), "Download" in the menu bar (medium), and "Confirm"/yes answers.
- **Glass:** the kit's default clear glass with ink text: "See how it works", "Hear it". White-tinted glass with ink text for "Cancel"/no answers.
- **Small text buttons** (Pause/Play, menu toggle): no fill, 44px tall, ink-2 to ink on hover.
- **Press:** every pressable scales to 0.97 over 160ms on the ease-out curve.

### Request chips
- **Style:** 16px radius, white at 45% with a white 50% ring over the sky, ink at 85%; a 24px round play dot on the left.
- **Selected:** white at 90%, soft shadow, a deep 25% ring, the dot turns deep with white.
- One request per line, in curly quotes, exactly as you would say it.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** white on snow or frost; selected cards go mist with a deep 28% ring.
- **Shadow Strategy:** Soft, with a line ring.
- **Internal Padding:** 20px, 24–32px from sm, 40px at lg for the big download card.

### Navigation
A macOS menu bar, 44px: app icon + bold "VeloDive", five 14px links with a 6% navy hover fill, then a status glyph (the V in one colour that fills deep and says "Listening" or tints sky and says "Working"), a Wi-Fi glyph, a live clock, and the Download button. Under lg a full-screen snow sheet lists the links in 28px Mona Sans, staggered in with springs.

### Key caps
White-to-pale gradient caps with a 1px inner highlight and a 2px navy base. They press down 1.5px and turn cloud with a deep ring when the visitor holds the same real key or the demo holds it.

### Mac windows
Traffic lights (grey when the window is behind), a centred 13px title, an optional toolbar row on #f6f7f9, Window shadow, 18px radius. Windows behind the front one scale to 0.965 and their content fades to blank so no clipped words show. A dark variant (#1c2230) is for Terminal.

### VeloDive bar (signature)
The recurring object. In the hero it is the Liquid Glass kit's live glass; elsewhere a still copy: 60px tall, 26px radius, white at 80% with a white inner highlight and a navy ring. A 44px round state dot on the left: deep with a mic for listening, sky-to-lilac gradient with a spinner for working, system orange with "?" for asking, go with a check for done, ink-3 with a square for stopped. The title changes with a 0.32s no-bounce spring rise and blur; questions add Confirm/Cancel buttons below.

## Do's and Don'ts

### Do:
- **Do** set every word in ink, ink-2, ink-3, deep-2 (links) or white on deep.
- **Do** use springs with bounce 0 (0.3–0.5s for UI, up to 0.9–1s for the hero entrance) and cubic-bezier(0.23, 1, 0.32, 1) for CSS transitions.
- **Do** give everything pressable a 0.97 press scale, and gate hover effects behind `(hover: hover) and (pointer: fine)`.
- **Do** make each section a working demo of one behaviour inside Mac windows, the bar, or a sky band.
- **Do** rest every demo on a readable still frame when reduced motion is on, and drop blur and translucency for reduced transparency and higher contrast.
- **Do** keep the site's own type classes in `@layer base`, since the Liquid Glass kit puts its own styles in `@layer components` ahead of Tailwind.

### Don't:
- **Don't** put text in sky, ice or dusk.
- **Don't** add a second accent colour.
- **Don't** add small uppercase labels above headings.
- **Don't** use neutral black or hard-offset shadows.
- **Don't** use Mona Sans for body or UI text.
- **Don't** restyle or edit the Liquid Glass kit; use it as installed.
