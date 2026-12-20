import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { paths } from '../../data/experience.js';
import { CAMERA_Z, FOV, HEIGHT } from './physics.js';

// Pearl, pastel, candle, deep and glass. Each ball keeps its finish and shade
// as the field changes colour.
const tones = {
  blue:   ['#eef4ff', '#a8c1ff', '#3275ff', '#0a33bf', '#709fff'],
  red:    ['#fff3ef', '#ffb6b9', '#ff4d4d', '#d8143b', '#ff878c'],
  orange: ['#fff5e1', '#ffd89a', '#ff9f1c', '#e3590c', '#ffb44b'],
  yellow: ['#fffae9', '#ffed9e', '#ffd23f', '#f79909', '#ffdb68'],
  purple: ['#f9f4ff', '#d7bdff', '#8b5cf6', '#5922c6', '#bc93ff'],
  green:  ['#effff9', '#a0efc9', '#2ec27e', '#008456', '#6ee7a9']
};
const palettes = paths.map(path =>
  [path, ...path.roles].map(({ color }) => tones[color].map(hex => new THREE.Color(hex)))
);

export function createScene(canvas, balls) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.transmissionResolutionScale = .5;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, .1, 60);
  camera.position.z = CAMERA_Z;

  const studio = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const lightMap = pmrem.fromScene(studio, .04);
  studio.dispose();
  pmrem.dispose();
  scene.environment = lightMap.texture;
  scene.environmentIntensity = .38;

  const key = new THREE.DirectionalLight(0xffffff, 2.05);
  key.position.set(-6, 10, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = .025;
  const rim = new THREE.DirectionalLight(0xffffff, 1.75);
  rim.position.set(8, 6, -7);
  const fill = new THREE.HemisphereLight(0xffffff, 0xb6accc, .72);
  scene.add(key, rim, fill);

  const sphere = new THREE.SphereGeometry(1, 40, 32);
  const solid = new THREE.InstancedMesh(sphere, new THREE.MeshPhysicalMaterial({
    roughness: .4, clearcoat: .36, clearcoatRoughness: .18
  }), balls.filter(b => !b.glass).length);
  const glass = new THREE.InstancedMesh(sphere, new THREE.MeshPhysicalMaterial({
    roughness: .075, clearcoat: 1, clearcoatRoughness: .03, transmission: .94,
    thickness: 1.8, ior: 1.485, transparent: true
  }), balls.length - solid.count);
  const groups = [solid, glass];
  for (const mesh of groups) {
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  solid.castShadow = true;
  const matrix = new THREE.Matrix4();
  const colors = tones.blue.map(() => new THREE.Color());
  const next = new THREE.Color();
  let width;

  function resize(w, h, pixelRatio) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    width = camera.aspect * HEIGHT;
    const extent = Math.max(8, width / 2 + 2);
    Object.assign(key.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent });
    key.shadow.camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(pixelRatio, 1.6, Math.sqrt(2300000 / (w * h))));
    renderer.setSize(w, h, false);
  }

  function paintPath(color, path, index, progress) {
    const stages = palettes[path];
    const stage = Math.min(Math.floor(progress), stages.length - 1);
    const mix = THREE.MathUtils.smoothstep(progress - stage, .14, .74);
    const target = stages[stage + 1] || stages[stage];
    return color.lerpColors(stages[stage][index], target[index], mix);
  }

  function draw(progress, path, entrance) {
    colors.forEach((color, i) => {
      paintPath(color, 0, i, progress);
      color.lerp(paintPath(next, 1, i, progress), path);
    });
    fill.groundColor.copy(colors[1]);
    let opaqueIndex = 0, glassIndex = 0;
    for (const b of balls) {
      const mesh = b.glass ? glass : solid;
      const index = b.glass ? glassIndex++ : opaqueIndex++;
      const shade = b.glass ? 4 : b.tint < .22 ? 0 : b.tint < .49 ? 1 : b.tint < .83 ? 2 : 3;
      mesh.setColorAt(index, colors[shade]);

      // Slide through the side of the frustum and wrap only when the entire
      // sphere is offscreen. This never resets a body's velocity or position.
      const span = width * (1 - b.z / CAMERA_Z) + 2.4 * b.r;
      let x = b.x - path * span;
      if (x < -span / 2) x += span;
      let y = b.y;
      if (entrance) {
        x += Math.sin(b.phase) * (width + 2) * entrance;
        y += Math.cos(b.phase) * (HEIGHT + 2) * entrance;
      }
      matrix.makeScale(b.r, b.r, b.r).setPosition(x, y, b.z);
      mesh.setMatrixAt(index, matrix);
    }
    for (const mesh of groups) {
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }

  function dispose() {
    for (const mesh of groups) {
      mesh.dispose();
      mesh.material.dispose();
    }
    sphere.dispose();
    key.shadow.dispose();
    lightMap.dispose();
    renderer.dispose();
  }
  return { resize, draw, dispose };
}
