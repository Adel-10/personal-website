import { lazy, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import RendererBoundary from '../components/RendererBoundary.jsx';
import { makeFrontCanvas } from '../components/lanyard/kclTextures.js';
import useEducationScrolly from '../useEducationScrolly.js';
import '../components/education/education.css';

const BookStack = lazy(() => import('../components/education/BookStack.jsx'));
const Lanyard = lazy(() => import('../components/lanyard/Lanyard.jsx'));

const chapters = ['School', 'Foundation year', 'Degree'];

function StaticCard() {
  const [src] = useState(() => {
    try {
      return makeFrontCanvas().toDataURL('image/png');
    } catch {
      return `${import.meta.env.BASE_URL}assets/lanyard/wordmark.webp`;
    }
  });
  return <img className="lanyard-fallback" src={src} alt="King’s College London student card" />;
}

function Chapters() {
  return (
    <>
      <article className="edu-copy edu-school">
        <div className="edu-year">2022</div>
        <h2>Ibn Khuldoon National School</h2>
        <div className="edu-meta">Bahrain · Graduated Sep 2022</div>
        <p><strong>Top of the graduating class.</strong> I received awards for academic excellence,
          personal and citizenship qualities, and physical performance.</p>
      </article>

      <article className="edu-copy edu-foundation">
        <div className="edu-year">’22–’23</div>
        <h2>Computer Science Foundation Year</h2>
        <div className="edu-meta">King’s College London<br />Sep 2022 – Jul 2023 · London</div>
        <p><strong>Three A* equivalents</strong> across Computer Science,
          Information Technology and Mathematics.</p>
      </article>

      <article className="edu-copy edu-degree">
        <div className="edu-year">’23–’26</div>
        <h2>BSc (Hons) Computer Science with Management</h2>
        <div className="edu-meta">King’s College London · Sep 2023 – Jul 2026</div>
        <p><strong>First-class honours, with distinction.</strong></p>
        <p>Key modules included Machine Learning, Software Engineering, Databases, Operating Systems,
          International Business, Money and Banking, and Business Strategy.</p>
      </article>
    </>
  );
}

export default function Education({ onReady }) {
  const main = useRef(null);
  const { stage, current, stacked, reduced, loadCard, goTo } = useEducationScrolly(main);
  const last = current === chapters.length - 1;
  const posterSrc = import.meta.env.BASE_URL + 'assets/education-books.webp';
  // Only the final fallback can release the cover. Keep the temporary image
  // keyed separately so a cached load during the WebGL probe can't count.
  const poster = <img src={posterSrc} alt="" onLoad={onReady} onError={onReady} />;

  return (
    <main id="main-content" tabIndex="-1" ref={main} className={`education${stacked ? ' is-stacked' : ''}`}>
      <h1 className="sr-only">Education</h1>
      <div className="edu-stage">
        <div className="edu-scene">
          <div className="edu-art" aria-hidden="true">
            {stacked ? poster : (
              <RendererBoundary fallback={poster} loading={<img key="loading" src={posterSrc} alt="" />}>
                <BookStack stage={stage} onReady={onReady} />
              </RendererBoundary>
            )}
          </div>
          <Chapters />
          <aside className="edu-id" aria-label="KCL student card">
            {reduced ? <StaticCard /> : loadCard && (
              <RendererBoundary fallback={<StaticCard />} loading={<StaticCard />}>
                <Lanyard />
              </RendererBoundary>
            )}
          </aside>
        </div>
        {!stacked && (
          <div className="edu-controls">
            <button className="edu-next" onClick={() => goTo(last ? 0 : current + 1)}>
              {last ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />}
              {last ? 'Back to top' : 'Scroll to explore'}
            </button>
            <div className="edu-index" role="group" aria-label="Education chapters">
              {chapters.map((label, i) => (
                <button key={label} aria-label={label} title={label} onClick={() => goTo(i)}
                  aria-current={i === current ? 'step' : undefined} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
