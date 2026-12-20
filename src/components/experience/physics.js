// Use a fixed 60 Hz simulation. All distances are in world units, with a
// ten-unit-high viewport at z=0. The same bodies live through both paths.
export const HEIGHT = 10;
export const FOV = 38;
export const CAMERA_Z = HEIGHT / (2 * Math.tan(FOV * Math.PI / 360));

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function createField(count) {
  const random = randomSequence(9427);
  const balls = Array.from({ length: count }, (_, i) => {
    const size = random();
    const radius = size < .3 ? .33 + random() * .15 :
      size < .8 ? .49 + random() * .20 : .76 + random() * .22;
    return {
      radius, mass: radius ** 3, glass: random() < .22, tint: random(),
      phase: i * 2.39996, x: random() - .5, y: random() - .5, z: random() - .5,
      vx: 0, vy: 0, vz: 0
    };
  });
  let width, center, scale, depth, horizontal, vertical;

  function resize(aspect, middle, room) {
    const oldWidth = width;
    width = HEIGHT * aspect;
    center = (.5 - middle) * HEIGHT;
    // A shallower pile on narrow screens leaves the text above it readable.
    scale = Math.min(1.16, .94 * Math.sqrt(width / 17.8 * 96 / count), width / 4.6, Math.max(.5, room * 2));
    depth = 2.16 * scale;
    horizontal = .00155 * Math.max(.4, 1.75 / aspect);
    vertical = .011 * Math.min(2, aspect / 1.7);
    for (const b of balls) {
      b.r = b.radius * scale;
      if (oldWidth) {
        b.x *= width / oldWidth;
      } else {
        b.x *= width * .76;
        b.y = center + b.y * room * 7;
        b.z *= depth * 1.6;
      }
    }
  }

  function collide(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const reach = a.r + b.r;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= reach * reach || d2 < 1e-12) return;
    const d = Math.sqrt(d2);
    const fa = b.mass / (a.mass + b.mass), fb = 1 - fa;
    const correction = (reach - d) * .64 / d;
    const ca = fa * correction, cb = fb * correction;
    a.x -= dx * ca; a.y -= dy * ca; a.z -= dz * ca;
    b.x += dx * cb; b.y += dy * cb; b.z += dz * cb;
    const speed = ((b.vx - a.vx) * dx + (b.vy - a.vy) * dy + (b.vz - a.vz) * dz) / d2;
    if (speed >= 0) return;
    const ia = speed * fa * 1.06, ib = speed * fb * 1.06;
    a.vx += dx * ia; a.vy += dy * ia; a.vz += dz * ia;
    b.vx -= dx * ib; b.vy -= dy * ib; b.vz -= dz * ib;
  }

  function walls(b, gravity) {
    const side = width / 2 - b.r;
    const back = depth - b.r;
    if (Math.abs(b.x) > side) {
      if (b.x * b.vx > 0) b.vx *= -.5;
      b.x = Math.sign(b.x) * side;
    }
    if (Math.abs(b.z) > back) {
      if (b.z * b.vz > 0) b.vz *= -.36;
      b.z = Math.sign(b.z) * back;
    }
    if (b.y + b.r > HEIGHT / 2) {
      b.y = HEIGHT / 2 - b.r;
      if (b.vy > 0) b.vy *= -.42;
    }
    if (b.y - b.r < -HEIGHT / 2) {
      b.y = b.r - HEIGHT / 2;
      if (b.vy < 0) b.vy = b.vy < -.048 ? -b.vy * (.3 + .35 * gravity) : 0;
      b.vx *= .91;
      b.vz *= .91;
    }
  }

  function repel(b, pointer) {
    const projection = 1 - b.z / CAMERA_Z;
    const dx = b.x - pointer.x * projection;
    const dy = b.y - pointer.y * projection;
    const reach = b.r + scale * (pointer.down ? 2.8 : 1.85);
    const dist = Math.hypot(dx, dy);
    if (dist >= reach) return;
    const force = pointer.strength * (1 - dist / reach) ** 2 * (pointer.down ? .24 : .116);
    b.vx += force * (dx / (dist || 1) + pointer.dx * .5);
    // A tap can scoop a resting ball up, even at the bottom of the screen.
    b.vy += force * (dy / (dist || 1) + pointer.dy * .5 + (pointer.down ? .85 : 0));
    b.vz += force * b.z * .18;
  }

  function step(time, gravity, pointer) {
    const float = 1 - gravity;
    const damping = .905 + .078 * gravity;
    for (const b of balls) {
      if (float) {
        const angle = time * .74 + b.phase;
        b.vx += (Math.sin(angle) * .0025 - b.x * horizontal) * float;
        b.vy += (Math.cos(angle * 1.3) * .0035 + (center + .13 * Math.sin(time) - b.y) * vertical) * float;
        b.vz += (Math.cos(angle) * .002 - b.z * .008) * float;
      }
      b.vy -= gravity * .016;
      if (pointer?.strength) repel(b, pointer);
      b.x += b.vx = Math.max(-.48, Math.min(.48, b.vx * damping));
      b.y += b.vy = Math.max(-.48, Math.min(.48, b.vy * damping));
      b.z += b.vz *= damping;
    }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        for (let j = i + 1; j < balls.length; j++) collide(a, balls[j]);
        walls(a, gravity);
      }
    }
  }
  return { balls, resize, step };
}
