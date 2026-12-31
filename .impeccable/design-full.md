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

## Overview

**Creative North Star: "The Theme Room"**

A calm graphite room lit by one colour, light purple. The opening is Iliya's name made into a built object: real type laid on an axonometric plane, standing as solid letters on a drafting grid, built from its own sketch on the first visit, with a switch on the grid that folds it back and one block hopping from letter to letter. Everything after it is quiet: hairline rules, one step of raised panel, real product imagery, and warm paper wherever the visitor is asked to read at length.

The whole system hangs off four root tokens that mirror Plater's per-venue token layer: accent hue (`--t-hue`, 295), corner radius (`--t-radius`, 10px), type width (`--t-width`, 100%) and density (`--t-density`, 1). Every accent shade, radius, type width and spacing step is derived from them. Nothing on the page changes them; there is no theme picker. The Design systems pillar's scene colours its token blocks straight from the accent tokens.

Density is editorial rather than dashboard: generous section padding (80 to 152px), asymmetric 12-column compositions, and proof set as plain lists under each claim. Motion is transforms and opacity, short, paused off screen and still under reduced motion. There is no portrait or photograph of Iliya; the built name is the personal signature.

**Key Characteristics:**
- Two grounds: graphite night for the opening, the work and the close; warm paper for About and the case-study body. Sections declare their ground and the header follows it.
- One accent, light purple, derived from a single hue token: a light lavender on night, a deeper violet on paper.
- Mona Sans at weight 620 and normal width for the name and every big heading; Martian Mono only for times and indices.
- Controls are rectangles with corners capped at 10px. Never pills.
- The built name is the one 3D object; translucency belongs only to its small parts.

## Colors

One light purple on a cool graphite ground, with warm paper and carbon ink for reading.

### Primary
- **Lavender on Night** (`lavender-on-night`): the accent wherever it sits on graphite. Filled, with graphite text: the primary button ("See the work"), the copy button once the clipboard write succeeds, the selected stop, its stretch of track and the lit ring in How I work, the solid blocks of the 3D scenes. As text or thin marks: selection, focus outlines, caret, the nav bar under the active link, proof-list dashes, the lit knot of the How I work line and its final stroke, live status marks, link and row hover, the email underline. Also the favicon ground, with graphite letters. Derived as `oklch(81% 0.1 var(--t-hue))`.
- **Lavender Hover** (`lavender-on-night-hover`): hover of every lavender fill.
- **Violet** (`violet`): the accent on paper, where lavender would fail contrast: links on hover, focus outlines, selection, the ink button's hover, the case-study instruments (read marks in the table of contents, finding numbers and fix labels, outcome marks, lens pins, ticks). Derived as `oklch(54% 0.2 var(--t-hue))`.
- **Violet Hover** (`violet-hover`) and **Violet Deep** (`violet-deep`): hover of violet fills; placeholder text.
- **Violet Wash** (`violet-wash`): the faint highlight on a targeted finding in the case study.
- **On Violet** (`on-violet`): text on violet fills.

### Neutral
- **Graphite Night** (`graphite-night`): the night ground, the page body default, and the text colour on lavender fills.
- **Graphite Raised** (`graphite-raised`): one step up for raised panels, image frames on night, the contact card and the drafting grid under the name.
- **Graphite Raised 2** (`graphite-raised-2`): defined in the tokens and currently unused.
- **Graphite Rule** (`graphite-rule`): hairlines, panel borders and section rules on night.
- **Warm White** (`warm-white`): primary text on night and the face of the built name; `night-text-2` for intro copy and secondary lines, `night-text-3` for metadata, field labels and the rules above work cards.
- **Warm Paper** (`warm-paper`): the reading ground. `paper-raised` for sheets and pins, `paper-sunk` for image wells and tracks.
- **Carbon Ink** (`carbon-ink`): text on paper and the ink button; `ink-2` for body prose, `ink-3` for labels and muted text.
- **Paper Rule** (`paper-rule`, `paper-rule-strong`): hairlines on paper and resting link underlines.

