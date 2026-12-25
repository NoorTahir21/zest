/**
 * ZEST — Single Shared WebGL Stage, Scroll Choreography & Pop Interaction
 * Exact match to zest-reference.html with hero water splash behind the 3D can.
 */

import * as THREE from '../node_modules/three/build/three.module.js';
import { FLAVOURS, setFlavourText } from './flavours.js';
import {
  createCanLabel,
  createFruitIngredients,
  createSwarm,
  makeCan
} from './can-builder.js';

export async function initStage() {
  const $ = (s) => document.querySelector(s);
  const canvas = $('#gl');
  const errEl = $('#err');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (e) {
    if (errEl) errEl.hidden = false;
    return;
  }

  await Promise.race([
    document.fonts.load('700 100px "Space Grotesk"'),
    new Promise((r) => setTimeout(r, 1500))
  ]);

  const calm = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  cam.position.z = 12;

  /* Studio softboxes baked into an environment map: makes metal read as metal */
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#15171f');
  function box(x, y, z, w, h, col, k) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(col).multiplyScalar(k),
        side: 2
      })
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  }
  box(-6, 1, 3, 1.6, 12, '#ffffff', 5);
  box(6, 0, 1, 1, 12, '#dfffc0', 4);
  box(2, 2, 7, 0.5, 9, '#ffffff', 2.5);
  box(0, 8, 0, 9, 9, '#ffffff', 2);
  box(-4, 0, -6, 2, 10, '#ff9a60', 2.5);
  box(0, -7, 2, 12, 3, '#8890b0', 0.8);

  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, 0.02).texture;

  const key = new THREE.DirectionalLight('#ffffff', 1.2);
  key.position.set(-4, 5, 6);
  scene.add(key);

  const rim = new THREE.DirectionalLight('#ff7433', 3);
  rim.position.set(5, 1, -4);
  scene.add(rim);

  const labels = FLAVOURS.map(createCanLabel);
  const can = makeCan(scene, labels, 0);
  const others = [1, 2, 3].map((idx) => makeCan(scene, labels, idx));

  let current = 0;
  function flavour(i) {
    if (i === current) return;
    current = i;
    can.userData.skin.map = labels[i];
    rim.color.set(FLAVOURS[i].c);
  }

  const fruit = createFruitIngredients(scene);
  const [amb, ambD] = createSwarm(scene, 160);
  const [jet, jetD] = createSwarm(scene, 500);
  const o = new THREE.Object3D();

  let W, H, hw, hh, mob;
  function size() {
    W = window.innerWidth;
    H = window.innerHeight;
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    hh = Math.tan(Math.PI / 12) * 12;
    hw = hh * cam.aspect;
    mob = W <= 800;
  }
  size();
  window.addEventListener('resize', size);

  /* One keyframe per section: x as share of half-width, y, scale, tilt x, turn, roll, background */
  const K = [
    { x: 0.45, y: 0, s: 1, rx: 0, ry: -0.12, rz: -0.07, bg: '#11131f' },
    { x: -0.48, y: 0, s: 1.12, rx: 0.05, ry: 6.55, rz: 0.14, bg: '#f6f3ee' },
    { x: 0, y: -0.1, s: 1, rx: 0, ry: 6.283, rz: 0, bg: '#7a2a0c' },
    { x: 0.45, y: -1, s: 2.05, rx: 0.06, ry: 12.3, rz: -0.24, bg: '#0a1626' },
    { x: -0.45, y: -0.9, s: 1.4, rx: 0.62, ry: 12.566, rz: 0.08, bg: '#171a2b' },
    { x: -0.75, y: -0.35, s: 0.74, rx: 0.03, ry: 18.85, rz: 0, bg: '#11131f' }
  ];
  const M = [
    [0, 1.3, 0.52],
    [0, 1.35, 0.5],
    [0, 0.1, 0.64],
    [0, 0.4, 1.2],
    [0, 0.5, 0.85],
    [0, 0, 0.36]
  ];

  const secs = [...document.querySelectorAll('main > section')];
  const ease = (t) => t * t * (3 - 2 * t);
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const mix = (a, b, t) => a + (b - a) * t;

  function progress() {
    const y = window.scrollY;
    for (let i = 0; i < secs.length - 1; i++) {
      const s = secs[i];
      const start = s.offsetTop + s.offsetHeight - H;
      const next = secs[i + 1].offsetTop;
      if (y < next) return i + ease(clamp((y - start) / Math.max(1, next - start)));
    }
    return secs.length - 1;
  }

  const stage = ['#bg', '#ghost', '#gl'].map($);
  const dock = () => {
    const d = Math.max(0, window.scrollY - secs[5].offsetTop);
    stage.forEach((el) => {
      if (el) el.style.transform = `translateY(${-d}px)`;
    });
  };
  window.addEventListener('scroll', dock, { passive: true });
  window.addEventListener('resize', dock);
  dock();

  let p = progress();
  let popT = 0;
  let popped = false;
  let px = 0;
  let py = 0;
  let last = performance.now();
  let spin = 0;

  const popbtn = $('#popbtn');
  if (popbtn) {
    popbtn.onclick = () => {
      popped = !popped;
      popbtn.textContent = popped ? 'Close the can' : 'Pop the can';
    };
  }

  window.addEventListener('pointermove', (e) => {
    px = e.clientX / W - 0.5;
    py = e.clientY / H - 0.5;
  });

  const bgc = new THREE.Color();
  const bgb = new THREE.Color();
  const deep = FLAVOURS.map((f) => f.deep);
  const heroSplash = $('#hero-splash');

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = calm ? 0 : now / 1000;
    p += (progress() - p) * (calm ? 1 : 1 - Math.exp(-dt * 5));

    const i = Math.min(4, Math.floor(p));
    const f = p - i;
    const a = K[i];
    const b = K[i + 1];

    const fs = secs[2];
    const fp = clamp((window.scrollY - fs.offsetTop) / Math.max(1, fs.offsetHeight - H)) * 4;
    const fi = Math.min(3, Math.floor(fp));

    /* A full turn hides each label swap */
    const turn = fi + (fi < 3 ? ease(clamp((fp - fi - 0.7) / 0.3)) : 0);
    const near = Math.round(turn);
    spin += (turn * Math.PI * 2 - spin) * (1 - Math.exp(-dt * 8));

    const fl = p < 1.5 ? 0 : p > 4.5 ? 0 : near;
    flavour(fl);
    setFlavourText(near);

    const val = (k) => mix(a[k], b[k], f);
    let x = val('x') * hw;
    let y = val('y');
    let s = val('s');
    if (mob) {
      x = mix(M[i][0], M[i + 1][0], f);
      y = mix(M[i][1], M[i + 1][1], f);
      s = mix(M[i][2], M[i + 1][2], f);
    }

    const line = clamp(p - 4);
    const gap = Math.min(2.5, hw * 0.46);
    if (line > 0) {
      const tx = -1.5 * gap;
      const sm = mob ? hw * 0.19 : Math.min(0.74, hw * 0.17);
      x = mix(x, tx, line);
      s = mix(s, sm, line);
      if (mob) y = mix(y, 0, line);
    }

    const wobble = Math.sin(t * 1.1) * 0.06 * (1 - line);
    can.position.set(x, y + wobble, 0);
    can.scale.setScalar(s);
    can.rotation.set(
      val('rx') + py * 0.1 * (1 - line),
      val('ry') + spin * (1 - line) + (px * 0.5 + Math.sin(t * 0.6) * 0.12) * (1 - line),
      val('rz')
    );

    others.forEach((c, j) => {
      const e = ease(clamp(line * 1.6 - j * 0.2 - 0.2));
      c.visible = e > 0;
      c.position.set((j - 0.5) * gap, mix(-9, mob ? 0 : K[5].y, e), 0);
      c.scale.setScalar(s);
      c.rotation.set(0.03, (1 - e) * 5, 0);
    });

    const inF = clamp(1 - Math.abs(p - 2) * 1.8);
    fruit.forEach((set, k) =>
      set.forEach((m) => {
        const u = m.userData;
        const v = k === fl ? inF : 0;
        m.visible = v > 0.01;
        if (!m.visible) return;
        const spread = mob ? 0.45 : 1;
        const out = 1 + (1 - v) * 1.6;
        m.position.set(
          u.p[0] * spread * out + px * u.p[2] * 0.3,
          u.p[1] * out + Math.sin(t * 0.7 + u.ph) * 0.18,
          u.p[2]
        );
        m.rotation.set(t * 0.2 + u.ph, t * 0.3 + u.ph * 2, u.ph);
        m.scale.setScalar(v * (mob ? 0.6 : 1));
      })
    );

    ambD.forEach((d, n) => {
      const yy = ((d.y + t * d.v * 0.05) % 1) * 2 - 1;
      o.position.set(d.x * hw, yy * hh * 1.2, d.z * 3 - 1);
      o.scale.setScalar(d.s * 0.7);
      o.updateMatrix();
      amb.setMatrixAt(n, o.matrix);
    });
    amb.instanceMatrix.needsUpdate = true;
    amb.visible = line < 0.9;

    const atPop = clamp(1 - Math.abs(p - 4) * 2.5);
    popT += ((popped && atPop > 0.5 ? 1 : 0) - popT) * (1 - Math.exp(-dt * 7));
    can.userData.tab.rotation.x = -popT * 0.75;
    can.userData.hole.visible = popT > 0.3;
    jet.visible = popT > 0.05;
    if (jet.visible) {
      can.updateMatrixWorld();
      const mouth = can.localToWorld(new THREE.Vector3(0, 2, 0.38));
      jetD.forEach((d, n) => {
        const l = ((now / 1000) * d.v * 0.9 + d.y) % 1;
        o.position.set(
          mouth.x + d.x * l * 1.6,
          mouth.y + l * 4 * d.v * popT - l * l * 2.4,
          mouth.z + d.z * l * 1.2
        );
        o.scale.setScalar(d.s * popT * (1 - l * 0.6));
        o.updateMatrix();
        jet.setMatrixAt(n, o.matrix);
      });
      jet.instanceMatrix.needsUpdate = true;
    }

    bgc.set(i === 2 ? deep[fl] : a.bg);
    bgb.set(i + 1 === 2 ? deep[fl] : b.bg);
    $('#bg').style.backgroundColor = '#' + bgc.lerp(bgb, f).getHexString();
    $('#glow').style.opacity = p < 0.6 ? 1 : inF;

    /* Move and fade out hero water splash behind the hero can */
    if (heroSplash) {
      const splashOpacity = clamp(1 - p * 1.55);
      const splashShiftY = -p * 180;
      const splashScale = 1 + p * 0.22;
      heroSplash.style.opacity = String(splashOpacity);
      heroSplash.style.transform = `translate(-50%, calc(-50% + ${splashShiftY}px)) scale(${splashScale})`;
    }

    const g = $('#ghost');
    const n = Math.round(p);
    const word = ['ZEST', '', FLAVOURS[fl].n.split(' ')[0].toUpperCase(), 'COLD', 'POP', ''][n];
    if (g.textContent !== word) g.textContent = word;
    g.style.opacity = clamp(1 - Math.abs(p - n) * 3);

    $('header').classList.toggle('dark', p > 0.6 && p < 1.45);
    renderer.render(scene, cam);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}
