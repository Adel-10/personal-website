import { useLayoutEffect, useRef, useState } from 'react';

const motionQuery = '(prefers-reduced-motion: reduce)';

export function smooth(start, end, value) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export default function useExperienceScrolly(root, active) {
  const [reduced, setReduced] = useState(() => matchMedia(motionQuery).matches);
  const field = useRef({ path: active, progress: 0, wake: null });
  const stops = useRef([0]);

  useLayoutEffect(() => {
    const page = root.current;
    const hero = page.querySelector('.xp-hero');
    const intro = hero.querySelector('.xp-intro:not([inert])');
    const nav = document.querySelector('nav');
    const roles = [...page.querySelectorAll('.xp-role')];
    const motion = matchMedia(motionQuery);
    const scene = field.current;
    if (scene.path !== active) intro.querySelector('.xp-switch').focus({ preventScroll: true });
    scene.path = active;
    let raf;

    function paint() {
      raf = null;
      const y = Math.max(0, window.scrollY);
      const positions = stops.current;
      let index = 0;
      // A long role can grow beyond one viewport. Keep its colour until the
      // next role actually enters view, including after font or size changes.
      while (index < roles.length && y >= positions[index + 1]) index++;
      let progress = index;
      if (index < roles.length) {
        const next = positions[index + 1];
        const distance = Math.min(innerHeight, next - positions[index]);
        progress += Math.max(0, 1 - (next - y) / distance);
      }
      scene.progress = progress;
      scene.wake?.();
      // Hold the heading below the floating cluster until it fades out.
      const fade = reduced ? 0 : smooth(0, .22, progress);
      hero.style.opacity = 1 - fade;
      hero.style.transform = fade > 0 && fade < 1 ? `translateY(${y}px)` : '';
      hero.style.pointerEvents = fade === 1 ? 'none' : '';
      roles.forEach((role, i) => {
        const enter = reduced ? 1 : smooth(i + .12, i + .47, progress);
        role.style.setProperty('--xp-enter', enter);
        role.style.transform = enter === 1 ? '' : `translateY(${(1 - enter) * 42}px)`;
      });
    }

    function measure() {
      const top = nav.getBoundingClientRect().bottom;
      const bottom = intro.querySelector('h1').getBoundingClientRect().top - hero.getBoundingClientRect().top;
      scene.center = (top + bottom) / (2 * innerHeight);
      scene.room = (bottom - top) / innerHeight;
      page.style.setProperty('--xp-center', `${(top + bottom) / 2}px`);
      page.style.setProperty('--xp-room', `${Math.max(0, bottom - top)}px`);
      stops.current = [0, ...roles.map(role => role.offsetTop)];
      paint();
    }

    function scroll() {
      if (raf == null) raf = requestAnimationFrame(paint);
    }
    function revealFocusedControl() {
      if (hero.style.pointerEvents === 'none') {
        window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
      }
    }
    function updateMotion() { setReduced(motion.matches); }
    const observer = new ResizeObserver(measure);
    [nav, hero, intro, ...roles].forEach(el => observer.observe(el));
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', scroll, { passive: true });
    hero.addEventListener('focusin', revealFocusedControl);
    motion.addEventListener('change', updateMotion);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', scroll);
      hero.removeEventListener('focusin', revealFocusedControl);
      motion.removeEventListener('change', updateMotion);
    };
  }, [root, active, reduced]);

  function moveTo(index) {
    const target = index === 0 ? root.current.querySelector('.xp-intro:not([inert]) .xp-switch')
      : root.current.querySelectorAll('.xp-role')[index - 1];
    target.focus({ preventScroll: true });
    window.scrollTo({ top: stops.current[index], behavior: reduced ? 'instant' : 'smooth' });
  }

  return { field, reduced, moveTo };
}
