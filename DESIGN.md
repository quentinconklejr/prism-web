# PRISM Siting design system

Dark, quiet and exact. The data is the decoration. One accent, and it means "paused".

The one memorable element is the map of Illinois drawn on its own survey grid. Illinois land is laid out in 6-mile townships (the Public Land Survey System), and most county lines follow that grid. The homepage draws the state as that grid, then lights up each place that has acted. Everything around it stays plain.

Direction chosen without the UXKIN library connected, so it is based on the rebuild brief and the subject, not on a set of compared sites.

## Color

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | #0F1214 | Page background |
| `--surface` | #161A1D | Raised panels, the offers sheet |
| `--line` | #262C31 | Hairline borders, county lines |
| `--grid` | #1C2226 | Township grid lines on the map |
| `--text` | #EDEFF1 | Primary text (16.3:1 on bg) |
| `--muted` | #9BA4AC | Secondary text (7.4:1 on bg) |
| `--faint` | #646D75 | Decorative text and large labels only (3.6:1 on bg) |
| `--amber` | #FFB020 | Pause in effect, primary buttons (bg-colored text on it, 10.3:1) |
| `--teal` | #2CC9B0 | Rules adopted |
| `--proposed` | amber outline, no fill | Pause proposed |
| `--other` | #7D8793 | Other action |

Status is never shown by color alone: every legend, caption and list item also names the status in words.

## Typography

- IBM Plex Sans for everything people read. Weights 400, 500, 600.
- IBM Plex Mono only for figures that line up: counts, dates, prices. Tabular numerals.
- Sentence case everywhere. No all-caps eyebrow labels above headings.

| Step | Size / line height | Use |
| --- | --- | --- |
| display | clamp(40px, 6vw, 76px) / 1.02, weight 600, tracking -0.02em | Hero headline |
| h2 | clamp(30px, 3.6vw, 44px) / 1.1, weight 600, tracking -0.015em | Section headings |
| h3 | 20px / 1.3, weight 500 | Item titles |
| body-lg | 19px / 1.55 | Lead paragraphs |
| body | 17px / 1.6 | Default text |
| small | 14px / 1.5 | Meta, captions |
| figure | clamp(44px, 6vw, 88px) / 1, Plex Mono 500 | Big counters |

Line length stays under 70 characters.

## Spacing and layout

- 4px base scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160.
- Content width 1240px, 24px gutters, 12 columns on desktop.
- Sections are separated by 128px on desktop and 88px on phones, plus a hairline rule.
- Text is left-aligned. Nothing is centered except single buttons inside narrow blocks.

## Shape and depth

- Radius: 2px on inputs and buttons, 0 on panels.
- No shadows. Depth comes from the surface color and hairlines.

## Components

- Primary button: amber fill, bg-colored text, 44px tall, 2px radius. Hover darkens to #E89E12. Focus ring 2px `--text` with 3px offset.
- Secondary button: 1px `--line` border, `--text`, hover border `--muted`.
- Links: `--text` with an underline offset 4px; hover turns the underline amber.
- Offers are a price sheet (rows with hairlines), not a grid of cards.
- Inputs: `--surface` fill, 1px `--line`, focus border amber.
- Callouts (sample alert, RFP callout, payment note): `--surface` panel, 1px `--line`, 3px left border in amber (time-sensitive) or teal (done).
- Trust strip: three columns split by hairlines, under the hero. Only proof that exists; outlets are named as sources the record cites, never as press coverage.
- Lead form: two-column field rows, collapsing to one under 960px. One primary button. Email is the fallback link beside it, never the first step.
- One button per product, with one verb: Start Rules Watch, Request a site screen, Request a memo, Add us to your team. "Book a call" appears once, in the hero.

## Motion

- One ease for everything: `cubic-bezier(0.2, 0.7, 0.1, 1)`. Durations 200 to 700ms.
- Hero load: the state outline draws, the headline lines rise, the counters count up. Plays once.
- The scroll story is scrubbed by scroll position (GSAP ScrollTrigger, pinned). Places light up on their dates with a short ring pulse.
- No fade-up on every section.
- Reduced motion: everything shows its final state, the story becomes a static list.

## Imagery and icons

- Only real data drawings: the map, the timeline, the calendar.
- The one raster image is the shareable 2026 chart (`npm run chart`): drawn from the CSV in these tokens, 1200x630 at 2x, with its source, dates and a worded legend on the image so it still makes sense when forwarded.
- No photos, no illustrations, no icon sets. The only glyph is the PRISM mark.

## Never

Purple or blue gradients, gradient text, glows, glass blur, emoji, three identical feature cards, pill-shaped everything, cream or beige backgrounds, terracotta, soft serif headlines, arrows appended to button text, middle-dot meta strings, "trusted by" logo bars.
