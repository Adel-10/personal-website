import * as THREE from 'three';
import { addBooks, clothTexture } from './books.js';
import { addCap } from './cap.js';

// Azimuth and elevation in degrees for school, foundation and degree.
const poses = [
  [34, 15],
  [142, 22],
  [354, 33]
];

export function createStudy(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  // Only the camera moves. Bake the light's view of the books once.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(25, 1, .1, 32);
  const stack = new THREE.Group();
  scene.add(stack);
  const cloth = clothTexture();
  const height = addBooks(stack, cloth);
  addCap(stack, height, cloth);

  const key = new THREE.DirectionalLight(0xfff4e8, 2.2);
  key.position.set(-4, 7, 4);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -4, right: 4, bottom: -4, top: 5, near: 1, far: 16 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.blurSamples = 8;
  key.shadow.normalBias = .016;
  key.shadow.bias = -.0003;
  const rim = new THREE.DirectionalLight(0xfff1db, 1.45);
  rim.position.set(1, 3, -4);
  const fill = new THREE.DirectionalLight(0xe9edff, .96);
  fill.position.set(5, 3, 1);
  scene.add(key, rim, fill, new THREE.HemisphereLight(0xfff9f3, 0xffd3c3, 1.24));

  function draw(position) {
    const i = Math.min(Math.floor(position), poses.length - 2);
    const angle = axis => THREE.MathUtils.degToRad(
      THREE.MathUtils.lerp(poses[i][axis], poses[i + 1][axis], position - i)
    );
    const theta = angle(0);
    const phi = angle(1);
    const center = 1.45;
    const radius = 14.85;
    camera.position.setFromSphericalCoords(radius, Math.PI / 2 - phi, theta);
    camera.position.y += center;
    camera.lookAt(0, center, 0);
    renderer.render(scene, camera);
  }

  function resize(size) {
    renderer.setSize(size, size, false);
  }

  function dispose() {
    const resources = new Set();
    scene.traverse(item => {
      if (!item.isMesh) return;
      const { geometry, material } = item;
      for (const res of [geometry, material, material.map, material.bumpMap]) {
        if (res) resources.add(res);
      }
    });
    resources.forEach(res => res.dispose());
    key.shadow.dispose();
    renderer.dispose();
  }
  return { resize, draw, dispose };
}