### Named Rules
**The One Hue Rule.** Every accent shade is derived from `--t-hue`. Never write a literal purple; read `--accent`, `--accent-on-night` and their siblings so a change at the root reaches everything. The only literal hues allowed are Plater's own product colours inside the order demo, which is a recreation of Plater's UI.

**The Two Grounds Rule.** A section is either night or paper, declared with `data-ground`. Night is for meeting and showing; paper is for reading. The sticky header takes the ground beneath it, crossfading over 320ms.

**The Light on Night Rule.** On graphite the accent is always the light lavender, and a lavender fill always carries graphite text. On paper the accent is always the deeper violet. Never put violet text on night or lavender on paper.

## Typography

**Display Font:** Mona Sans Variable (with ui-sans-serif, system-ui)
**Body Font:** Mona Sans Variable, the same family
**Label/Mono Font:** Martian Mono Variable at 87.5% width (with ui-monospace, Consolas)
**Quoted Bulgarian:** the site is English only; Onest Variable sets the few Bulgarian lines quoted from Plater's own copy (`[lang='bg']`), since Mona Sans has no Cyrillic, at reading size, never in the mono

**Character:** One grotesque carries everything, set medium and upright at normal width so the name reads as a person rather than a poster. The mono is a small instrument for timestamps and numbered indices, never a voice.

### Hierarchy
- **Display** (620, `clamp(3.25rem, 1.5rem + 5.4vw, 7.25rem)`, 0.95, -0.045em): the case-study title and the contact heading.
- **Headline XL** (620, `clamp(2.5rem, 1.1rem + 4.4vw, 5.25rem)`, 0.95, -0.04em): project names in the work section.
- **Headline** (620, `clamp(2rem, 1.25rem + 2.4vw, 3.5rem)`, 1, -0.035em): section headings on both grounds and the smaller project names.
- **Title** (620, `clamp(1.375rem, 1.12rem + 0.8vw, 1.875rem)`, 1.1): pillar titles, finding titles and other third-level headings.
- **Lede** (430, `clamp(1.1875rem, 1.05rem + 0.45vw, 1.4375rem)`, 1.42): section intros, project summaries, case-study lede, contact body; held to about 42 to 50ch. The opening's thesis line uses the lede size at 520 and 1.3.
- **Body** (420, 1.0625rem, 1.55, tabular figures): reading prose, held to 66ch.
- **Label** (540, 0.8125rem, sans): field labels such as Role, Status, Year, and table heads. Sentence case, not mono and not uppercase.
- **Control** (560, 0.9375rem, 104% width): buttons, nav links, tabs and arrow links run very slightly wide.
- **Wordmark** (700, 1.0625rem, 118% width): the header name, the one wide setting in the system; it drops to 100% below 420px.
- **Mono** (420, 0.75rem, 87.5% width): years, step indices, the numbered stops on the How I work track, case-study table-of-contents numbers and finding numbers (those at 1.5rem, 500).

The built name in the opening is the same Mona Sans 620 at -0.03em, sized by its own stage (`clamp(3.5rem, min(16vw, 26svh), 17rem)` on desktop).

### Named Rules
**The Medium Name Rule.** The name and every big heading are Mona Sans 620 at normal width (100%). No light weights, no wide stretches and no two-tone colouring on headings.

**The Instrument Rule.** Martian Mono appears only on times and indices. Labels, metadata and captions stay in the sans.

## Layout

A centred page container (max 1520px, gutter `clamp(16px, 4vw, 56px)`) over a 12-column grid with a `clamp(16px, 1.8vw, 32px)` gap. Sections breathe on the section step (`clamp(80px, 9vw, 152px)`, scaled by density). Spacing runs on a 4px base (4, 8, 12, 16, 24, 32, 48, 64, 96, 128), each step multiplied by the density token. The header is 60px and sticky.

