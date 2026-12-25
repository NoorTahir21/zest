/**
 * ZEST — 3D Can, Labels, Ingredients & Bubble Swarms (from zest-reference.html)
 */

import * as THREE from '../node_modules/three/build/three.module.js';

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * Full-wrap label: big vertical ZEST wordmark repeated twice round the can.
 */
export function createCanLabel(f) {
  return canvasTex(2048, 1400, (g, w, h) => {
    g.fillStyle = '#d8d9dc';
    g.fillRect(0, 0, w, h);

    const gr = g.createLinearGradient(0, h * 0.25, 0, h);
    gr.addColorStop(0, f.c + '00');
    gr.addColorStop(0.55, f.c);
    gr.addColorStop(1, f.deep);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(255,255,255,${Math.random() * 0.07})`;
      g.fillRect(Math.random() * w, 0, 1 + Math.random() * 2, h);
    }

    for (let k = 0; k < 2; k++) {
      const o = (k * w) / 2;
      g.lineCap = 'round';
      for (let r = 0; r < 3; r++) {
        g.strokeStyle = r === 1 ? '#ffffffcc' : f.deep + '99';
        g.lineWidth = 60 - r * 18;
        g.beginPath();
        g.moveTo(o, h * (0.72 + r * 0.07));
        g.bezierCurveTo(
          o + 260,
          h * (0.5 + r * 0.1),
          o + 640,
          h * (1 - r * 0.03),
          o + 1024,
          h * (0.72 + r * 0.07)
        );
        g.stroke();
      }

      g.save();
      g.translate(o + 400, h * 0.47);
      g.rotate(-Math.PI / 2);
      g.fillStyle = '#11131f';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 420px "Space Grotesk",sans-serif';
      g.fillText('ZEST', 0, 0);
      g.restore();

      g.save();
      g.translate(o + 720, h * 0.47);
      g.rotate(-Math.PI / 2);
      g.fillStyle = '#11131f';
      g.textAlign = 'center';
      g.font = '700 88px "Space Grotesk",sans-serif';
      g.fillText(f.n.toUpperCase(), 0, 0);
      g.font = '500 46px "Space Grotesk",sans-serif';
      g.fillText(f.m + '  |  330 ml', 0, 70);
      g.restore();
    }
  });
}

const V = (x, y) => new THREE.Vector2(x, y);
const alu = new THREE.MeshStandardMaterial({
  color: '#dfe2e6',
  metalness: 1,
  roughness: 0.22
});
const lathe = (pts, mat) =>
  new THREE.Mesh(
    new THREE.LatheGeometry(
      pts.map((p) => V(...p)),
      96
    ),
    mat
  );

export const dropGeo = new THREE.SphereGeometry(1, 10, 8);
const dropMat = new THREE.MeshPhysicalMaterial({
  color: '#fff',
  metalness: 0,
  roughness: 0.02,
  transparent: true,
  opacity: 0.3,
  envMapIntensity: 3,
  depthWrite: false
});

export function makeCan(scene, labels, i) {
  const g = new THREE.Group();
  const skin = new THREE.MeshPhysicalMaterial({
    map: labels[i],
    metalness: 0.6,
    roughness: 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.12
  });

  const body = lathe(
    [
      [0.98, -1.82],
      [1, -1.7],
      [1, 1.62],
      [0.98, 1.74]
    ],
    skin
  );
  const ps = body.geometry.attributes.position;
  const uv = body.geometry.attributes.uv;
  for (let n = 0; n < uv.count; n++) {
    uv.setY(n, (ps.getY(n) + 1.82) / 3.56);
  }
  body.rotation.y = -1.45;
  g.add(body);

  g.add(
    lathe(
      [
        [0, -1.9],
        [0.55, -1.93],
        [0.72, -2.04],
        [0.8, -2.04],
        [0.98, -1.82]
      ],
      alu
    )
  );
  g.add(
    lathe(
      [
        [0.98, 1.74],
        [0.83, 2],
        [0.83, 2.07],
        [0.8, 2.09],
        [0.77, 2.05],
        [0.75, 1.97],
        [0.6, 1.95],
        [0, 1.96]
      ],
      alu
    )
  );

  const hole = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 32),
    new THREE.MeshBasicMaterial({ color: '#07080c' })
  );
  hole.rotation.x = -Math.PI / 2;
  hole.position.set(0, 1.965, 0.36);
  hole.scale.set(1, 0.75, 1);
  hole.visible = false;
  g.add(hole);

  const tab = new THREE.Group();
  tab.position.set(0, 1.99, 0.08);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 10, 40), alu);
  ring.rotation.x = Math.PI / 2;
  ring.position.z = -0.2;
  ring.scale.set(1, 1.25, 1);
  tab.add(ring);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.3), alu);
  nose.position.z = 0.08;
  tab.add(nose);
  g.add(tab);

  const drops = new THREE.InstancedMesh(dropGeo, dropMat, 420);
  const o = new THREE.Object3D();
  for (let n = 0; n < 420; n++) {
    const a = Math.random() * Math.PI * 2;
    const y = Math.random() * 3.3 - 1.7;
    const s = 0.004 + Math.pow(Math.random(), 5) * 0.034;
    o.position.set(Math.sin(a) * 1.003, y, Math.cos(a) * 1.003);
    o.rotation.set(0, a, 0);
    o.scale.set(s, s * (1.1 + Math.random() * 0.6), s * 0.5);
    o.updateMatrix();
    drops.setMatrixAt(n, o.matrix);
  }
  g.add(drops);

  g.userData = { skin, tab, hole };
  scene.add(g);
  return g;
}

function slice(rind, flesh) {
  const t = canvasTex(256, 256, (g) => {
    g.translate(128, 128);
    const dot = (r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      g.fill();
    };
    dot(127, rind);
    dot(114, '#fff6d8');
    for (let i = 0; i < 10; i++) {
      g.fillStyle = flesh;
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, 102, i * 0.628 + 0.04, (i + 1) * 0.628 - 0.04);
      g.fill();
    }
    dot(9, '#fff6d8');
  });
  const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 });
  const side = new THREE.MeshStandardMaterial({ color: rind, roughness: 0.5 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 48), [
    side,
    face,
    face
  ]);
  m.rotation.x = 1.3;
  const w = new THREE.Group();
  w.add(m);
  return w;
}

function berry(col) {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: col,
    roughness: 0.28,
    clearcoat: 1
  });
  const s = new THREE.SphereGeometry(0.13, 16, 12);
  for (let i = 0; i < 34; i++) {
    const y = 1 - (i / 33) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.4;
    const m = new THREE.Mesh(s, mat);
    m.position.set(Math.cos(a) * r * 0.27, y * 0.33, Math.sin(a) * r * 0.27);
    g.add(m);
  }
  return g;
}

function orb(col) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 32, 24),
    new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.45, clearcoat: 0.6 })
  );
}

export function createFruitIngredients(scene) {
  const makers = [
    () => slice('#ff7a1a', '#ffa02e'),
    (i) => (i % 3 ? berry('#c8124f') : slice('#5fa81e', '#c4e85a')),
    (i) => (i % 2 ? slice('#f4d21f', '#ffe85c') : slice('#5fa81e', '#c4e85a')),
    (i) => orb(i % 2 ? '#31409c' : '#6a2a9e')
  ];
  const spots = [
    [-2.3, 1.5, 0.5],
    [2.2, 1.9, -1],
    [-1.9, -1.3, 1.5],
    [2.5, -0.7, 0.8],
    [-3.1, 0.1, -2],
    [3.3, 0.6, -2.5],
    [1.6, -2, -0.5],
    [-1.2, 2.4, -1.5]
  ];
  return makers.map((mk) =>
    spots.map((p, i) => {
      const o = mk(i);
      o.position.set(...p);
      o.userData = { p, ph: i * 1.7 };
      o.visible = false;
      scene.add(o);
      return o;
    })
  );
}

const bubMat = new THREE.MeshPhysicalMaterial({
  color: '#cfe8ff',
  roughness: 0,
  transparent: true,
  opacity: 0.16,
  envMapIntensity: 3,
  depthWrite: false
});

export function createSwarm(scene, n) {
  const m = new THREE.InstancedMesh(dropGeo, bubMat, n);
  m.frustumCulled = false;
  scene.add(m);
  const data = Array.from({ length: n }, () => ({
    x: Math.random() * 2 - 1,
    y: Math.random(),
    z: Math.random() * 2 - 1,
    s: 0.01 + Math.pow(Math.random(), 3) * 0.08,
    v: 0.4 + Math.random()
  }));
  return [m, data];
}
