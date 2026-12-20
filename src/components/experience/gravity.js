import { smooth } from '../../useExperienceScrolly.js';
import { createField, HEIGHT } from './physics.js';
import { createScene } from './scene.js';

const STEP = 1 / 60;
const SWITCH_MS = 850; // Match .xp-intro's horizontal slide.

export function createGravity(canvas, scroll) {
  const field = createField(canvas.clientWidth < 768 ? 54 : 96);
  const scene = createScene(canvas, field.balls);
  const pointer = { strength: 0, down: false };
  let w, h, middle, room, lastProgress;
  let raf, lastFrame, firstFrame, held = false;
  let time = 0, accumulator = 0, resting = 0;
  let path = scroll.path, target = path, from = path, switchedAt = 0;

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    middle = scroll.center;
    room = scroll.room;
    field.resize(w / h, middle, room);
    scene.resize(w, h, window.devicePixelRatio);
    lastProgress = undefined;
    resting = 0;
    wake();
  }

  function wake() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    raf = null;
    if (!w || !h) return;
    if (middle !== scroll.center || room !== scroll.room) resize();
    firstFrame ??= now;
    if (target !== scroll.path) {
      from = path;
      target = scroll.path;
      switchedAt = now;
    }
    const previousPath = path;
    path = from + (target - from) * smooth(0, SWITCH_MS, now - switchedAt);
    const previousTime = time;
    const gravity = smooth(.115, .53, scroll.progress);
    if (gravity < 1 || pointer.strength) resting = 0;
    // Keep the settled pile asleep even during a palette change. Only a
    // disturbance, a resize or returning to the title wakes up the physics.
    if (resting < 5) {
      accumulator += lastFrame ? Math.min(.067, (now - lastFrame) / 1000) : STEP;
      while (accumulator >= STEP) {
        time += STEP;
        field.step(time, gravity, pointer);
        pointer.down = held;
        if (!pointer.down) pointer.strength = Math.max(0, pointer.strength * .78 - .025);
        if (gravity === 1) resting += STEP;
        accumulator -= STEP;
      }
    }
    const entrance = scroll.progress ? 0 : (1 - Math.min(1, (now - firstFrame) / 1050)) ** 3;
    // On high-refresh displays a frame can arrive between simulation ticks.
    if (previousTime !== time || previousPath !== path || lastProgress !== scroll.progress) {
      scene.draw(scroll.progress, path, entrance);
      lastProgress = scroll.progress;
    }
    lastFrame = now;
    if (resting < 5 || path !== target) wake();
  }

  function move(event) {
    if (!event.isPrimary || event.target.closest('button, nav, a')) return;
    // Screen coordinates on the plane through the middle of the field.
    const x = (event.clientX - w / 2) * HEIGHT / h;
    const y = (h / 2 - event.clientY) * HEIGHT / h;
    if (resting >= 5 && y > .4) return;
    const recent = event.timeStamp - pointer.last < 85;
    const dx = recent ? x - pointer.x : 0;
    const dy = recent ? y - pointer.y : 0;
    const speed = Math.hypot(dx, dy);
    pointer.x = x;
    pointer.y = y;
    pointer.dx = dx / (speed || 1);
    pointer.dy = dy / (speed || 1);
    pointer.last = event.timeStamp;
    pointer.down = held = event.buttons === 1;
    pointer.strength = pointer.down ? 1 : .53 + Math.min(1.25, speed * 1.7);
    wake();
  }

  function release() {
    // Preserve even a tap that began and ended between animation frames.
    held = false;
  }

  function visibility() {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = lastFrame = null;
      release();
    } else wake();
  }

  scroll.wake = wake;
  resize();
  // Start spread out instead of spending the entrance resolving overlaps.
  for (let i = 0; i < 90; i++) field.step(i * STEP, 0);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', move, { passive: true });
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', visibility);
  return () => {
    scroll.wake = null;
    cancelAnimationFrame(raf);
    observer.disconnect();
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerdown', move);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    window.removeEventListener('blur', release);
    document.removeEventListener('visibilitychange', visibility);
    scene.dispose();
  };
}
