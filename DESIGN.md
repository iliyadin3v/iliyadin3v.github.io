---
name: Iliya Dinev, Product Designer
description: A calm graphite room with one light-purple accent, the name built as an object on a drafting grid, and warm paper for reading.
colors:
  lavender-on-night: "oklch(81% 0.1 295)"
  lavender-on-night-hover: "oklch(87% 0.07 295)"
  violet: "oklch(54% 0.2 295)"
  violet-hover: "oklch(47% 0.18 295)"
  violet-deep: "oklch(41% 0.155 295)"
  violet-wash: "oklch(94% 0.03 295)"
  on-violet: "oklch(98.5% 0.006 295)"
  graphite-night: "oklch(15% 0.01 270)"
  graphite-raised: "oklch(19% 0.012 270)"
  graphite-raised-2: "oklch(24% 0.014 270)"
  graphite-rule: "oklch(30% 0.012 270)"
  warm-white: "oklch(95% 0.006 85)"
  night-text-2: "oklch(78% 0.008 270)"
  night-text-3: "oklch(66% 0.01 270)"
  warm-paper: "oklch(96.2% 0.008 85)"
  paper-raised: "oklch(98.6% 0.005 85)"
  paper-sunk: "oklch(92.6% 0.01 85)"
  carbon-ink: "oklch(19% 0.01 270)"
  ink-2: "oklch(35% 0.01 270)"
  ink-3: "oklch(46% 0.01 270)"
  paper-rule: "oklch(85.5% 0.01 85)"
  paper-rule-strong: "oklch(68% 0.012 85)"
typography:
  display:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3.25rem, 1.5rem + 5.4vw, 7.25rem)"
    fontWeight: 620
    lineHeight: 0.95
    letterSpacing: "-0.045em"
    fontVariation: "'wdth' 100"
  headline-xl:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.1rem + 4.4vw, 5.25rem)"
    fontWeight: 620
    lineHeight: 0.95
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 100"
  headline:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.25rem + 2.4vw, 3.5rem)"
    fontWeight: 620
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 100"
  title:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.12rem + 0.8vw, 1.875rem)"
    fontWeight: 620
    lineHeight: 1.1
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 100"
  lede:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.1875rem, 1.05rem + 0.45vw, 1.4375rem)"
    fontWeight: 430
    lineHeight: 1.42
    letterSpacing: "-0.006em"
  body:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 420
    lineHeight: 1.55
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 100"
  label:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 540
    lineHeight: 1.4
    letterSpacing: "0em"
  control:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 560
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 104"
  wordmark:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 118"
  mono:
    fontFamily: "Martian Mono Variable, Martian Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 420
    lineHeight: 1.45
    letterSpacing: "0em"
    fontVariation: "'wdth' 87.5"
rounded:
  ui: "10px"
  panel: "10px"
  frame: "8px"
  art: "6px"
  small: "6px"
  none: "0px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "64px"
  s-9: "96px"
  s-10: "128px"
  section: "clamp(80px, 9vw, 152px)"
  gutter: "clamp(16px, 4vw, 56px)"
  col-gap: "clamp(16px, 1.8vw, 32px)"