Compositions are asymmetric on purpose: the pillars split 5 : 4 : 3.4; feature heads take columns 1 to 6 with their summaries on 7 to 12; the two smaller project cards are offset, each with its working drawing overlapping the screenshot's lower edge; the More work list starts at column 4, newest first, every row a link. Project details (Role, Status, Year) are ruled cells side by side, one ruled row each on phones with the label beside the value. The Plater feature's shipped shot is captioned with its Bulgarian headline in English, and a third line under the challenge and the decision, "In the case study.", says what the case holds before its link. Groups are separated by a single top rule rather than boxed.

**The opening** is a stage above a foot row, filling the first screen (`100svh` minus the header). The stage holds the built name, centred; the foot row puts the thesis line and one grey line on columns 1 to 9 and the two actions on 10 to 12, bottom-aligned. Below 960px the foot row stacks; on tall screens (aspect 5/4 or narrower) the opening hugs its content instead of the full height; on phones the word fills the width and its grid may run off the edges.

**The case study** opens on night (title on columns 1 to 6, lede on 7 to 12, a five-column metadata row of ruled cells, three across below 1200px and one ruled row each on phones, a framed hero shot), then turns to paper: a sticky two-column table of contents beside ten columns of sections, dropped below 1200px. The Vault and Aura case-study pages are further uses of this system.

**How I work on Plater.** Inside the Plater feature, after the before-and-after, one block sets the plan against what actually happened. Both halves are straight and share four columns, so each part of the second sits under the step it answers. First "in a perfect world": four steps (Watch, Sketch and test, Design the system, Check, then repeat) on one 1px ruled line with an 11px ring per step; the rule draws in left to right, then the rings and words follow, 240ms apart. Then "in the real world": a 2px track from "June 2024" to "Live at pilot venues" with four 15px stops, built as a tab list. Each stop carries its number and what happened in a few words; the selected one fills lavender, and the track fills lavender as far as it reaches, one stretch after another (260ms each, 130ms apart). Under the track sits the stage: a short text in columns 1 to 4 with previous and next arrows (44px squares, 6px corners) right beneath it, and a real screen in columns 6 to 12 (16:10, 8px corners, a caption below) that wipes in from the left. The pictures are real Plater screens, in English, set into photographed devices that share one dark studio: black stone, a graphite wall and a single soft light from the left. The laptop and the guest phones stand on the stone with a faint reflection; the waiter phones come closer and run off the bottom edge so their text stays readable. The empty studio is generated; the devices and screens are not. The third stop shows two close crops side by side, the contact form as proposed and as shipped. Stops work by click, tap, arrow keys, Home and End; pressing a plan step picks its stop. Every panel shares the same grid rows, so nothing moves when the selection changes. Two plain paragraphs close the block: how the work really goes, then who it suits, ending in a link to Contact. Below 960px the plan runs two by two and the screen moves under the text, the arrows under the screen; at 640px and below the plan becomes a vertical rail and the stops keep only their numbers, with the title moved into the panel. Reduced motion shows everything in place and swaps panels at once.

Wheel scrolling is smoothed (Lenis, lerp 0.14, touch stays native) and kept light: nothing reads the scroll position on scroll (the header uses IntersectionObservers), and the 3D scenes pause while the page is being scrolled. In-page link clicks glide over 1.6s (ease-in-out). Reduced motion removes the smoothing and the glide.

Breakpoints observed: 1200 (case-study table of contents), 1100 (pillars and feature head), 960 (opening foot row, two-column grids, How I work plan two by two, its screens under the text), 640 (phone header and menu; How I work rail and number-only stops), 420 (phone).

## Elevation & Depth

Mostly flat, with tonal layering doing the work. On night, a raised panel is one lightness step up (`graphite-raised`) with a hairline border and a single deep, soft drop shadow plus a 4% inset top light. On paper, sheets and screenshots carry a lower, warmer sheet shadow. Real depth exists only in the opening's built name, the three pillar scenes and the project scenes: the same axonometric plane with no perspective, drawn on canvases. The name's grid takes a contact shadow and a long soft cast; the pillar objects sit on the same grid under the same light, each throwing a soft shadow as long as it is tall, and the standing Valora sign throws one shaped like its letters.

