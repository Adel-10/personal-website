import { lazy, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import RendererBoundary from '../RendererBoundary.jsx';
import './intro.css';

const Well = lazy(() => import('./Well.jsx'));
const sessionKey = 'portfolio:entered';
const reducedMotion = '(prefers-reduced-motion: reduce)';

function firstVisit(pathname) {
  if (pathname !== '/' || !['/', '/index.html'].includes(window.location.pathname)) return false;
  try {
    return !sessionStorage.getItem(sessionKey) && !matchMedia(reducedMotion).matches;
  } catch {
    return false;
  }
}

function SkipEntrance({ skip }) {
  useLayoutEffect(skip, [skip]);
  return null;
}

function Entrance({ finish, skip }) {
  const scroll = useRef(null);

  useLayoutEffect(() => {
    const page = scroll.current;
    const motion = matchMedia(reducedMotion);
    const preference = () => { if (motion.matches) skip(); };
    page.focus({ preventScroll: true });
    preference();
    motion.addEventListener('change', preference);
    return () => motion.removeEventListener('change', preference);
  }, [skip]);

  function enter() {
    const page = scroll.current;
    if (!page.querySelector('canvas')) return skip();
    page.scrollTo({ top: page.scrollHeight, behavior: 'smooth' });
  }

  return (
    <main ref={scroll} className="well" tabIndex="-1" aria-label="Interactive introduction"
      onKeyDown={event => { if (event.key === 'Escape') skip(); }}>
      <div className="well-stage">
        <RendererBoundary fallback={<SkipEntrance skip={skip} />}>
          <Well scroll={scroll} finish={finish} />
        </RendererBoundary>
        <div aria-hidden="true" className="well-click">(click)</div>
        <button type="button" className="well-enter" aria-label="Scroll down to enter the portfolio" onClick={enter}>
          <svg width="22" height="34" viewBox="0 0 22 34" fill="none" aria-hidden="true">
            <path d="M11 2v27m-8-8 8 8 8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div className="well-travel" aria-hidden="true" />
    </main>
  );
}

// Lives above the routes. The first URL decides eligibility even if the user
// visits another page and comes back, or reloads partway through the dive.
export default function HomeEntrance({ children }) {
  const { pathname } = useLocation();
  const [phase, setPhase] = useState(() => firstVisit(pathname) ? 'intro' : 'site');
  const skip = useCallback(() => setPhase('site'), []);
  const finish = useCallback(() => setPhase('landing'), []);

  useLayoutEffect(() => {
    try {
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // Storage is disabled. Keep the portfolio accessible without it.
      skip();
    }
  }, [skip]);

  useLayoutEffect(() => {
    if (pathname !== '/') skip();
  }, [pathname, skip]);

  if (phase === 'intro' && pathname === '/') {
    return <Entrance finish={finish} skip={skip} />;
  }
  return (
    <>
      {children}
      {phase === 'landing' && <div className="well-landing" aria-hidden="true" onAnimationEnd={skip} />}
    </>
  );
}
