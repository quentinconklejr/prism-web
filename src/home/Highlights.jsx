import { PAGES } from '../deals/record';

// The highlighter over a page image. Boxes are shares of the page's width and height.
export function Highlights({ cites, on, delay = 0 }) {
  return cites.flatMap((key) => PAGES[key].boxes.map(([x, y, w, h], i) => (
    <span
      key={`${key}-${i}`}
      className={`hl${on(key) ? ' is-on' : ''}`}
      style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`, transitionDelay: `${delay + i * 260}ms` }}
    />
  )));
}