### Shadow Vocabulary
- **Panel** (`box-shadow: 0 1px 0 oklch(100% 0 0 / 0.04) inset, 0 24px 48px -28px oklch(0% 0 0 / 0.8)`): raised panels and image frames on night.
- **Sheet** (`box-shadow: 0 1px 1px oklch(19% 0.01 270 / 0.05), 0 12px 28px -16px oklch(19% 0.01 270 / 0.3)`): screenshots, the comparison and lens figures, and callouts on paper.
- **Sheet lift** (`box-shadow: 0 2px 2px oklch(19% 0.01 270 / 0.06), 0 26px 44px -22px oklch(19% 0.01 270 / 0.4)`): a sheet raised by interaction.
- **Cast** (`text-shadow: 0.012em 0.04em 0.025em oklch(0% 0 0 / 0.6), 0.03em 0.15em 0.07em oklch(0% 0 0 / 0.55)`): the built name's shadow on its grid, light from the upper left. Opening only.
- **Scene shadow** (black at 0.62, blurred 0.07em, thrown 0.18em right and 0.6em forward per em of height, drawn on the canvas): under every object in the pillar scenes.

### Named Rules
**The One Step Rule.** A surface is either on the ground or one step above it. No stacks of cards, no glow, no gradient panels.

**The Glass Belongs to the Parts Rule.** Translucency describes only small 3D parts: the opening's toggle track. Device screens and boards in the pillar scenes are opaque night, and panels, cards, the header and every sheet stay opaque.

## Shapes

Rectangles with softened corners. Panels follow the radius token (10px); image frames and the 3D art panels take 0.8 of it (8px); tabs cap at 6px. Every control caps at 10px through `min(var(--t-radius), 10px)`, so no button can ever become a pill. The Menu button takes the small radius (6px). The case-study version switch is one 10px outline around three joined segments; only its outer corners are rounded. The picture stage below it takes the 8px frame corners, with its state label tucked into the top left one. Some instruments stay fully square: focus outlines and the 8px status marks. Phone screenshots keep the device's own proportional rounding (11% / 5%). The only circles are the numbered pins on case-study screenshots and in the How I work line, and the step rings on its plan.

**The Frame Rule.** Every picture, and every 3D art panel, sits in the same frame: 8px corners (`--frame-r`), a 1px hairline drawn just outside its edge, and the ground's shadow (panel on night, sheet on paper). The hairline is dark on paper (`oklch(19% 0.01 270 / 0.1)`) and light on night (`oklch(95% 0.006 85 / 0.1)`), and doubles where the picture's own edge would melt into the ground: a light-edged picture on paper, a dark-edged one on night. The edge tone is measured at build time (`scripts/edge-tone.mjs`, stored as `edge` in images.json and set on the img as `data-edge`). Phone screens keep their device rounding inside the same hairline.

**The Readable Screen Rule.** A desktop screenshot shrunk to the width of a phone cannot be read, so at 640px and below every such picture on a case page carries one line under it, "Enlarge" with a plus (13px, 44px tap area; `Enlarge.jsx`, switched on by `enlarge` in the content file). It opens a full-screen night sheet: a 60px bar with the caption and Close, and the picture 960px wide, scrolling both ways, opened on the part the text talks about (`enlarge` is that point, 0 to 1 across). Escape, Close and the back gesture all return to the same place. Wide maps and rows of phones keep their sideways strip instead, opened on something whole (`start`). Captions never say "beside", since on a phone the list is below.

**The Light 3D Rule.** The 3D scenes stay cheap enough that scrolling never waits on them: motion is transform and opacity only (all of it runs on the compositor), soft shadows are painted (box-shadow, or a blur inside the SVG) rather than CSS `filter` blurs, which force 3D layers to be redrawn, and every art panel carries `content-visibility: auto` so off-screen scenes are skipped entirely. Each scene pauses its animations when its section leaves the screen, and all of them hold still while the page is being smooth-scrolled (`html.lenis-scrolling`), resuming when it settles.

## Components

