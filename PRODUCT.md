# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + Motion (user-pinned in the brief: "React, a consistent styling system, and Motion only where it adds value"). Static build hosted on GitHub Pages at the root user site `iliyadin3v.github.io` (repo `iliyadin3v.github.io`), so the base path is `/`.

## Users

Design leads, hiring managers, founders and potential collaborators deciding whether to interview or work with Iliya. They arrive from LinkedIn, Behance or a CV link, usually skim on a laptop between other tabs, sometimes on a phone. Their job: judge in under a minute whether this designer has taste, understands products and cares about details, then open one case study and read deeply enough to form interview questions.

## Product Purpose

Iliya Dinev's personal product-design portfolio. It exists to make a qualified visitor explore the projects and contact him. Success: a visitor opens the Plater case study, understands how Iliya thinks, and either emails him, opens LinkedIn or downloads the CV.

## Positioning

A product designer who is Design Lead & Marketing Specialist at Valora, the only designer on a three-person founding team shipping plater.app, a live restaurant SaaS. He connects user needs, product thinking, interaction design and brand identity across the whole surface (product UI, design system, brand, marketing site, launch content). Cybersecurity degree shows up in how he designs logins, permissions and money flows.

## Operating Context

- Visitors compare several portfolios in one sitting; the first viewport and the first case study carry the decision.
- The site links out to Behance (iliyadinev), LinkedIn (iliya-dinev-5b0940194), GitHub (iliyadin3v), and the live product (plater.bg marketing site, plater.app business portal).
- Content is in English. Plater's own product and marketing copy is Bulgarian; quote it with translation when shown. Screens of the shipped site come from its English version (plater.bg/en), with the few labels it still shows in Bulgarian set in English (scripts/english-screens.mjs).

## Capabilities and Constraints

- Static site; no backend. Contact is via mailto and external links; no form that pretends to send.
- Content lives in data files separate from presentation so Iliya can replace text and images.
- Must work fully with prefers-reduced-motion and without hover; no scroll hijacking and no custom cursor. Allowed since 2026-11-17 (user confirmed for the redesign): pinned scroll scenes that play through at normal scroll speed, and a short opening animation under one second that never blocks content.
- Figma MCP access was rate-limited on 2026-11-17; imagery comes from the live plater.bg site, Iliya's published Behance slides and local files in `D:\Work`. Figma exports can replace them later.

## Brand Commitments

- Name: Iliya Dinev. Discipline: Product Design / UI & UX / Brand Design.
- No pill-shaped buttons and no small tracked text eyebrows/kickers above headings (user called these AI slop).
- No invented employers, years of experience, awards, testimonials, research findings, results or metrics.
- Clearly label each project's status: launched product, self-initiated concept, student/course project.

## Evidence on Hand

Confirmed by Iliya on 2026-11-17 as accurate and citable:
- Design Lead & Marketing Specialist, Valora (plater.app), Sofia, June 2024 – present; only designer on a three-person founding team (CTO + one full-stack developer).
- ~60 screens across guest, waiter, kitchen and owner sides; design system of 40+ components with tokens, light/dark and per-tenant theming.
- 8 usability sessions in real restaurants with owners and waiting staff; order-taking flow flattened from four screens to two.
- Two-week release cycle; builds reviewed before going to pilot venues, including a 100-table restaurant.
- Weekly email report one pilot restaurant uses for inventory ordering.
- Brand, marketing site, LinkedIn/Instagram launch content and promo videos.
- Plater UX audit (Behance, published 2026-06-26): 2-week audit of the plater marketing site; six problems (overloaded hero, dense pricing, prominent changelog, fragmented feature narrative, dense FAQ, unsegmented contact/onboarding paths), six proposed fixes, before/after screens, comparison table, takeaways. Role on slide: UX Designer.
- Live redesigned marketing site: https://plater.bg/ (Bulgarian), which ships the audit's direction (3-step "how to start", scenario-based plan guidance, FAQ with bold one-line answers, bespoke path, changelog removed).
- Vault (self-initiated, 2025, confirmed by Iliya on 2026-11-17; the Behance case was published 2024-09-03): personal finance + crypto wallet; tested core flows with five people new to crypto; three completed a send first try, confirmation step redesigned until all five did. Files in `D:\Work\Vault`.
- UX Discovery – Apple redesign (self-initiated, 2025): heuristic audit of apple.com product pages, iOS call screen and HomePod setup.
- Course/self-initiated projects with assets in `D:\Work`: TripTryst (booking website), Aura (health tracker app), Luscious, Nike checkout redesign, Amazon customer support access. EVOLVE (e-bike) is off the site at Iliya's request (2026-12-30). Nike and Amazon sources are his Behance slides. Nike's conversion figures are targets, never results; both Amazon test rounds were run, with the same 12 people doing several tasks each (confirmed by Iliya on 2026-12-30). Confirmed self-initiated by Iliya on 2026-11-17: Aura, Nike checkout, Amazon customer support. Confirmed as work assignments by Iliya on 2026-11-17: TripTryst, EVOLVE, Luscious. Each of these projects except EVOLVE has its own page under `/work/`.
- Skills Iliya listed on 2026-11-17 for the site ("цялостен дизайн, работа с IA, A/B Test, heatmap creation, SEO optimisation"): end-to-end design, information architecture, A/B testing, heatmap analysis, SEO optimisation. He also said Aura was "used by SoftUni"; confirm what that means before stating it on the site.
- SoftUni Creative UX and UI Designer diploma (14/05/2025); Bachelor of Cybersecurity, HSSE (2021–2025).
- CV PDF approved for public download: `public/cv/Iliya-Dinev-Product-Designer-CV.pdf`.
- Contact: iliyailiyadinev@gmail.com (public on CV and current site).
- Availability: his Behance profile header reads "Available for Freelance & Fulltime" (read 2026-11-17); the contact copy cites it as what Behance lists.

Absent and must not be fabricated: testimonials, client logos, conversion or revenue metrics for the plater.bg redesign, awards. No portrait anywhere on the site, by Iliya's choice (2026-11-17): the photos he supplied are not used.

## Product Principles

1. The work leads; the interface recedes. Every effect must reveal a decision, a detail or an artifact.
2. Show thinking, not adjectives: decisions, alternatives, constraints and what changed.
3. Honest status over impressive status: launched, concept and course work are labelled as such.
4. One deep case study beats many shallow cards.
5. Usable first: keyboard, touch, reduced motion and slow connections get the complete experience.

## Accessibility & Inclusion

WCAG 2.2 AA contrast, visible focus, semantic landmarks and headings, no hover-only essentials, comfortable touch targets, full reduced-motion experience, meaningful alt text for every project image.
