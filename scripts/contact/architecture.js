import {
  BoxGeometry, CylinderGeometry, LatheGeometry, PlaneGeometry, Vector2
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const SPACING = 4.4;
const HEIGHT = 5.35;
const HALF_WIDTH = 3.15;

// Count wireframe cells independently of the mesh subdivisions so curved
// surfaces stay smooth and the illuminated grid stays sparse.
function grid(geometry, x, y) {
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * x, uv.getY(i) * y);
  return geometry;
}

function shaft() {
  const grooves = 24;
  const geometry = new CylinderGeometry(.5, .57, 4, grooves * 10, 1, true);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const flute = Math.abs(Math.sin(uv.getX(i) * Math.PI * grooves));
    const scale = 1 - .062 * flute;
    position.setX(i, position.getX(i) * scale);
    position.setZ(i, position.getZ(i) * scale);
  }
  geometry.computeVertexNormals();
  return grid(geometry, 12, 12).translate(0, 2.62, 0);
}

function moulding(profile) {
  return grid(new LatheGeometry(profile.map(([r, h]) => new Vector2(r, h)), 72), 12, 4);
}

function column() {
  return mergeGeometries([
    grid(new BoxGeometry(1.62, .25, 1.62), 5, 1).translate(0, .125, 0),
    moulding([
      [.73, .25], [.73, .29], [.692, .32], [.675, .36], [.66, .37], [.66, .4],
      [.69, .445], [.7, .48], [.695, .51], [.66, .55], [.6, .59], [.6, .62], [.52, .62]
    ]),
    shaft(),
    moulding([
      [.45, 4.62], [.55, 4.62], [.565, 4.65], [.56, 4.68], [.52, 4.7], [.53, 4.76],
      [.57, 4.83], [.68, 4.91], [.72, 4.99], [.72, 5.02], [.69, 5.09], [.69, 5.12]
    ]),
    grid(new BoxGeometry(1.48, .23, 1.48), 5, 1).translate(0, HEIGHT - .115, 0)
  ]);
}

// Bend a rectangular beam through half a turn to form an arch with flat faces.
function arch(radius) {
  const geometry = new BoxGeometry(1, .56, .68, 48);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const angle = position.getX(i) * Math.PI;
    const r = radius + position.getY(i);
    position.setXY(i, r * Math.sin(angle), r * Math.cos(angle) + HEIGHT);
  }
  geometry.computeVertexNormals();
  return grid(geometry, 24, 3);
}

// Each bay shares its far pair of columns with the next one.
export function makeBay() {
  const pillar = column();
  const side = arch(SPACING / 2).rotateY(Math.PI / 2);
  const parts = [arch(HALF_WIDTH)];
  for (const sign of [-1, 1]) {
    const x = sign * HALF_WIDTH;
    parts.push(pillar.clone().translate(x, 0, 0));
    parts.push(side.clone().translate(x, 0, -SPACING / 2));
  }
  return mergeGeometries(parts);
}

export function makeFloor() {
  return grid(new PlaneGeometry(9, 44), 9, 44).rotateX(-Math.PI / 2).translate(0, 0, -13);
}
