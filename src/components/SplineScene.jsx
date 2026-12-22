import { lazy } from 'react';
import { preload } from 'react-dom';
import RendererBoundary from './RendererBoundary.jsx';

// Ported from 21st.dev "Spline Scene" (@serafim/splite) — Tailwind classes
// replaced with site CSS.
const loadSpline = () => import('@splinetool/react-spline');
const Spline = lazy(loadSpline);
export const robotScene = 'https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode';

// LOCAL PATCH: warm the two downloads during the well without starting a
// second WebGL renderer. Match the runtime's cross-origin fetch(scene).
export function preloadRobot() {
  if (navigator.connection?.saveData) return;
  preload(robotScene, { as: 'fetch', crossOrigin: 'anonymous' });
  loadSpline().catch(() => {}); // Home still handles a failed import via RendererBoundary.
}

// LOCAL PATCH: gate the scene on WebGL 2 and let Home reveal the live canvas on load.
export default function SplineScene({ scene, className, onLoad }) {
  return (
    <RendererBoundary loading={<div className="spline-loading"><span className="spline-loader" /></div>}>
      <Spline scene={scene} className={className} onLoad={onLoad} />
    </RendererBoundary>
  );
}
