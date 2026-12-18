// Depth and brightness are fixed for each dot. The only clock is the scroll position.
export function smooth(start, end, value) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function makeDots(radius, colors) {
  let seed = 42;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Sample a lit sphere on a staggered halftone screen. The warped bands run
  // over the surface, so they bend and compress towards the silhouette.
  const dots = [];
  const n = Math.max(34, Math.min(60, Math.round(radius / 5)));
  const step = radius / n;
  for (let row = -n; row <= n; row++) {
    const y = (row + 0.5) / n;
    for (let col = -n; col <= n; col++) {
      const x = (col + (row % 2) * 0.5) / n;
      const r = Math.hypot(x, y);
      if (r > 1) continue;
      const z = Math.sqrt(1 - r * r);
      const a = 0.91 * x - 0.41 * y;
      const b = 0.41 * x + 0.91 * y;
      const wave = Math.sin(5 * a + 2 * z) + 0.55 * Math.cos(7 * b - 4 * z);
      const band = Math.sin(9 * b + 4 * z + 1.8 * wave);
      const light = 0.54 * z - 0.44 * b - 0.2 * a + 0.22 * band + 0.08 * wave;
      const tone = light + (random() - 0.5) * 0.42;
      const color = colors[tone > 0.84 ? 2 : tone > 0.44 ? 1 : 0];
      const size = step * (0.49 - 0.32 * smooth(-0.34, 1.18, light) + (random() - 0.5) * 0.09);
      dots.push({
        x: x / r, y: y / r, r, color, size,
        depth: 1.04 - z * 0.23 + 0.56 * (random() - 0.5),
        spread: random() - 0.5, length: random(), strength: random()
      });
    }
  }
  return dots;
}

export function createDither(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let dots, width, height, radius, originX, originY;

  function resize(orb) {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = 'round';
    const box = orb.getBoundingClientRect();
    const area = canvas.getBoundingClientRect();
    radius = box.width / 2;
    originX = box.left - area.left + radius;
    originY = box.top - area.top + radius;
    const style = getComputedStyle(canvas);
    dots = makeDots(radius, ['red', 'orange', 'yellow'].map(c => style.getPropertyValue('--c-' + c).trim()));
  }

  function draw(progress) {
    ctx.clearRect(0, 0, width, height);
    if (progress >= 1) return;

    const pan = smooth(0, 0.55, progress);
    const cx = originX + (width / 2 - originX) * pan;
    const cy = originY + (height / 2 - originY) * pan;
    const burst = smooth(0.09, 0.62, progress);
    const fade = 1 - smooth(0.79, 0.99, progress);
    const travel = 1.24 * progress ** 1.85;
    const scale = radius + (Math.max(width, height) * 0.54 - radius) * progress ** 2;
    const limit = Math.hypot(width, height);

    for (const dot of dots) {
      // Perspective projection of a point and its trailing exposure. Once a
      // point passes the camera it disappears, then retraces its path on rewind.
      const distance = dot.depth - travel;
      if (distance <= 0) continue;
      const alpha = fade * (1 - smooth(dot.strength, dot.strength + 0.28, burst * 0.96));
      if (alpha < 0.01) continue;
      const base = scale * (dot.r + burst * (0.035 + 0.15 * dot.length)) * dot.depth;
      const tail = base / distance;
      if (tail > limit) continue;
      const head = tail * (1 + burst * (0.04 + dot.length ** 3 * 0.85) / Math.max(distance, 0.25));
      const scatter = burst * dot.spread * 0.18;
      const dx = dot.x - scatter * dot.y;
      const dy = dot.y + scatter * dot.x;
      const x1 = cx + dx * tail, y1 = cy + dy * tail;
      if (x1 < -10 || x1 > width + 10 || y1 < -10 || y1 > height + 10) continue;

      const size = dot.size * (1 - burst * 0.64);
      ctx.globalAlpha = alpha;
      if (head - tail < 0.2) {
        ctx.fillStyle = dot.color;
        ctx.beginPath();
        ctx.arc(x1, y1, size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(cx + dx * head, cy + dy * head);
        ctx.strokeStyle = dot.color;
        ctx.lineWidth = size * 2;
        ctx.stroke();
        if (head - tail > 12) {
          ctx.globalAlpha = alpha * 0.12;
          ctx.lineWidth = size * 7;
          ctx.stroke();
          ctx.globalAlpha = alpha * 0.85;
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = size * 0.74;
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  return { resize, draw };
}