components:
  button-primary-night:
    backgroundColor: "{colors.lavender-on-night}"
    textColor: "{colors.graphite-night}"
    typography: "{typography.control}"
    rounded: "{rounded.ui}"
    padding: "0 20px"
    height: "48px"
  button-primary-night-hover:
    backgroundColor: "{colors.lavender-on-night-hover}"
    textColor: "{colors.graphite-night}"
  button-primary-paper:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.on-violet}"
    typography: "{typography.control}"
    rounded: "{rounded.ui}"
    padding: "0 20px"
    height: "48px"
  button-primary-paper-hover:
    backgroundColor: "{colors.violet-hover}"
    textColor: "{colors.on-violet}"
  button-night-line:
    backgroundColor: "transparent"
    textColor: "{colors.warm-white}"
    typography: "{typography.control}"
    rounded: "{rounded.ui}"
    padding: "0 20px"
    height: "48px"
  button-night-line-hover:
    backgroundColor: "{colors.warm-white}"
    textColor: "{colors.graphite-night}"
  button-ink:
    backgroundColor: "{colors.carbon-ink}"
    textColor: "{colors.warm-paper}"
    typography: "{typography.control}"
    rounded: "{rounded.ui}"
    padding: "0 20px"
    height: "48px"
  button-ink-hover:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.warm-paper}"
  nav-button:
    backgroundColor: "transparent"
    textColor: "{colors.warm-white}"
    rounded: "{rounded.small}"
    padding: "0 10px"
    height: "36px"
  panel-night:
    backgroundColor: "{colors.graphite-raised}"
    textColor: "{colors.warm-white}"
    rounded: "{rounded.panel}"
    padding: "24px"
  copy-button:
    backgroundColor: "transparent"
    textColor: "{colors.warm-white}"
    rounded: "{rounded.ui}"
    padding: "0 14px"
    height: "44px"
  copy-button-copied:
    backgroundColor: "{colors.lavender-on-night}"
    textColor: "{colors.graphite-night}"
---

# Design System: Iliya Dinev, Product Designer

<!-- impeccable:design-map -->
Name: Iliya Dinev, Product Designer
Colors: primary: lavender-on-night oklch(81% 0.1 295); neutral: graphite-night oklch(15% 0.01 270); primary: lavender-on-night-hover oklch(87% 0.07 295); primary: violet oklch(54% 0.2 295) (+18 more in the sidecar)
Fonts: Mona Sans Variable (display, headline-xl, headline, title, lede, body, label, control, wordmark); Martian Mono Variable (mono)
Spacing: s-1 4px, s-2 8px, s-3 12px, s-4 16px, s-5 24px, s-6 32px, s-7 48px, s-8 64px, s-9 96px, s-10 128px, section clamp(80px, 9vw, 152px), gutter clamp(16px, 4vw, 56px) (+1 more in the frontmatter)
Radius: ui 10px, panel 10px, frame 8px, art 6px, small 6px, none 0px
North Star: "The Theme Room"
Rules:
- The One Hue Rule. Every accent shade is derived from `--t-hue`.
- The Two Grounds Rule. A section is either night or paper, declared with `data-ground`.
- The Light on Night Rule. On graphite the accent is always the light lavender, and a lavender fill always carries graphite text.
- The Medium Name Rule. The name and every big heading are Mona Sans 620 at normal width (100%).
- The Instrument Rule. Martian Mono appears only on times and indices.
- (+4 more)
Elevation:
- Panel: 0 1px 0 oklch(100% 0 0 / 0.04) inset, 0 24px 48px -28px oklch(0% 0 0 / 0.8)
- Sheet: 0 1px 1px oklch(19% 0.01 270 / 0.05), 0 12px 28px -16px oklch(19% 0.01 270 / 0.3)
- Sheet lift: 0 2px 2px oklch(19% 0.01 270 / 0.06), 0 26px 44px -22px oklch(19% 0.01 270 / 0.4)
- Cast: text-shadow: 0.012em 0.04em 0.025em oklch(0% 0 0 / 0.6), 0.03em 0.15em 0.07em oklch(0% 0 0 / 0.55)
- Scene shade: background: oklch(0% 0 0 / 0.85); filter: blur(0.05em); transform: translate3d(0.07em, 0.22em, 0.5px)
- (+1 more)
Don't:
- Don't use pill buttons; controls cap at 10px corners.
- Don't put text eyebrows or kickers above headings.
- Don't add a theme picker or anything that changes the four root tokens at runtime.
- Don't place a portrait or photograph of Iliya anywhere.
- Don't use Martian Mono for labels, captions or prose; it is only for times and indices.
- Don't add glow, gradient panels or translucent card surfaces; translucency belongs only to the small 3D parts of the opening.
- Don't hijack scroll or add a custom cursor.
Map: scripts/edge-tone.mjs
Map: src/components/PillarArt.jsx
Full: .impeccable/design-full.md (read a section when you need its detail)
