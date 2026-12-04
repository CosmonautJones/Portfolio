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

"Neon signal": a dark, retro-futurist industrial look. Think field equipment
labels and arcade cabinet trim, not a terminal theme. Inspired by the palette
energy of games like Arc Raiders, but with no borrowed logos, art or fonts.

- **Signature:** the real portrait. On phones it runs full bleed with the name
  overlapping its faded bottom edge; on larger screens it blends into the page
  with soft mask fades and a neon backlight. No badges or pills above the name.
- **Logo:** a `tj` ligature. The t and j share one crossbar, and the j's dot is
  the signal lamp (`--signal`). `brand-mark.tsx` and `src/app/icon.svg` must match.
- **Palette:** near-black ground `#07090d`, panel `#0c1016`, warm ink `#ece9df`,
  muted `#9aa3ae` (light mode: paper `#edeae1`, ink `#0d1117`). Three neons
  with jobs: **blue** `#4cc9ff` for what you can act on (links, focus, primary
  buttons), **green** `#5cf0a6` for live state and evidence (status, versions),
  **red** `#ff5468` for emphasis and work in progress. Light mode uses deeper
  inks (`#0066b8`, `#00804b`, `#c4122f`) and no glow. Body text is never neon.
- **Tri-stripe:** the blue, green and red bar (`.tri-stripe`) is the signature
  ornament. Use it under display headings and in the footer, never as decoration
  inside body copy.
- **Panels:** cards are `.panel` with one cut corner and a `data-accent` of
  blue, green or red. A project card's accent follows its status. Square edges
  everywhere else; no pills, no glass, no status dots.
- **Honest status:** every project carries a status (Shipped, Beta, Playable,
  Prototype, In progress, Experiment, Hackathon, Production work). Copy says
  what exists today; plans are labelled as plans.
- **Motion:** content is visible at load. Reveal motion is a short transform
  under 300 ms, never an opacity fade from blank. Stripes draw in with
  scroll-linked animation where supported. All of it is off for reduced motion.
- **Type:** Saira (variable width, set wide) in caps for names, titles and
  labels; IBM Plex Sans for body; IBM Plex Mono for data such as versions,
  coordinates and dates.
- **Featured build:** Cursor Buddy is pinned under the hero and at the top of
  Projects (`CursorBuddySpotlight`). Its version label must match the newest
  published release.
