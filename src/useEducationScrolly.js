import { useLayoutEffect, useRef, useState } from 'react';
import burstConfetti from './confetti.js';

const clamp = value => Math.min(1, Math.max(0, value));
const mix = (a, b, t) => a + (b - a) * t;
function ease(a, b, value) {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export default function useEducationScrolly(ref) {
  // The lazy renderer can join at any scroll position without replaying an entrance.
  const stage = useRef({ position: 0, draw: null });
  const stops = useRef([]);
  const [current, setCurrent] = useState(0);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [stacked, setStacked] = useState(reduced);
  const [loadCard, setLoadCard] = useState(false);

  useLayoutEffect(() => {
    const page = ref.current;
    const nav = document.querySelector('nav');
    const scene = page.querySelector('.edu-scene');
    const copies = [...scene.querySelectorAll('.edu-copy')];
    const art = scene.querySelector('.edu-art');
    const id = scene.querySelector('.edu-id');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const orbit = stage.current;
    const last = copies.length - 1;
    let frame, distance, narrow, previous, stopBurst, artWidth, sceneWidth;
    let active = 0, bookOffset = 0, lastFraction = 0;
    let flat = motion.matches;
    let cardNear = false;
    let cardMounted = false;
    let slots = [];

    function showCard(needed) {
      if (needed === cardMounted) return;
      cardMounted = needed;
      setLoadCard(needed);
    }

    function progress() {
      // At first layout ScrollToTop may still be resetting the previous route.
      return distance ? clamp(window.scrollY / distance) : 0;
    }

    function paint(fraction) {
      if (flat || !distance) return;
      lastFraction = fraction;
      const step = fraction * last;
      const from = Math.min(Math.floor(step), last - 1);
      const t = step - from;
      // Each resting pose has a reading interval on both sides. The copy
      // clears before the stack crosses to the other side of the screen.
      const position = from + ease(.12, .88, t);
      if (previous === position) return;
      previous = position;
      const next = Math.round(step);
      const turn = ease(.26, .74, t);
      const drop = ease(last - .39, last - .12, step);
      const side = from === 0 ? 1 - turn : turn;
      const arc = Math.sin(turn * Math.PI);
      const x = narrow
        ? sceneWidth / 2 + bookOffset * (from === 0 ? 0 : turn)
        : mix(.28, .72, side) * sceneWidth;
      const slot = mix(slots[from], slots[from + 1], turn);
      const size = narrow ? Math.min(1, slot / artWidth * 1.12) : 1;
      const scale = size * (1 + .06 * arc);
      art.style.transform = `translate(${x}px, ${slot / 2}px) translate(-50%, -50%) scale(${scale})`;
      orbit.position = position;
      orbit.draw?.(position);

      copies.forEach((copy, i) => {
        const fade = ease(.15, .39, Math.abs(step - i));
        copy.style.opacity = 1 - fade;
        copy.style.pointerEvents = fade < .5 ? '' : 'none';
        copy.style.transform = `translateY(${(narrow ? 0 : -50)}%) translateY(${Math.sign(i - step) * fade * 28}px)`;
      });
      id.style.transform = `translateY(${(drop - 1) * 75}%)`;
      id.style.opacity = drop;
      id.inert = drop < 1;
      if (next !== active) {
        active = next;
        setCurrent(next);
      }
      // Start the lanyard before its entrance. Allow some travel on the
      // way back before releasing the second graphics context.
      if (step > last - .68) showCard(true);
      else if (step < last - .92) showCard(false);
      if (last - step < .15 && !stopBurst) stopBurst = burstConfetti(copies[last]);
    }

    function scroll() {
      if (flat || frame != null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        paint(progress());
      });
    }

    function measure() {
      const top = Math.ceil(nav.getBoundingClientRect().bottom) + 12;
      page.style.setProperty('--edu-top', top + 'px');
      const css = getComputedStyle(page);
      narrow = css.getPropertyValue('--vertical').trim() === '1';
      const room = window.innerHeight - top - parseFloat(css.getPropertyValue('--edu-bottom'));
      const heights = copies.map(copy => copy.offsetHeight);
      const useStack = motion.matches || Math.max(...heights) + (narrow ? 180 : 8) > room;
      const wasFlat = flat;
      // A shorter viewport can clamp scrollY before resize fires. Keep the
      // last rendered position, or find the visible chapter in document flow.
      const fraction = wasFlat && !useStack
        ? Math.max(0, copies.findLastIndex(copy => copy.getBoundingClientRect().top <= window.innerHeight * .55)) / last
        : lastFraction;
      flat = useStack;
      setReduced(motion.matches);
      setStacked(flat);
      page.classList.toggle('is-stacked', flat);
      if (flat) {
        if (stopBurst) stopBurst();
        showCard(!motion.matches && cardNear);
        id.inert = false;
        if (!wasFlat && active) copies[active].scrollIntoView({ block: 'start', behavior: 'instant' });
        return;
      }

      sceneWidth = scene.clientWidth;
      artWidth = art.offsetWidth;
      slots = heights.map(h => narrow ? room - h : room);
      copies.forEach((copy, i) => { copy.style.top = (narrow ? slots[i] : room / 2) + 'px'; });
      if (narrow) {
        // Preserve the degree pose and scale. Only pan the books to make
        // space on the left. The bottom wall sits above the first text line.
        const viewport = page.clientWidth;
        const span = Math.min(artWidth, slots[last] * 1.12);
        const height = Math.min(slots[last] + top - 8, viewport, 540);
        bookOffset = Math.min(viewport * .10, viewport * .5 - span * .40 - 8);
        const gap = viewport / 2 + bookOffset - span * .37;
        const center = Math.max(gap * .56, gap - height * .30);
        const width = Math.min(2 * center, height * .82);
        id.style.setProperty('--id-width', width + 'px');
        id.style.setProperty('--id-left', (center - width / 2 - (viewport - sceneWidth) / 2) + 'px');
        id.style.height = height + 'px';
      } else {
        id.style.height = Math.min(window.innerHeight * .60, sceneWidth * .42) + 'px';
      }
      const oldDistance = distance;
      distance = page.offsetHeight - window.innerHeight;
      stops.current = copies.map((_, i) => i * distance / last);
      if (wasFlat || (oldDistance && oldDistance !== distance)) {
        window.scrollTo({ top: fraction * distance, behavior: 'instant' });
      }
      previous = null;
      paint(fraction);
    }

    // In the normal reading layout only load the physics when the ID is near.
    const near = new IntersectionObserver(([entry]) => {
      cardNear = entry.isIntersecting;
      if (flat && !motion.matches) showCard(cardNear);
    }, { rootMargin: '50% 0px' });
    near.observe(id);
    const observer = new ResizeObserver(measure);
    [nav, ...copies].forEach(el => observer.observe(el));
    motion.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', scroll, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(frame);
      stopBurst?.();
      observer.disconnect();
      near.disconnect();
      motion.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', scroll);
    };
  }, [ref]);

  function goTo(index) {
    window.scrollTo({ top: stops.current[index], behavior: 'smooth' });
  }

  return { stage, current, stacked, reduced, loadCard, goTo };
}
