# PRISM Siting design system

The signed page. PRISM reads Illinois data center agreements and shows the page every number came from, so the site is built around real scanned pages, a highlighter and a deep oxblood field, the color of the folders law offices carry files in.

Compared before choosing (viewed Dec 22, 2026): Heatmap Pro (white and yellow), Enverus (green, serif), Moody's (navy, serif), Data Center Census (near-black and blue). None of them owns this color, and none of them shows a source page.

## Who the page is for

Consulting firms and land use attorneys working on an Illinois data center job. Everyone else can use the free tracker. One action comes first everywhere: ask for the sample.

## Color

| Token | Value | Role |
| --- | --- | --- |
| `--ox` | #5A1022 | Brand field, primary buttons, pauses on the map |
| `--ox-deep` | #430A18 | Pressed and hover state of the brand color |
| `--ox-tint` | #E9C9D0 | Secondary text on the brand field (8.9:1) |
| `--paper` | #FFFFFF | Pages and the main background |
| `--slate` | #E9EBEF | Second background, behind documents and the map |
| `--rule` | #CDD1D9 | Borders, county lines |
| `--ink` | #17181C | Text |
| `--ink-2` | #50545E | Secondary text (7:1 on paper, 6.3:1 on slate) |
| `--steel` | #2F5C8A | Rules adopted |
| `--mark` | #FFE64A | Highlighter |

The highlighter only ever sits on a real document page, over the words being cited. It is never a button, a background or a decoration.

Status is never shown by color alone. Pause in effect is solid oxblood, pause proposed is an oxblood outline, rules adopted is steel, other action is gray, and each is named in words.

## Typography

One family: Mona Sans, variable width. Wide and medium for headings, normal width for reading. Tabular numerals for money and dates. Sentence case everywhere.

| Step | Size / line height | Setting |
| --- | --- | --- |
| hero | clamp(44px, 6.6vw, 112px) / 0.96 | width 112, weight 560, tracking -0.035em |
| h2 | clamp(34px, 4.6vw, 72px) / 1 | width 108, weight 560, tracking -0.03em |
| h3 | clamp(20px, 1.6vw, 26px) / 1.2 | width 104, weight 600 |
| figure | clamp(40px, 5vw, 80px) / 1 | width 100, weight 560, tabular |
| lead | clamp(18px, 1.35vw, 22px) / 1.45 | weight 400 |
| body | 17px / 1.55 | weight 400 |
| small | 14px / 1.45 | weight 450 |

## Layout

- Full width up to 1560px, gutters clamp(20px, 4vw, 64px). Left aligned.
- Sections alternate field, slate and paper. The change of field marks the section, so there are no rules or labels above headings.
- Section padding clamp(88px, 11vw, 176px).

## Shape and depth

- Buttons and inputs: 6px radius. Panels: 0. Document pages: square, like paper.
- One shadow, for document pages only.

## Motion

- One long scene: the packet of documents opens, turns its pages and gets highlighted as you scroll. Everything else stays still until someone uses it.
- Ease `cubic-bezier(0.2, 0.7, 0.1, 1)`. Things you press answer in 180 to 420ms.
- Page to page moves use the browser's view transitions.
- Reduced motion: the scene becomes a plain list of pages with the highlights already on. A button in the hero and footer lets anyone switch motion on or off (`?motion=on` does the same).

## Components

- Citation button: the page number beside a figure. Opens the source page in a side sheet with the clause highlighted.
- Primary button: oxblood on light fields, white on oxblood.
- Finder: `/` or Ctrl K opens a search over every tracked place and deal.
- Held column: a deal kept for clients shows how many terms are on file and a button to ask for it. Nothing is blurred or faked.

## Deal, place and reference pages

Built as plain HTML by `npm run build` (scripts/build-pages.js) from two files: `src/deals/record.js` for agreements and `public/data/illinois-rules.csv` for local rules. Adding a row or a deal adds its page, its links and its sitemap line.

- Order on every page: the answer in words, the facts, the source, what's nearby, how to cite it.
- One tilted document page in the header, with its clause highlighted, hanging over the edge of the field. The rest of the pages sit flat in a grid lower down.
- Bars are oxblood for money promised to towns and steel for state figures.
- After changing a deal, run `python3 scripts/build-share-images.py` to redraw the link previews.

## Tools

The Illinois tracker and the nuclear map use the same header, type and colors as the site, and stay denser because people work in them. Steel blue is a good score, oxblood is the brand, a pause, or a high cost. An Illinois county picked on the nuclear map shows its data center rules from the tracker.

## Words

Plain and specific. No em dashes, no arrows in buttons, no invented logos, quotes or counts. If a document is missing, the page says "Not on file". Anything signed by one side only says so.
