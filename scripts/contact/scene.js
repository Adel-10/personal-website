import {
  LinearMipmapLinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial,
  WebGLRenderer, WebGLRenderTarget
} from 'three';
import { makeBay, makeFloor, SPACING } from './architecture.js';
import stone from './stone.frag?raw';
import haze from './haze.frag?raw';

const stoneVertex = `
  uniform float archScale;
  varying vec3 vNormal;
  varying vec3 localPoint;
  varying vec2 grid;
  varying float depth;
  void main() {
    vec3 point = position;
    // Shorten the vault as the aisle narrows on a phone.
    point.y -= max(point.y - 5.35, 0.) * (1. - archScale);
    vec4 view = modelViewMatrix * vec4(point, 1.);
    vNormal = mat3(viewMatrix) * normal;
    localPoint = position;
    grid = uv;
    depth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const screenVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`;

export function createColonnade(surface) {
  const { width, height } = surface;
  const renderer = new WebGLRenderer({ canvas: surface, alpha: true });
  const target = new WebGLRenderTarget(width * 2, height * 2, {
    generateMipmaps: true, minFilter: LinearMipmapLinearFilter
  });
  const camera = new PerspectiveCamera(59, 1, .1, 40);
  camera.setViewOffset(width, height, 0, -height * .16, width, height);
  const scene = new Scene();
  const archScale = { value: Math.min(1, Math.max(.45, camera.aspect / 1.4)) };
  scene.scale.x = camera.aspect * (.64 + (1 - archScale.value) * .26);
  const reveal = { value: 0 };
  const marble = new ShaderMaterial({
    vertexShader: stoneVertex, fragmentShader: stone, uniforms: { reveal, archScale }
  });
  const bay = makeBay();
  const floor = makeFloor();
  scene.add(new Mesh(floor, marble));
  for (let i = -1; i < 6; i++) {
    const pair = new Mesh(bay, marble);
    pair.position.z = -i * SPACING;
    scene.add(pair);
  }

  const lens = new ShaderMaterial({
    vertexShader: screenVertex, fragmentShader: haze,
    uniforms: { sceneTexture: { value: target.texture } }
  });
  const screen = new Mesh(new PlaneGeometry(2, 2), lens);
  screen.frustumCulled = false;

  // The intro occupies negative time. From zero to one the camera travels
  // exactly one bay, with a fixed pitch and velocity across both joins.
  function render(bays, introSeconds) {
    reveal.value = introSeconds / 1.6 - .32;
    const z = 5.6 - SPACING * bays;
    camera.position.set(0, 1.45, z);
    camera.lookAt(0, 1.96, z - 10);

    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(screen, camera);
  }

  function dispose() {
    bay.dispose();
    floor.dispose();
    marble.dispose();
    screen.geometry.dispose();
    lens.dispose();
    target.dispose();
    renderer.dispose();
  }

  return { render, dispose };
}
