import * as THREE from 'three';
import vertexShader from './surface.vert.glsl?raw';
import fragmentShader from './surface.frag.glsl?raw';

const RIPPLE_SECONDS = 1.9;

// Logarithmic rings give the lip and the inside of the well plenty of detail
// while the outermost rows extend all the way out to the horizon.
function funnel() {
  const mesh = new THREE.PlaneGeometry(1, 1, 208, 168);
  const { position, normal, uv } = mesh.attributes;
  for (let i = 0; i < position.count; i++) {
    const a = uv.getX(i) * Math.PI * 2;
    const s = uv.getY(i) * 12 - 8.5;
    const x = Math.sin(a), z = Math.cos(a);
    const r = .57 + 1.95 * Math.exp(s);
    const y = -.45 * Math.log1p(Math.exp(-4 * s));
    const slope = 1.8 / ((r - .57) * (1 + Math.exp(4 * s)));
    const scale = 1 / Math.hypot(1, slope);
    position.setXYZ(i, r * x, y, r * z);
    normal.setXYZ(i, -x * slope * scale, scale, -z * slope * scale);
    uv.setXY(i, a, s);
  }
  return mesh;
}

export function createWell(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setClearColor(0xfaf6ef);
  renderer.debug.onShaderError = () => { throw new Error('Could not render the gravity well'); };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, .03, 110);
  const ray = new THREE.Raycaster();
  const ripples = Array.from({ length: 24 }, () => new THREE.Vector4());
  const basePalette = new THREE.Vector3(1, 0, 0);
  const uniforms = {
    time: { value: 0 }, dive: { value: 0 },
    landing: { value: 0 }, ripples: { value: ripples },
    rippleCount: { value: 0 }, basePalette: { value: basePalette }
  };
  const material = new THREE.ShaderMaterial({
    vertexShader, fragmentShader, uniforms, side: THREE.DoubleSide,
    defines: { MAX_RIPPLES: ripples.length, RIPPLE_SECONDS }
  });
  const geometry = funnel();
  const well = new THREE.Mesh(geometry, material);
  scene.add(well);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    const scale = Math.min(window.devicePixelRatio, 1.65, Math.sqrt(1800000 / (w * h)));
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
  }

  // Fold each finished wave into the underlying palette. Keep the rest in
  // click order so a new wave can overtake an older one without a reset.
  function settleOldest() {
    basePalette.set(basePalette.z, basePalette.x, basePalette.y);
    ripples.push(ripples.shift());
    uniforms.rippleCount.value--;
  }

  function ripple(pointer) {
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObject(well, false)[0];
    // A ray through the open centre starts its wave at the foot of the funnel.
    const { x, y, z } = hit?.point ?? { x: 0, y: -15.3, z: 0 };
    if (uniforms.rippleCount.value === ripples.length) settleOldest();
    ripples[uniforms.rippleCount.value].set(x, y, z, uniforms.time.value);
    uniforms.rippleCount.value++;
  }

  function draw(t, pointer, dt) {
    const smooth = THREE.MathUtils.smoothstep;
    const portrait = 1 - smooth(camera.aspect, .46, 1.38);
    const orbit = (1 - smooth(t, 0, .64)) * pointer.x * .68;
    const elevation = (1 - smooth(t, 0, .54)) * pointer.y * .91;
    const height = 3.25 + portrait * 1.65 + elevation;
    const distance = 5.45 + portrait * 2.4;
    // A quadratic Bezier in the camera's radial plane. The first tangent
    // skims over the lip, the last points vertically down the central axis.
    const v = 1 - t;
    const radius = distance * v * v;
    const y = v * v * height + 2 * v * t * (height + 1.3) - t * t * 8.75;
    const tilt = Math.atan2(height + .45, distance);
    const pitch = THREE.MathUtils.lerp(tilt, Math.PI / 2, smooth(t, 0, .8));
    camera.position.set(Math.sin(orbit) * radius, y, Math.cos(orbit) * radius);
    camera.rotation.set(-pitch, orbit, 0, 'YXZ');
    camera.fov = 43.6 + 8 * portrait + 25 * smooth(t, .14, .84);
    camera.updateProjectionMatrix();

    uniforms.time.value += dt;
    while (uniforms.rippleCount.value && uniforms.time.value - ripples[0].w >= RIPPLE_SECONDS) {
      settleOldest();
    }
    uniforms.dive.value = smooth(t, .02, .45);
    uniforms.landing.value = smooth(t, .86, .985);
    renderer.render(scene, camera);
  }

  function dispose() {
    material.dispose();
    geometry.dispose();
    renderer.dispose();
    // This canvas is single-use. Release its context before Spline mounts.
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
  }
  return { draw, resize, ripple, dispose };
}