### Buttons
Squared and plain, never pills.
- **Shape:** gently softened rectangle (10px, capped), 48px tall, 20px side padding, 1px border.
- **Primary on night:** lavender fill with graphite text; hover lightens to lavender hover. Used once per view for the main action ("See the work").
- **Primary on paper:** violet fill with near-white text; hover darkens to violet hover.
- **Night line:** transparent with a 35% warm-white border; hover fills warm white with graphite text. Used for LinkedIn, Behance and the CV.
- **Ink:** carbon fill on paper; hover turns violet.
- **Press:** translate 1px down over 140ms. Trailing arrows nudge 2 to 3px on hover.
- **Text action:** a plain underlined link (e.g. "Email me") sits beside the primary button rather than a second filled button; on night it hovers to lavender.

### Navigation
A sticky 60px bar: wordmark, then Work, About, Contact in the control style. The wordmark is a small copy of the built name: under a pointer its letters rise 3px on violet walls, spreading outwards from the cursor (16ms a letter), and the letter beneath the cursor sinks to 1px like a key. A press lays the word flat (90ms) and its release sends a 7px wave out from the pressed letter (440ms, 26ms a letter). Focus raises the letters too. Reduced motion only turns the name to the accent. Contact is the one action in the bar, so it carries a hairline outline (6px corners, 36px tall, the nav-button); hover and the active state turn the outline to the accent. There is no clock and no language switch: the site is English only, and the old /bg/ addresses are small static pages that send visitors on to the English page (hash kept). The CV download is not in the header: it lives only in the contact section. Work and About carry a 2px accent bar under the active link that draws in from the side the visitor came from (left from the top of the page, right from Contact; 560ms), slides between the two links (460ms) and draws back out faster than it came (300ms): towards Contact when its outline takes over, to the left at the top of the page. With reduced motion it appears and disappears at once. Clicking a link glides the page to its section over 1.6s, easing in and out; on the home page the wordmark glides back to the top the same way instead of reloading the page. Reduced motion jumps straight there. The bar's colours, accent included, follow the ground beneath it (lavender over night, violet over paper) and gain a hairline once scrolled. At 640px and below the header keeps the wordmark and a Menu button (the same outline, 44px tall); the links move into a full-screen menu under the bar: Work, About and Contact as 64px rows in h3 size, each with a hairline below and the sheet's top edge as the only rule above. The email address and the LinkedIn, Behance and GitHub links sit at the foot of the sheet, in thumb reach. The sheet fades in while the rows drop in one after another (55ms apart, then the contact details); reduced motion shows it all at once. Menu toggles to Close (two bars turning into an X), Escape closes and returns focus, a link closes it, the page underneath does not scroll, and it closes itself if the screen grows past 640px.

**Case-study list ("On this page", above 1200px):** a reading track. The rule under the current row fills with the accent (2px) in step with the scroll, measured where the section crosses a line 30% down the screen; once the section is read the line thins to 1px at 55% and a 6px accent mark pops in at the right. Scrolling back undoes it, and the marks stay past the last section. It runs on CSS scroll timelines, so nothing is measured while scrolling; browsers without them draw each line in one go, and reduced motion shows the states without movement.

### Cards / Containers
- **Corner Style:** panel radius (10px).
- **Background:** graphite-raised on night.
- **Shadow Strategy:** the Panel shadow.
- **Border:** 1px graphite-rule.
- **Internal Padding:** 24px.
Most groupings are not boxed at all: pillars, work cards, metadata rows and case-study blocks are separated by a single top rule instead.

