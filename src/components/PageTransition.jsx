import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import ErrorBoundary from './ErrorBoundary.jsx';
import { CANDLES } from '../data/tools.js';
import './page-transition.css';

function Recovery({ onReady }) {
  useLayoutEffect(() => { onReady?.(); }, [onReady]);

  return (
    <main id="main-content" className="page route-error" tabIndex="-1">
      <div className="wrap">
        <h1><span role="alert">This page couldn’t load.</span></h1>
        <button type="button" onClick={() => window.location.reload()}>Reload page</button>
      </div>
    </main>
  );
}

export default function PageTransition({ destination, children }) {
  // Keep the outgoing page mounted at its scroll position until fully covered.
  // A direct deep link starts covered. The eager Home route starts uncovered.
  const [{ page, Component }, setView] = useState({
    page: destination,
    Component: destination.Component
  });
  const [phase, setPhase] = useState('idle');
  const cover = useRef(null);
  // Keep the sheet at rest while a mounted page prepares its first frame.
  const onReady = useCallback(() => {
    setPhase(current => current === 'waiting' ? 'exit' : current);
  }, []);
  let stage = phase;
  if (!Component) stage = 'loading';
  else if (page !== destination) stage = phase === 'idle' ? 'enter' : 'loading';
  const busy = stage !== 'idle';

  useLayoutEffect(() => {
    if (stage === 'idle' || stage === 'waiting') return;

    // Fetch in parallel with the sweep. Only wait for the sheet itself, never
    // the looping candles. Reduced motion has no animations to wait for.
    let cancelled = false;
    const sweep = Promise.allSettled(cover.current.getAnimations().map(animation => animation.finished));
    if (stage === 'exit') {
      sweep.then(() => { if (!cancelled) setPhase('idle'); });
    } else {
      const next = destination.load
        ? destination.load().then(module => module.default, () => Recovery)
        : destination.Component;
      Promise.all([next, sweep]).then(([Component]) => {
        if (cancelled) return;
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        setView({ page: destination, Component });
        setPhase(destination.waitForReady ? 'waiting' : 'exit');
      });
    }
    // Back/Forward can supersede a slow import while the sheet is still up.
    return () => { cancelled = true; };
  }, [destination, stage]);

  return (
    <>
      <div inert={busy} aria-busy={busy}>
        {children}
        <ErrorBoundary key={page.path} fallback={<Recovery onReady={onReady} />}>
          {Component && <Component onReady={onReady} />}
        </ErrorBoundary>
      </div>
      <div className={busy ? 'page-cover' : undefined} role="status" aria-atomic="true">
        {busy && (
          <div className="page-sheet" data-stage={stage} ref={cover}>
            <div className="page-candles" aria-hidden="true">
              {CANDLES.map((color, i) => (
                <span key={color} style={{ color, '--order': i }} />
              ))}
            </div>
            <div className="page-destination">
              <span className="page-loading">Loading </span>{destination.name}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
