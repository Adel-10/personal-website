import { useEffect, useLayoutEffect, useRef } from 'react';
import { MathUtils, Vector2 } from 'three';
import { preloadRobot } from '../SplineScene.jsx';
import { createWell } from './well.js';

export default function Well({ scroll, finish }) {
  const canvas = useRef(null);
  useLayoutEffect(() => {
    const page = scroll.current;
    const surface = canvas.current;
    const scene = createWell(surface);
    const pointer = new Vector2();
    const aim = new Vector2();
    const hit = new Vector2();
    let frame, last, progress = 0, distance;

    function resize() {
      distance = Math.max(1, page.scrollHeight - page.clientHeight);
      scene.resize();
    }

    function draw(now) {
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
      last = now;
      // Complete the last stretch in the light even if scrolling stops just
      // short of the end. Cap the speed of large jumps such as the End key.
      const fraction = Math.max(0, page.scrollTop / distance);
      const target = fraction >= .92 ? 1 : fraction;
      const delta = MathUtils.damp(progress, target, 10, dt) - progress;
      progress += MathUtils.clamp(delta, -1.5 * dt, 1.5 * dt);
      pointer.lerp(aim, 1 - Math.exp(-5 * dt));
      scene.draw(progress, pointer, dt);
      if (delta || !dt) page.style.setProperty('--cue', 1 - MathUtils.smoothstep(progress, .015, .23));
      if (target === 1 && progress >= .98) {
        finish();
        return;
      }
      frame = requestAnimationFrame(draw);
    }

    function coords(event) {
      const rect = surface.getBoundingClientRect();
      return hit.set(
        2 * (event.clientX - rect.left) / rect.width - 1,
        1 - 2 * (event.clientY - rect.top) / rect.height
      );
    }
    function move(event) {
      if (event.pointerType !== 'touch') aim.copy(coords(event));
    }
    function click(event) {
      scene.ripple(coords(event));
    }
    function leave() { aim.set(0, 0); }
    function visibility() {
      cancelAnimationFrame(frame);
      last = null;
      if (!document.hidden) frame = requestAnimationFrame(draw);
    }

    try {
      resize();
      // Compile and render the first frame inside the error boundary.
      draw(performance.now());
    } catch (error) {
      scene.dispose();
      throw error;
    }
    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    surface.addEventListener('pointermove', move);
    surface.addEventListener('pointerleave', leave);
    surface.addEventListener('click', click);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerleave', leave);
      surface.removeEventListener('click', click);
      document.removeEventListener('visibilitychange', visibility);
      scene.dispose();
    };
  }, [scroll, finish]);

  useEffect(preloadRobot, []);

  return <canvas ref={canvas} aria-hidden="true" />;
}
