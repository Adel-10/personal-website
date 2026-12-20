import * as THREE from 'three';

// Solve for the allowed position of the ring on the z=0 drag plane. Each
// corner has its own depth when the card swings towards or away from us.
export function createBounds(camera, { width, height, depth, ringRadius, strapRadius }) {
  const halfH = camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const strap = new THREE.Box2();
  const card = new THREE.Box2();
  const offset = new THREE.Vector3();
  const corners = [];
  for (const x of [-width / 2, width / 2]) {
    for (const y of [-ringRadius, -ringRadius - height]) {
      for (const z of [-depth / 2, depth / 2]) corners.push(new THREE.Vector3(x, y, z));
    }
  }

  let halfWidth, halfHeight, ceiling;
  function resize(pixelHeight, topInset = 0) {
    const inset = 2 * halfH / pixelHeight; // one CSS pixel for antialiasing
    halfWidth = halfH * camera.aspect - inset;
    halfHeight = halfH - inset;
    // The fixed strap passes behind the navigation. The draggable card
    // stays below it so the entire grip remains accessible.
    ceiling = halfHeight - topInset * inset;
    const factor = 1 - strapRadius / camera.position.z;
    strap.max.set(halfWidth * factor - strapRadius, halfHeight * factor - strapRadius);
    strap.min.copy(strap.max).negate();
    // Even a sideways card must fit on very narrow phones.
    const diameter = Math.hypot(width, height + 2 * ringRadius, depth);
    return Math.min(1, 2 * halfWidth / (diameter * 1.1));
  }

  function orient(group) {
    const scale = group.scale.x;
    const r = ringRadius * scale;
    const factor = 1 - r / camera.position.z;
    card.max.set(halfWidth * factor - r, halfHeight * factor - r).min(strap.max);
    card.min.copy(card.max).negate();
    card.max.y = Math.min(card.max.y, ceiling * factor - r);
    for (const corner of corners) {
      offset.copy(corner).multiplyScalar(scale).applyQuaternion(group.quaternion);
      const perspective = 1 - offset.z / camera.position.z;
      const x = halfWidth * perspective;
      const y = halfHeight * perspective;
      card.min.x = Math.max(card.min.x, -x - offset.x);
      card.max.x = Math.min(card.max.x, x - offset.x);
      card.min.y = Math.max(card.min.y, -y - offset.y);
      card.max.y = Math.min(card.max.y, ceiling * perspective - offset.y);
    }
  }

  return { halfH, strap, card, resize, orient };
}

// Remove velocity into the wall without losing motion along it.
export function contain(point, previous, box) {
  for (const axis of ['x', 'y']) {
    const value = THREE.MathUtils.clamp(point[axis], box.min[axis], box.max[axis]);
    if (value !== point[axis]) previous[axis] = point[axis] = value;
  }
}
