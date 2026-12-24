import { useLayoutEffect, useRef, useState } from 'react';
import { createDither, smooth } from './dither.js';

// Distances in viewport heights. Each turn has a flat spot around the front
// of the cylinder so small wheel/touch movements leave the text square on.
const INTRO = 1.5;
const STEP = 0.92;
const HOLD = 0.18;
const motionQuery = '(prefers-reduced-motion: reduce)';

function positionOf(index, count) {
  if (index < 0) return 0;
  if (index >= count - 1) return 1;
  return (INTRO + index * STEP) / (INTRO + STEP * (count - 1) + HOLD);
}

export default function useSkillScroll(root, count) {
  const [stacked, setStacked] = useState(() => window.matchMedia(motionQuery).matches);
  const [current, setCurrent] = useState(-1);
  const distance = useRef(0);
  const restoreCard = useRef(null);

  function goTo(index) {
    if (stacked) {
      root.current.querySelector('.skill-card').scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo({ top: positionOf(index, count) * distance.current, behavior: 'smooth' });
    }
  }

  useLayoutEffect(() => {
    const page = root.current;
    const hero = page.querySelector('.skills-hero');
    const copy = page.querySelector('.skills-copy');
    const enterButton = page.querySelector('.skills-enter');
    const art = createDither(page.querySelector('canvas'));
    const orb = page.querySelector('.skills-orb');
    const collection = page.querySelector('.skills-collection');
    const controls = page.querySelector('.skills-controls');
    const camera = page.querySelector('.skills-camera');
    const wheel = page.querySelector('.skills-cylinder');
    const cards = [...wheel.children];
    const nav = document.querySelector('nav');
    const motion = window.matchMedia(motionQuery);
    const total = INTRO + STEP * (count - 1) + HOLD;
    let frame, progress, previousIntro, previousTurn, selected;

    function paintIntro(intro) {
      art?.draw(intro);
      const exit = smooth(0, 0.28, intro);
      copy.style.opacity = 1 - exit;
      copy.style.transform = `translateX(${-12 * exit}%) scale(${1 - 0.12 * exit})`;
      enterButton.style.visibility = exit === 1 ? 'hidden' : '';

      const enter = smooth(0.55, 1, intro);
      collection.style.visibility = !stacked && !enter ? 'hidden' : '';
      collection.style.opacity = stacked ? 1 : smooth(0.55, 0.8, intro);
      controls.style.opacity = smooth(0.83, 1, intro);
      camera.style.transform = stacked ? '' : `scale(${0.1 + 0.9 * enter})`;
    }

    function rotate(turn) {
      wheel.style.setProperty('--rotation', `${-turn * 360 / count}deg`);
      cards.forEach((card, i) => {
        // The cylinder wraps geometrically, but the reading order has two ends.
        const stepsAway = Math.abs(i - turn);
        const dim = 1 - 0.65 * smooth(0.08, 0.95, stepsAway);
        card.style.opacity = stacked ? 1 : dim * (1 - smooth(1, 1.45, stepsAway));
      });
    }

    function paint() {
      frame = null;
      progress = stacked ? 0 : Math.max(0, Math.min(1, window.scrollY / distance.current));
      const time = progress * total;
      const intro = Math.min(time / INTRO, 1);
      if (intro !== previousIntro) {
        paintIntro(intro);
        previousIntro = intro;
      }

      const position = Math.max(0, Math.min(count - 1, (time - INTRO) / STEP));
      const start = Math.floor(position);
      const turn = start + smooth(HOLD, 1 - HOLD, position - start);
      if (turn !== previousTurn) {
        rotate(turn);
        previousTurn = turn;
      }
      const active = intro < 0.83 ? -1 : Math.round(turn);
      if (selected !== active) {
        selected = active;
        setCurrent(active);
      }
    }

    function scroll() {
      if (!stacked && frame == null) frame = requestAnimationFrame(paint);
    }

    function measure() {
      const top = Math.ceil(nav.getBoundingClientRect().bottom) + 12;
      page.style.setProperty('--skills-top', top + 'px');
      const tallest = Math.max(...cards.map(card => card.offsetHeight));
      const bottom = parseFloat(getComputedStyle(page).getPropertyValue('--skills-bottom'));
      const fits = tallest + top + bottom <= window.innerHeight && hero.offsetHeight <= window.innerHeight + 1;
      const useStack = motion.matches || !fits || !art;
      if (useStack !== stacked) {
        // Keep the reader on the same category across layout or motion changes.
        restoreCard.current = stacked
          ? cards.findLastIndex(card => card.getBoundingClientRect().top <= window.innerHeight / 2)
          : selected ?? -1;
        setStacked(useStack);
        return;
      }

      page.style.setProperty('--skills-travel', total * 100 + 'svh');
      const span = Math.max(1, page.offsetHeight - window.innerHeight);
      if (restoreCard.current !== null) {
        const index = restoreCard.current;
        restoreCard.current = null;
        if (stacked && index >= 0) cards[index].scrollIntoView({ block: 'start', behavior: 'instant' });
        else window.scrollTo({ top: positionOf(index, count) * span, behavior: 'instant' });
      } else if (!stacked && progress != null && span !== distance.current) {
        window.scrollTo({ top: progress * span, behavior: 'instant' });
      }
      distance.current = span;
      art?.resize(orb);
      previousIntro = undefined;
      cancelAnimationFrame(frame);
      paint();
    }

    measure();
    const observer = new ResizeObserver(measure);
    [hero, nav, ...cards].forEach(el => observer.observe(el));
    motion.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', scroll);
    };
  }, [root, count, stacked]);

  return { current, stacked, goTo };
}
