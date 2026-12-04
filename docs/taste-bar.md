# Taste Bar

## Should Feel Like

- A serious software portfolio with playable evidence.
- Raycast-level utility density where tools are involved.
- A polished arcade cabinet where games and secrets appear.
- Fast, tactile, intentional, and specific.

## Should Not Feel Like

- A generic developer landing page.
- A novelty site where effects replace substance.
- A SaaS dashboard with fake metrics.
- A dark-mode template with interchangeable cards.
- A game portal that hides the developer's professional value.

## Interface Rules

- Make the primary action obvious on every page.
- Keep text compact and concrete.
- Use motion to clarify state or reward interaction, not to distract.
- Keep hidden features discoverable through fair clues.
- Keep cards and panels purposeful; do not frame every section as a card.
- Preserve keyboard and reduced-motion accessibility.

## Copy Rules

- Prefer proof over claims.
- Name the concrete thing built.
- Explain why the implementation matters.
- Avoid vague phrases like "innovative", "cutting-edge", and "passionate".

## Quality Bar

A change is strong only if it makes the visitor's next action clearer, makes a
working artifact easier to inspect, or makes the portfolio more credible.

## Visual Identity

The site borrows from engineering drawings, the artifacts of the manufacturing
software Travis worked on for eight years.

- **Signature:** a real portrait beside the introduction, with a compact crop on
  phones. Keep selected work, the resume, and contact immediately accessible.
  Playful character comes from the asymmetric portrait frame and working projects.
- **Logo:** a `tj` ligature. The t and j share one crossbar, and the j's dot is
  a square amber signal lamp. `brand-mark.tsx` and `src/app/icon.svg` must match.
- **Palette ("night blueprint"):** near-black teal ground `#070c0e`, panel
  `#0e1719`, sage-white ink `#e6efec`, muted `#93a6a1` (light mode: `#f3f6f5`,
  ink `#0b1416`). Two lamps with separate jobs: **phosphor cyan** `#6fe3e1`
  (light `#0b7c80`) marks what you can act on: links, focus, live frames;
  **amber signal** `#f0b04a` (light `#8f5205`) marks evidence and state only.
  No gradients or glass. One glow is allowed: the soft phosphor edge on a live
  featured panel (`.phosphor-edge`). Never neon, glitch, or typing effects.
- **Blueprint details:** a faint drafting grid (`.blueprint-grid`) behind the hero
  only; HUD corner brackets (`.hud-frame` + `HudCorners`) on live panels that
  tighten in 120 ms on hover; telemetry readouts (`.telemetry`) carry real values
  only, such as the build revision and coordinates.
- **Featured build:** Cursor Buddy is pinned directly under the hero and at the
  top of Projects (`CursorBuddySpotlight`). Swap it only when a newer flagship
  ships.
- **Motion:** content is visible at load. Reveal motion is a short transform
  under 300 ms, never an opacity fade from blank, and it is off for reduced motion.
- **Type:** Archivo set expanded (`font-display`, 116%) for names and titles,
  IBM Plex Sans for body and quiet sentence-case public labels; IBM Plex Mono for
  data only, in sentence case.
- **Surfaces:** rounded project cards and contact panels, pill navigation, and
  open sections with generous spacing. Keep the footer quiet and structured;
  the portrait and the featured build are the only bold moments.