### Pillars and their Scenes
Three practices, each opened by a scene in the opening's plane and materials, above a 620 title, a lede and a proof list marked with short lavender dashes (8 by 2px). Each scene is one canvas (`src/components/pillarScenes.js`, on the stage in `sceneStage.js`, drawn with `sceneKit.js`), fitted to its art box, on a drafting grid that runs past the box on every side. Screens are opaque night faces on banded violet walls; raised parts are white, a token colour or dim graphite, all with the name's three wall bands. The shared art height (280 to 340px) keeps the three titles on one line.
- **Build:** the first time a scene comes into view it sketches itself, fills and rises in about 1.4s, then plays its story once and rests. Side by side they take turns: the sign stands, the order travels, then the colour changes. Nothing loops.
- **Answers:** parts with an action sink under the pointer like the letters of the name, the board turns up to 2.6 degrees, and one bordered button at the lower right plays the story again. What happened is announced to screen readers.
- **Product design ("Send an order"):** the order leaves the guest's phone, goes New, Cooking, Ready on the kitchen board (the column's header lights) and lands on a table on the waiter's phone, which lights with the ready card (about 3.9s).
- **Design systems ("Change the colour"):** the site's four accent steps are keys; the pressed one stays down and the button, switch, card, slider and tab take on its colour, nearest first. The switch, slider and tabs work.
- **Brand and launch ("Publish a post"):** the Valora mark is drawn flat, gains its thickness and tips up to stand as a sign; its letters rock when pressed. The phone publishes posts onto a pile that stays three high.
- **Limits:** each scene stops when it leaves the screen itself; under reduced motion they stand finished and a press jumps to the next state; without scripts a still shows (`public/scenes/`, taken by `scripts/scene-stills.mjs`).

### Project Scenes
Every project page carries one scene about what the project is for, right under the heading of the section it explains, in the same plane, materials and light as the pillar scenes (`src/components/projectScenes.js`; the stage they all share is `sceneStage.js`). The night panel is as wide as the page's pictures (300 to 500px tall, frame corners) and a caption below says what the scene shows and what else can be pressed. One palette for all seven: the subject is told by the objects, never by a client's colours or logo.
- **Plater, the restaurant ("Order a dish"):** a table orders from its phone, the order reaches the kitchen screen, the pan cooks and the dish lands on that table. Tables take turns; pressing one orders from it.
- **TripTryst, the flight ("Book a flight"):** four search fields fill, the plane crosses to the other island and the hotel there lights up. The next press flies back.
- **AURA, the lap ("Run a lap"):** the runner's lap fills the day's bar on the phone and the face smiles. The dumbbell lifts when pressed.
- **Vault, the safe ("Pay by card"):** a card pays at the phone, the change goes into the slot, the wheel turns and the next lamp lights.
- **Nike, the box ("Buy as a guest"):** a shoe goes into its box and passes the four checkout steps. The member key runs the same four.
- **Amazon, the headset ("Ask for help"):** a parcel's question goes to the headset icon, the help topics ripple and one opens.
- **Luscious, the kitchen ("Cook a dish"):** three ingredients go into the pan and the dish lands on the plate. Three recipes in turn.
- **Depth:** in these scenes parts also throw their shadow on the part they stand on (`casts` on the scene). A press during a story only nudges the part; it never restarts or jams it.

### More Work Rows
Each row of the More work list opens with a small scene (`src/components/rowScenes.js`, `MoreWork.jsx`): one object per project, close up, on the shared stage. 168 to 248px wide at 8:5, on phones 38% of the screen at 5:4 with the name, type and year stacked beside it. Hairline frame, small corners; under a pointer or focus the frame turns to the accent with the row's text.
- **Nike:** a sneaker hops and lands in the next of three colourways. **Amazon:** a parcel asks, the headset rings, the answer is a tick. **TripTryst:** the plane leaves over the island and comes round again as the hotel lights up. **Luscious:** the pan is tossed and everything lands one place further.
- **Playing:** built and played once per visit, one row after another; then again whenever any part of the row is pointed at or reached with the keyboard. The row stays one link, so the scenes carry no controls. Reduced motion shows them finished and still. No photos or screenshots in this list, and no client marks on the objects.

