import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import pages from './record-pages.json';
import { PAYMENTS, SCENE } from './deals';
import { RequestLink, reducedMotion, setMotion } from './shared';

gsap.registerPlugin(ScrollTrigger);

const RATIO = 2200 / 1700;
// Where each step begins, as a share of the whole scroll.
const STARTS = [0.2, 0.38, 0.47, 0.55, 0.63, 0.72, 0.84];

export function Highlights({ cites, on, delay = 0 }) {
  return cites.flatMap((key) => pages[key].boxes.map(([x, y, w, h], i) => (
    <span
      key={`${key}-${i}`}
      className={`hl${on(key) ? ' is-on' : ''}`}
      style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`, transitionDelay: `${delay + i * 260}ms` }}
    />
  )));
}

const Leaf = ({ n, cites, step, className }) => (
  <div className={`leaf ${className}`}>
    <img src={`/record/2026-23-p${n}.webp`} alt="" width="1700" height="2200" decoding="async" />
    <Highlights cites={cites} on={(k) => SCENE.findIndex((s) => s.cites.includes(k)) <= step} />
  </div>
);

function Amount({ value }) {
  const ref = useRef(null);
  const cur = useRef({ n: value });
  useEffect(() => {
    const draw = () => { if (ref.current) ref.current.textContent = `$${Math.round(cur.current.n * 1e6).toLocaleString('en-US')}`; };
    if (reducedMotion()) { cur.current.n = value; draw(); return undefined; }
    const t = gsap.to(cur.current, { n: value, duration: 0.7, ease: 'power3.out', onUpdate: draw });
    return () => t.kill();
  }, [value]);
  return <span ref={ref} className="ledger-amount" aria-hidden="true">${(value * 1e6).toLocaleString('en-US')}</span>;
}

function HeroCopy({ still = false }) {
  return (
    <div className="hero-copy">
      <h1><span className="ln"><span>Read the deal</span></span> <span className="ln"><span>the last town</span></span> <span className="ln"><span>signed.</span></span></h1>
      <p className="hero-lead">
        PRISM Siting pulls the money, power, water and deadlines out of Illinois data center
        agreements, with the page number beside each one. For the consulting firms and attorneys
        working on the next deal.
      </p>
      <div className="hero-cta">
        <RequestLink topic="Agreements sample" className="btn btn-primary">Get the sample</RequestLink>
        <a className="btn btn-line" href="#compare">Compare four deals</a>
      </div>
      {still && (
        <p className="motion-note">
          Your device asks for less motion, so the animation is off. <button type="button" onClick={() => setMotion(true)}>Turn on motion</button>
        </p>
      )}
    </div>
  );
}

export default function Reader() {
  const [still] = useState(reducedMotion);
  return still ? <StillReader /> : <Scene />;
}

function Scene() {
  const root = useRef(null);
  const [step, setStep] = useState(-1);

  useLayoutEffect(() => {
    const el = root.current;
    const q = gsap.utils.selector(el);
    const packet = q('.packet')[0];
    const stage = q('.stage')[0];

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ wide: '(min-width: 961px)', narrow: '(max-width: 960px)' }, (c) => {
        const { narrow } = c.conditions;
        const vw = () => stage.clientWidth;
        const vh = () => stage.clientHeight;
        const Z = () => packet.offsetWidth;
        // Put point (u, v) of the page at (fx, fy) of the screen, at scale s.
        const at = (u, v, fx, fy, s = 1) => ({
          x: () => fx * vw() - Z() / 2 - (u - 0.5) * Z() * (typeof s === 'function' ? s() : s),
          y: () => fy * vh() - (Z() * RATIO) / 2 - (v - 0.5) * Z() * RATIO * (typeof s === 'function' ? s() : s),
          scale: s,
        });
        const heroScale = () => (narrow ? (0.74 * vw()) / Z() : (0.8 * vh()) / (Z() * RATIO));
        const endScale = () => (narrow ? (0.5 * vh()) / (Z() * RATIO) : (0.8 * vh()) / (Z() * RATIO));
        const fx = narrow ? 0.5 : 0.36;
        const fy = narrow ? 0.34 : 0.5;
        const look = (v) => at(0.5, v, fx, fy, 1);

        gsap.set(packet, { ...at(0.5, 0.5, narrow ? 0.54 : 0.77, narrow ? 1.0 : 0.57, heroScale), rotationX: 10, rotationY: -16, rotationZ: 3 });

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              let s = -1;
              STARTS.forEach((t, i) => { if (p >= t) s = i; });
              setStep(s);
              el.dataset.sectionTone = p > 0.09 ? 'slate' : 'dark';
            },
          },
        });
        tl.to(q('.hero-copy'), { yPercent: -18, autoAlpha: 0, duration: 0.08, ease: 'power1.in' }, 0.01)
          .to(q('.wash'), { scaleY: 1, duration: 0.12 }, 0.03)
          .to(q('.other-a'), { xPercent: 90, yPercent: -40, rotation: 30, autoAlpha: 0, duration: 0.13 }, 0.02)
          .to(q('.other-b'), { xPercent: 110, yPercent: 40, rotation: -22, autoAlpha: 0, duration: 0.13 }, 0.02)
          .to(packet, { ...look(0.8), rotationX: 0, rotationY: 0, rotationZ: 0, duration: 0.17 }, 0.02)
          .to(q('.leaf-cover'), { rotationY: -172, duration: 0.13 }, 0.05)
          .set(q('.leaf-cover'), { autoAlpha: 0 }, 0.18)
          .to(q('.ledger'), { autoAlpha: 1, y: 0, duration: 0.04, ease: 'power2.out' }, 0.18)
          .to(packet, { ...look(0.82), duration: 0.12, ease: 'none' }, 0.2)
          .to(q('.leaf-5'), { rotationY: -172, duration: 0.09 }, 0.31)
          .set(q('.leaf-5'), { autoAlpha: 0 }, 0.4)
          .to(packet, { ...look(0.16), duration: 0.09 }, 0.31)
          .to(packet, { ...look(0.27), duration: 0.05 }, 0.44)
          .to(packet, { ...look(0.33), duration: 0.05 }, 0.52)
          .to(packet, { ...look(0.375), duration: 0.05 }, 0.6)
          .to(packet, { ...look(0.48), duration: 0.06 }, 0.68)
          .to(packet, { ...at(0.5, 0.5, narrow ? 0.5 : 0.34, narrow ? 0.36 : 0.53, endScale), rotationZ: narrow ? 0 : -2.5, duration: 0.1 }, 0.8)
          .to({}, { duration: 0.1 }, 0.9);
      });

      // Arrival: the packet lands on the field, once.
      const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
      intro.from(q('.hero-copy .ln > span'), { yPercent: 110, duration: 1.1, stagger: 0.09 }, 0.1)
        .from(q('.hero-lead, .hero-cta'), { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.1 }, 0.55)
        .from(q('.arrive'), { yPercent: 70, rotation: 9, autoAlpha: 0, duration: 1.5, stagger: 0.12 }, 0.15);
    }, root);

    // The packet leans toward the pointer while the hero is on screen.
    const tilt = q('.tilt')[0];
    const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.9, ease: 'power3' });
    const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.9, ease: 'power3' });
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      const k = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.5));
      rx((0.5 - e.clientY / window.innerHeight) * 7 * k);
      ry((e.clientX / window.innerWidth - 0.5) * 9 * k);
    };
    const flat = () => { if (window.scrollY > window.innerHeight * 0.3) { rx(0); ry(0); } };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', flat, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', flat);
      ctx.revert();
    };
  }, []);

  const s = SCENE[Math.max(0, step)];
  let run = 0;

  return (
    <section className="reader" ref={root} data-section-tone="dark" data-scene aria-label="How a term gets read from the signed page">
      <div className="stage">
        <div className="wash" />
        <div className="desk" aria-hidden="true">
          <div className="others">
            <div className="other other-a"><img className="arrive" src="/record/dk2025-050-p1.webp" alt="" /></div>
            <div className="other other-b"><img className="arrive" src="/record/2026-50-p1.webp" alt="" /></div>
          </div>
          <div className="tilt">
            <div className="packet">
              <div className="arrive packet-in">
                <Leaf n={6} step={step} className="leaf-6" cites={['cardinal-pay1', 'cardinal-pay2', 'cardinal-pay3', 'cardinal-pay4', 'cardinal-surety']} />
                <Leaf n={5} step={step} className="leaf-5" cites={['cardinal-total']} />
                <div className="leaf leaf-cover"><img src="/record/2026-23-p1.webp" alt="" width="900" height="1165" /></div>
              </div>
            </div>
          </div>
        </div>

        <div className="on-ox"><HeroCopy /></div>

        <aside className="ledger" aria-hidden="true">
          <p className="ledger-ref"><span key={s.section} className="swap">{s.cites.length ? `Page ${s.page}, ${s.section}` : s.section}</span></p>
          <Amount value={s.amount} />
          <div className="ledger-bar">
            {PAYMENTS.map((p, i) => {
              run += p;
              const full = step <= 0 || step >= 4 ? true : run <= s.amount;
              return <span key={i} className={`${full ? 'is-full' : ''}${step === i + 1 ? ' is-now' : ''}`} style={{ flexGrow: p }}><i>${p}M</i></span>;
            })}
          </div>
          <div className="ledger-text swap" key={s.key}>
            <h2>{s.label}</h2>
            <p>{s.text}</p>
          </div>
        </aside>

        <div className="sr-only">
          <h2>Project Cardinal, Yorkville Ordinance 2026-23</h2>
          <ol>{SCENE.map((x) => <li key={x.key}>{x.section}. {x.label}: {x.text}</li>)}</ol>
        </div>
      </div>
    </section>
  );
}

// No motion: the same pages, already highlighted, laid out in order.
function StillReader() {
  return (
    <>
      <section className="reader-still on-ox" data-section-tone="dark">
        <HeroCopy still />
        <img src="/record/2026-23-p1.webp" alt="Cover of Yorkville Ordinance 2026-23" className="still-cover" />
      </section>
      <section className="still-pages" data-section-tone="slate" aria-label="Project Cardinal, read from the page">
        {[5, 6].map((n) => (
          <figure key={n}>
            <div className="leaf">
              <img src={`/record/2026-23-p${n}.webp`} alt={`Page ${n} of Yorkville Ordinance 2026-23`} width="1700" height="2200" />
              <Highlights cites={[...new Set(SCENE.filter((x) => x.page === n).flatMap((x) => x.cites))]} on={() => true} />
            </div>
            <figcaption>
              <ul>{SCENE.filter((x) => x.page === n).map((x) => <li key={x.key}><strong>{x.section}. {x.label}.</strong> {x.text}</li>)}</ul>
            </figcaption>
          </figure>
        ))}
      </section>
    </>
  );
}
