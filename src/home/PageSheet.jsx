import { useEffect, useRef, useState } from 'react';
import { citation, CITED } from './deals';
import { Highlights } from './Reader';

// The source page behind a figure. Opens on the cited clause, draws the
// highlighter over it, and steps through every citation with the arrow keys.
export default function PageSheet({ id, onChange, onClose }) {
  const ref = useRef(null);
  const scroller = useRef(null);
  const [inked, setInked] = useState(null);
  const i = CITED.findIndex((c) => c.id === id);
  const item = CITED[i];
  const cite = item ? citation(item.cell.cite) : null;

  useEffect(() => {
    const d = ref.current;
    if (id && !d.open) d.showModal();
    if (!id && d.open) d.close();
  }, [id]);

  const place = () => {
    const box = scroller.current;
    const img = box?.querySelector('img');
    if (!img || !cite) return;
    box.scrollTop = Math.max(0, cite.boxes[0][1] * img.offsetHeight - box.clientHeight * 0.42);
    const [x, , w] = cite.boxes.at(-1);
    box.scrollLeft = Math.max(0, img.offsetLeft + (x + w / 2) * img.offsetWidth - box.clientWidth / 2);
    window.setTimeout(() => setInked(id), 260);
  };
  useEffect(() => {
    const img = scroller.current?.querySelector('img');
    // A cached image never fires onLoad.
    if (id && img?.complete) place();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const go = (n) => onChange(CITED[(i + n + CITED.length) % CITED.length].id);
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  };

  return (
    <dialog
      ref={ref} className="sheet" aria-labelledby="sheet-title" data-lenis-prevent
      onClose={onClose} onKeyDown={onKey}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
    >
      {cite && (
        <div className="sheet-in">
          <header className="sheet-head">
            <div>
              <h2 id="sheet-title">{item.cell.v}</h2>
              <p>{item.deal.name}, {item.deal.town}. {item.row.label}.</p>
            </div>
            <button type="button" className="sheet-x" onClick={() => ref.current.close()} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </header>
          <div className="sheet-page" ref={scroller} tabIndex={0} role="group" aria-label={`Page ${cite.page} of ${cite.doc.name}`}>
            <div className="leaf" key={cite.key}>
              <img src={cite.img} onLoad={place} width="1240" height="1605" alt={`Scan of page ${cite.page} of ${cite.doc.name}, with the cited clause highlighted.`} />
              <Highlights cites={[cite.key]} on={() => inked === id} />
            </div>
          </div>
          <footer className="sheet-foot">
            <p><strong>{cite.doc.name}, PDF page {cite.page}.</strong> {cite.doc.what}.{' '}
              {cite.doc.url ? <a href={`${cite.doc.url}#page=${cite.page}`} target="_blank" rel="noreferrer">Open the city’s PDF</a> : 'Obtained by public records request.'}
            </p>
            <div className="sheet-step">
              <button type="button" onClick={() => go(-1)}>Previous</button>
              <span>{i + 1} of {CITED.length}</span>
              <button type="button" onClick={() => go(1)}>Next</button>
            </div>
          </footer>
        </div>
      )}
    </dialog>
  );
}