### The Name, Built (signature)
The opening's object, decorative (`aria-hidden`); a visually hidden h1 carries the name.
- **Drawing:** one canvas (`src/components/nameScene.js`) draws the name from the font's own outlines (`src/content/name-outlines.json`, traced from Mona Sans 620 at -0.03em by `scripts/name-outlines.mjs`; run it again if the name or the font changes). Axonometric, no perspective: 56° tilt, -30° turn. Every position is in em of the word's font-size. Without scripts the same name shows as a still, real type with a text-shadow stack for walls.
- **Walls:** each letter's lower edges swept straight down, 0.21em at full height, banded into a light rim (`oklch(80% 0.1 hue)`), a violet wall (`oklch(58% 0.16 hue)`) and a darker foot (`oklch(43% 0.15 hue)`) under a warm-white face.
- **Grid:** a drafting grid larger than the word, filled graphite-raised, with lavender hairlines at 20% every 0.96em and finer ones at 8% every 0.24em. It takes the Cast shadow, which grows with each letter's height.
- **Parts:** a glass-and-solid toggle on the grid in front of the e, and a small solid block on the letters. The toggle is a real button with a flat text label just off the board ("Show the sketch" / "Build it again").
- **Sketch state:** lavender outlines with square anchor points on dashed cap, x-height and baseline guides, the board flatter (48°) and slightly smaller.
- **Motion:** once per visit the grid draws, outlines run, faces fill and walls rise left to right in under two seconds, then the block drops in. After that it only answers the visitor: a letter sinks under the pointer like a key, a click sends the block there, the board turns up to 2.6° with the cursor (a slow nod on touch), the switch folds the name into the sketch and back, and scrolling sinks the letters into the grid. The block's walk is the only loop. It draws only when something changes, stops off screen, and under reduced motion shows the finished name with an instant switch.

### Case-study instruments
On paper: a sticky table of contents with mono numbers that turn violet once read, each read section keeping a small violet mark; a findings ledger with large mono indices; a three-way version switch of joined segments in one rounded outline; screenshots with numbered circular pins (the decision lens); an outcomes table with small square status marks (filled, half, empty). An interactive order demo recreates Plater's own product UI and keeps Plater's colours scoped inside it.

### Contact
A display-size heading and lede on night, an email panel with the address underlined in lavender (2px) and a copy button that fills lavender with graphite text only after the clipboard write succeeds, then night-line buttons for the external links and CV. Below the address, past one hairline, the email bar: a labelled message field (inset on the night, 16px text so phones do not zoom, lavender caret and focus), then Send email (lavender) and Open in Gmail (night line). Send opens the visitor's own email app with the address, a subject and the message filled in, since the static site cannot send mail; an empty send asks for a message and focuses the field, and after sending the hint names the fallbacks (Gmail, copy). Without JavaScript the form still opens a mailto. When the card is too narrow for both buttons on one row, each takes the full width. On wide screens the heading lines up with the top of the card and the links with its foot.

## Do's and Don'ts

### Do:
- **Do** derive every accent shade from `--t-hue` and every corner from `--t-radius`; read the tokens, never a literal purple or radius.
- **Do** declare `data-ground="night"` or `data-ground="paper"` on each section so the header, focus, selection and caret colours follow.
- **Do** use lavender (`oklch(81% 0.1 hue)`) for every accent on night, with graphite text on lavender fills, and the deeper violet (`oklch(54% 0.2 hue)`) for every accent on paper.
- **Do** set the name and big headings in Mona Sans 620 at 100% width, and keep reading text at normal width.
- **Do** separate groups with a single hairline rule before reaching for a panel.
- **Do** animate with transforms and opacity only, pause off screen, and give every animation a still state under reduced motion.
- **Do** give every control a 44px tap area on touch screens (`pointer: coarse`), widening with padding and matching negative margin where the layout must not move, and keep text at 13px or larger on phones (the mono indices step up from 12px to 13px at 640px and below).

### Don't:
- **Don't** use pill buttons; controls cap at 10px corners.
- **Don't** put text eyebrows or kickers above headings.
- **Don't** add a theme picker or anything that changes the four root tokens at runtime.
- **Don't** place a portrait or photograph of Iliya anywhere.
- **Don't** use Martian Mono for labels, captions or prose; it is only for times and indices.
- **Don't** add glow, gradient panels or translucent card surfaces; translucency belongs only to the small 3D parts of the opening.
- **Don't** hijack scroll or add a custom cursor.
