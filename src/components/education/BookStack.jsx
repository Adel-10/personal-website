import { useLayoutEffect, useRef } from 'react';
import { createStudy } from './study.js';

export default function BookStack({ stage, onReady }) {
  const canvas = useRef(null);
  useLayoutEffect(() => {
    const surface = canvas.current;
    const study = createStudy(surface);
    const orbit = stage.current;
    orbit.draw = study.draw;
    let lastSize, firstFrame;
    const resize = () => {
      // The canvas is a square that pans via CSS. Limit its drawing buffer on Retina.
      const size = Math.min(1536, Math.round(surface.clientWidth * window.devicePixelRatio));
      if (!size || size === lastSize) return;
      lastSize = size;
      study.resize(size);
      study.draw(orbit.position);
      if (onReady && firstFrame === undefined) firstFrame = requestAnimationFrame(onReady);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    return () => {
      cancelAnimationFrame(firstFrame);
      observer.disconnect();
      orbit.draw = null;
      study.dispose();
    };
  }, [stage, onReady]);

  return <canvas ref={canvas} />;
}
