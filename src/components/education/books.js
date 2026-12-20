import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(x, y, z);
  item.castShadow = item.receiveShadow = true;
  parent.add(item);
  return item;
}

export function box(parent, material, w, h, d, radius, x, y, z) {
  return mesh(parent, new RoundedBoxGeometry(w, h, d, 3, radius), material, x, y, z);
}

function texture(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'), w, h);
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// A deterministic linen weave, shared across covers and the cap.
export function clothTexture() {
  const map = texture(256, 256, (ctx, w, h) => {
    const cloth = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const grain = Math.sin(x * 12.98 + y * 78.23) * 14;
        const value = 225 + grain + (x % 2 ? 9 : -9) + (y % 2 ? 5 : -5);
        cloth.data.set([value, value, value, 255], (y * w + x) * 4);
      }
    }
    ctx.putImageData(cloth, 0, 0);
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  return map;
}

function paperTexture() {
  return texture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#fff2d5';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const strength = Math.abs(Math.sin(y * 4.7));
      ctx.fillStyle = '#99663a';
      ctx.globalAlpha = .1 + strength * .38;
      ctx.fillRect(0, y, w, y % 21 ? 1 : 3);
    }
    // The inner edges sit in the shadow of the boards.
    for (let i = 0; i < 40; i++) {
      ctx.globalAlpha = .34 * Math.exp(-i / 13);
      ctx.fillRect(0, i, w, 1);
      ctx.fillRect(0, h - 1 - i, w, 1);
    }
  });
}

// Raised gold lettering on the gently curved cloth binding.
function foil(year) {
  return texture(1536, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ffedb1';
    ctx.font = 'bold 122px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(year, w / 2, h / 2 + 5);
    for (let end = 0; end < 2; end++) {
      ctx.fillRect(87, 0, 5, h);
      ctx.fillRect(101, 0, 13, h);
      ctx.fillRect(200, h / 2 - 2, 90, 4);
      ctx.fillRect(390, h / 2 - 2, 66, 4);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        const r = i % 2 ? 11 : 35;
        ctx.lineTo(340 + r * Math.cos(angle), h / 2 + r * Math.sin(angle));
      }
      ctx.closePath();
      ctx.fill();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
  });
}

// Ribbon bends over the page edge and finishes in a cut V.
function bookmark(book, w, z, color) {
  const ribbon = new THREE.PlaneGeometry(.21, 1, 2, 16);
  const points = ribbon.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const u = .5 - points.getY(i);
    const offset = points.getX(i);
    const tail = Math.max(0, u - .4);
    points.setXYZ(i, w / 2 - .16 + Math.min(u, .4) + .05 * Math.sin(tail * 6),
      -.08 * u - .52 * tail - (u === 1 && offset !== 0 ? .09 : 0), z + offset + .14 * tail);
  }
  ribbon.computeVertexNormals();
  mesh(book, ribbon, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }));
}

// Soft ambient contact shadow. The floor remains transparent over the page.
export function shadow(parent, width, depth, y, opacity) {
  const map = texture(256, 256, ctx => {
    // Cast the shadow from outside the texture so only the soft edges appear.
    ctx.shadowColor = '#3a1e33';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetX = 256;
    ctx.fillRect(42 - 256, 42, 172, 172);
  });
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false });
  const plane = mesh(parent, new THREE.PlaneGeometry(width * 1.5, depth * 1.5), material, 0, y);
  plane.rotation.x = -Math.PI / 2;
  plane.castShadow = plane.receiveShadow = false;
}

const volumes = [
  { year: '2022', color: 0xff9f1c, w: 4.5, h: .76, d: 3.04, yaw: .14, x: 0 },
  { year: '2022 – 23', color: 0x2ec27e, w: 4.16, h: .72, d: 2.88, yaw: -.16, x: -.09 },
  { year: '2023 – 26', color: 0xff4d4d, w: 3.94, h: .8, d: 2.8, yaw: .05, x: .06 }
];

export function addBooks(stack, cloth) {
  const edges = paperTexture();
  const paper = new THREE.MeshStandardMaterial({ map: edges, roughness: .93 });
  let level = 0;
  for (const { year, color, w, h, d, yaw, x } of volumes) {
    const book = new THREE.Group();
    stack.add(book);
    book.position.set(x, level + h / 2, 0);
    book.rotation.y = yaw;

    const cover = new THREE.MeshStandardMaterial({
      color, roughness: .64, bumpMap: cloth, bumpScale: .003
    });
    box(book, paper, w - .16, h - .14, d - .1, .035, 0, 0, .04);
    for (const side of [-1, 1]) {
      box(book, cover, w, .08, d, .033, 0, side * (h / 2 - .04), 0);
    }
    box(book, cover, w, h, .36, .13, 0, 0, d / 2 - .105);

    const stamp = new THREE.MeshStandardMaterial({
      map: foil(year), transparent: true, roughness: .42, metalness: .22, depthWrite: false
    });
    const imprint = mesh(book, new THREE.PlaneGeometry(w, h - .12), stamp, 0, 0, d / 2 + .077);
    imprint.castShadow = false;
    if (!level) {
      shadow(book, w, d, -h / 2 - .004, .38);
      shadow(book, w * 1.1, d * 1.13, -h / 2 - .008, .14);
    }
    if (year === '2022') bookmark(book, w, -.44, 0xff4d4d);
    if (year === '2023 – 26') bookmark(book, w, .36, 0x3b82f6);
    level += h;
  }
  return level;
}
