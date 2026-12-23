import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import SiteHeader from '../ui/SiteHeader';
import Reader from './Reader';
import Compare from './Compare';
import Findings from './Findings';
import RecordMap from './RecordMap';
import Finder from './Finder';
import { About, Footer, Request, Services } from './Services';
import { loadHomeData } from './data';
import { CITED } from './deals';
import { EMAIL, openRequest, product } from './offers';
import { reducedMotion } from './shared';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [finding, setFinding] = useState(false);
  const [place, setPlace] = useState(null);
  const [cite, setCite] = useState(null);
  const lenis = useRef(null);
  const ready = Boolean(data || error);

  useEffect(() => { loadHomeData().then(setData).catch((e) => setError(String(e.message ?? e))); }, []);

  const goTo = useCallback((id, immediate = false) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis.current) lenis.current.scrollTo(el, { immediate, duration: 1.1 });
    else el.scrollIntoView();
  }, []);

  // Smooth scroll, tied to ScrollTrigger. Off when the visitor asks for less motion.
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const l = new Lenis({ lerp: 0.13, anchors: { duration: 1.1 } });
    lenis.current = l;
    l.on('scroll', ScrollTrigger.update);
    const tick = (t) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);

  // Links such as prismsiting.com/#team arrive before the sections exist.
  useEffect(() => {
    if (!ready) return undefined;
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) goTo(id, true);
    });
    return () => cancelAnimationFrame(raf);
  }, [ready, goTo]);

  const onPlace = useCallback((id) => { setPlace(id); goTo('map'); }, [goTo]);
  const onDeal = useCallback((key) => { goTo('compare'); setCite(CITED.find((c) => c.deal.key === key)?.id ?? null); }, [goTo]);

  return (
    <div className="home">
      <a href="#compare" className="skip">Skip to the deals</a>
      <SiteHeader onFind={() => setFinding(true)} onSample={() => openRequest('Agreements sample')} />
      <main id="main">
        <PaidNote />
        <Reader />
        <Compare open={cite} setOpen={setCite} />
        <Findings />
        {error && <p className="wrap load-error">The Illinois map didn’t load. Reload the page, or open the <a href="/illinois">tracker</a>.</p>}
        {data ? <RecordMap data={data} place={place} setPlace={setPlace} onFind={() => setFinding(true)} /> : !error && <div className="state-wait" data-section-tone="slate" />}
        <Services />
        <About />
        <Request />
      </main>
      <Footer />
      <Finder open={finding} setOpen={setFinding} data={data} onPlace={onPlace} onDeal={onDeal} />
    </div>
  );
}

// Shown after Stripe sends a buyer back with ?paid=<product>.
function PaidNote() {
  const [p] = useState(() => {
    if (typeof window === 'undefined') return null;
    const key = new URLSearchParams(window.location.search).get('paid');
    return key ? product(key) : null;
  });
  const [open, setOpen] = useState(true);
  if (!p || !open) return null;
  return (
    <div className="paid-note" role="status">
      <div>
        <p className="paid-title">Payment received for {p.name}</p>
        <p>
          Stripe is emailing your receipt. Quentin will write to you from {EMAIL} to get started
          {p.key === 'rules-watch' ? ' and confirm the places you want watched' : ''}.
        </p>
      </div>
      <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Got it</button>
    </div>
  );
}
