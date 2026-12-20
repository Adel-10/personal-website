import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mesh, box, shadow } from './books.js';

const TAU = 2 * Math.PI;
const BOARD = 3.24;
const TOP = 1.19;

// The soft crown flares into the square board. The folds gather just
// above a fitted headband, with a separate rolled seam at its edge.
function crown(cap, fabric, trim) {
  const shape = [
    [1, 0], [1.014, .04], [1.014, .19], [1, .23], [1.055, .29],
    [1.077, .41], [1.063, .57], [1.07, .71], [1.135, .89], [1.205, 1.06]
  ];
  const geo = new THREE.LatheGeometry(shape.map(([r, h]) => new THREE.Vector2(r, h)), 160);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = geo.attributes.uv.getX(i) * TAU;
    const h = pos.getY(i);
    const fold = Math.sin(19 * t + h) + .64 * Math.sin(11 * t - h * 3) + .37 * Math.sin(37 * t);
    const rise = Math.max(0, Math.sin((h - .22) * 3.55));
    const r = pos.getZ(i) * Math.cos(t) + pos.getX(i) * Math.sin(t) + .041 * rise * fold;
    pos.setXYZ(i, r * Math.sin(t), h, .92 * r * Math.cos(t));
  }
  geo.computeVertexNormals();
  mesh(cap, geo, fabric);
  for (const h of [.04, .21]) {
    const welt = mesh(cap, new THREE.TorusGeometry(1.01, .018, 8, 100), trim, 0, h);
    welt.rotation.x = Math.PI / 2;
    welt.scale.y = .92;
  }
}

function tube(points, radius, steps = 20, sides = 7) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), steps, radius, sides);
}

function tassel(cap) {
  const gold = new THREE.MeshStandardMaterial({ color: 0xffbd27, metalness: .27, roughness: .39 });
  const silk = new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: .56 });
  const knot = new THREE.Vector3(-1.42, TOP - .48, BOARD / 2 + .17);
  const cord = new THREE.CatmullRomCurve3([
    [0, TOP + .04, 0], [-.41, TOP + .036, .32], [-1.06, TOP + .036, .63],
    [-1.34, TOP + .036, 1.15], [-1.46, TOP + .036, 1.59],
    [-1.46, TOP + .013, 1.68], [-1.45, TOP - .09, 1.755]
  ].map(p => new THREE.Vector3(...p)).concat(knot));
  // Twist three strands around the tangent of the cord as it drapes over the edge.
  const frames = cord.computeFrenetFrames(160, false);
  const braids = [0, 1, 2].map(strand => {
    const path = frames.normals.map((normal, i) => {
      const angle = TAU * (strand / 3 + i / 8);
      return cord.getPointAt(i / 160)
        .addScaledVector(normal, .016 * Math.cos(angle))
        .addScaledVector(frames.binormals[i], .016 * Math.sin(angle));
    });
    return tube(path, .021, 160);
  });
  mesh(cap, mergeGeometries(braids), gold);
  mesh(cap, new THREE.SphereGeometry(.126, 32, 16), gold, 0, TOP + .049).scale.y = .56;

  const fringe = new THREE.Group();
  cap.add(fringe);
  fringe.position.copy(knot);
  fringe.rotation.z = .065;
  mesh(fringe, new THREE.SphereGeometry(.108, 24, 16), silk).scale.y = 1.15;
  mesh(fringe, new THREE.CylinderGeometry(.094, .087, .14, 32), gold, 0, -.12);
  for (const y of [-.067, -.16]) {
    mesh(fringe, new THREE.TorusGeometry(.09, .013, 7, 32), silk, 0, y).rotation.x = Math.PI / 2;
  }
  // Combine the silk threads into two meshes to keep orbiting inexpensive.
  for (const [layer, material] of [gold, silk].entries()) {
    const threads = Array.from({ length: 38 }, (_, i) => {
      const angle = (i * 2 + layer) * 2.4;
      const reach = Math.sqrt((i + 1) / 38);
      const path = [0, .31, .75, 1].map(u => {
        const r = reach * (.057 + .125 * u);
        return new THREE.Vector3(
          r * Math.cos(angle + u * .44) + .07 * u * u,
          -.16 - u * (.89 + .045 * Math.sin(i * 13)),
          r * Math.sin(angle + u * .44) + .055 * u
        );
      });
      return tube(path, .016, 8, 5);
    });
    mesh(fringe, mergeGeometries(threads), material);
  }
}

export function addCap(stack, height, cloth) {
  const cap = new THREE.Group();
  stack.add(cap);
  cap.position.set(-.035, height, -.035);
  cap.rotation.y = .16;
  const fabric = new THREE.MeshStandardMaterial({
    color: 0x382a4b, roughness: .77, bumpMap: cloth, bumpScale: .008, side: THREE.DoubleSide
  });
  const trim = new THREE.MeshStandardMaterial({ color: 0x241c36, roughness: .61 });
  crown(cap, fabric, trim);
  shadow(cap, 1.93, 1.86, .002, .58);
  box(cap, trim, BOARD, .13, BOARD, .034, 0, TOP - .093, 0);
  box(cap, fabric, BOARD - .01, .052, BOARD - .01, .025, 0, TOP - .026, 0);
  tassel(cap);
}
