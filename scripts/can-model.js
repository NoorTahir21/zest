/**
 * ZEST — Sparkling Drinks | Photorealistic 3D Slim Can & Liquid Elements
 */

import * as THREE from 'three';
import {
  FLAVOUR_CONFIG,
  getBrushedBumpTexture,
  getCanTextures
} from './can-textures.js';

let sharedBodyGeometry = null;
let sharedRimGeometry = null;
let sharedBottomGeometry = null;
let sharedDropletGeometry = null;
let sharedAluminiumMaterial = null;
let sharedDropletMaterial = null;

function getSharedAluminiumMaterial() {
  if (sharedAluminiumMaterial) return sharedAluminiumMaterial;
  sharedAluminiumMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xe8ecf4,
    metalness: 0.98,
    roughness: 0.14,
    clearcoat: 0.35,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.55
  });
  return sharedAluminiumMaterial;
}

function getSharedDropletMaterial() {
  if (sharedDropletMaterial) return sharedDropletMaterial;
  sharedDropletMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.0,
    roughness: 0.03,
    transmission: 0.92,
    ior: 1.333,
    thickness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.6
  });
  return sharedDropletMaterial;
}

function getCanGeometries() {
  if (!sharedBodyGeometry) {
    // Cylindrical printed body (height 2.26, radius 0.52)
    sharedBodyGeometry = new THREE.CylinderGeometry(0.52, 0.52, 2.22, 72, 1, true);
  }

  if (!sharedRimGeometry) {
    // Tapered neck/shoulder + double-rolled top lip + concentric stamped lid well
    const topPoints = [
      new THREE.Vector2(0.52, 1.11),
      new THREE.Vector2(0.514, 1.165),
      new THREE.Vector2(0.452, 1.292),
      new THREE.Vector2(0.468, 1.328),
      new THREE.Vector2(0.452, 1.348),
      new THREE.Vector2(0.435, 1.338),
      new THREE.Vector2(0.422, 1.286),
      new THREE.Vector2(0.36, 1.278),
      new THREE.Vector2(0.34, 1.283),
      new THREE.Vector2(0.0, 1.282)
    ];
    sharedRimGeometry = new THREE.LatheGeometry(topPoints, 72);
  }

  if (!sharedBottomGeometry) {
    // Tapered bottom chime + concave dome
    const bottomPoints = [
      new THREE.Vector2(0.52, -1.11),
      new THREE.Vector2(0.49, -1.21),
      new THREE.Vector2(0.445, -1.26),
      new THREE.Vector2(0.425, -1.265),
      new THREE.Vector2(0.36, -1.22),
      new THREE.Vector2(0.0, -1.19)
    ];
    sharedBottomGeometry = new THREE.LatheGeometry(bottomPoints, 72);
  }

  if (!sharedDropletGeometry) {
    // Fine realistic condensation micro-droplets (not giant marbles)
    sharedDropletGeometry = new THREE.SphereGeometry(0.006, 8, 8);
  }

  return {
    bodyGeo: sharedBodyGeometry,
    rimGeo: sharedRimGeometry,
    bottomGeo: sharedBottomGeometry,
    dropletGeo: sharedDropletGeometry
  };
}

/**
 * Builds a complete photorealistic 330ml ZEST slim can with articulated pull tab
 * and instanced condensation droplets.
 */
export function createZestCan(flavourId = 'sunburst', options = {}) {
  const { withDroplets = true, dropletCount = 110 } = options;
  const group = new THREE.Group();
  const { bodyGeo, rimGeo, bottomGeo, dropletGeo } = getCanGeometries();
  const aluminiumMat = getSharedAluminiumMaterial();
  const textures = getCanTextures(flavourId);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    map: textures.map,
    roughnessMap: textures.roughnessMap,
    metalnessMap: textures.metalnessMap,
    bumpMap: getBrushedBumpTexture(),
    bumpScale: 0.0025,
    metalness: 1.0,
    roughness: 1.0,
    clearcoat: 0.45,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.45
  });

  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  // In Three.js CylinderGeometry, u=0.5 is at -Z; rotating by Math.PI centers it facing +Z camera
  bodyMesh.rotation.y = Math.PI;
  group.add(bodyMesh);

  const topMesh = new THREE.Mesh(rimGeo, aluminiumMat);
  group.add(topMesh);

  const bottomMesh = new THREE.Mesh(bottomGeo, aluminiumMat);
  group.add(bottomMesh);

  // Subtle ambient occlusion crevice rings at neck & base seams for real photographic depth
  const aoMat = new THREE.MeshBasicMaterial({
    color: 0x05070e,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide
  });
  const topCrevice = new THREE.Mesh(new THREE.TorusGeometry(0.453, 0.006, 8, 64), aoMat);
  topCrevice.rotation.x = Math.PI / 2;
  topCrevice.position.y = 1.292;
  group.add(topCrevice);

  const bottomCrevice = new THREE.Mesh(new THREE.TorusGeometry(0.514, 0.006, 8, 64), aoMat);
  bottomCrevice.rotation.x = Math.PI / 2;
  bottomCrevice.position.y = -1.12;
  group.add(bottomCrevice);

  // Dark scored opening recessed under pull tab
  const openingGeo = new THREE.CircleGeometry(0.11, 24);
  const openingMat = new THREE.MeshStandardMaterial({
    color: 0x07090f,
    metalness: 0.4,
    roughness: 0.6
  });
  const openingMesh = new THREE.Mesh(openingGeo, openingMat);
  openingMesh.rotation.x = -Math.PI / 2;
  openingMesh.position.set(0, 1.284, 0.15);
  openingMesh.scale.set(0.85, 1.2, 1);
  group.add(openingMesh);

  // Articulated 3D Pull Tab Group (pivots around rivet at center)
  const tabGroup = new THREE.Group();
  tabGroup.position.set(0, 1.292, 0.0);

  const rivet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.02, 16),
    aluminiumMat
  );
  tabGroup.add(rivet);

  const tabLoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.014, 10, 24),
    aluminiumMat
  );
  tabLoop.rotation.x = Math.PI / 2;
  tabLoop.scale.set(0.85, 1.35, 1);
  tabLoop.position.set(0, 0.008, -0.095);
  tabGroup.add(tabLoop);

  const tabTongue = new THREE.Mesh(
    new THREE.BoxGeometry(0.095, 0.014, 0.13),
    aluminiumMat
  );
  tabTongue.position.set(0, 0.006, 0.075);
  tabGroup.add(tabTongue);

  group.add(tabGroup);

  // Instanced Condensation Droplets on the cylindrical wall + shoulder
  if (withDroplets) {
    const droplets = new THREE.InstancedMesh(
      dropletGeo,
      getSharedDropletMaterial(),
      dropletCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < dropletCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const isShoulder = i < dropletCount * 0.14;
      const y = isShoulder ? 1.13 + Math.random() * 0.12 : (Math.random() - 0.5) * 2.04;
      const r = isShoulder ? THREE.MathUtils.lerp(0.518, 0.462, (y - 1.13) / 0.14) : 0.5205;
      dummy.position.set(Math.sin(angle) * r, y, Math.cos(angle) * r);
      const s = 0.55 + Math.random() * 1.4;
      dummy.scale.set(s, s * (1.1 + Math.random() * 0.35), s * 0.38);
      dummy.lookAt(Math.sin(angle) * 2, y, Math.cos(angle) * 2);
      dummy.updateMatrix();
      droplets.setMatrixAt(i, dummy.matrix);
    }
    droplets.instanceMatrix.needsUpdate = true;
    group.add(droplets);
  }

  group.userData = {
    flavourId,
    bodyMat,
    tabGroup,
    setFlavour(newId) {
      const nextTex = getCanTextures(newId);
      bodyMat.map = nextTex.map;
      bodyMat.roughnessMap = nextTex.roughnessMap;
      bodyMat.metalnessMap = nextTex.metalnessMap;
      bodyMat.needsUpdate = true;
      group.userData.flavourId = newId;
    }
  };

  return group;
}

/**
 * Creates a glossy translucent 3D liquid ribbon wrapping around the can.
 */
export function createLiquidRibbon(flavourId = 'sunburst', variant = 'hero') {
  const cfg = FLAVOUR_CONFIG[flavourId] || FLAVOUR_CONFIG.sunburst;

  const points =
    variant === 'burst'
      ? [
          new THREE.Vector3(0, 1.28, 0.14),
          new THREE.Vector3(0.28, 1.75, 0.42),
          new THREE.Vector3(0.88, 1.52, 0.18),
          new THREE.Vector3(0.95, 0.65, -0.35),
          new THREE.Vector3(-0.35, 0.15, 0.78),
          new THREE.Vector3(-0.98, -0.55, 0.22)
        ]
      : [
          new THREE.Vector3(-1.05, -0.82, -0.45),
          new THREE.Vector3(-0.85, -0.15, 0.68),
          new THREE.Vector3(0.15, 0.35, 0.92),
          new THREE.Vector3(0.98, 0.55, 0.12),
          new THREE.Vector3(0.72, 1.05, -0.68),
          new THREE.Vector3(-0.45, 1.18, -0.55)
        ];

  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.TubeGeometry(curve, 96, variant === 'burst' ? 0.085 : 0.095, 20, false);

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(cfg.color),
    attenuationColor: new THREE.Color(cfg.secondary),
    attenuationDistance: 0.65,
    metalness: 0.02,
    roughness: 0.05,
    transmission: 0.78,
    thickness: 0.55,
    ior: 1.36,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.75
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.material = material;

  // Smooth rounded liquid droplet caps at ribbon ends so they are never flat-cut
  const capRadius = variant === 'burst' ? 0.085 : 0.095;
  const capGeo = new THREE.SphereGeometry(capRadius, 16, 16);
  const startCap = new THREE.Mesh(capGeo, material);
  startCap.position.copy(points[0]);
  const endCap = new THREE.Mesh(capGeo, material);
  endCap.position.copy(points[points.length - 1]);

  const ribbonGroup = new THREE.Group();
  ribbonGroup.add(mesh, startCap, endCap);
  ribbonGroup.userData.material = material;
  return ribbonGroup;
}

/**
 * Creates an instanced field of rising carbonation bubbles.
 */
export function createBubbleField(count = 55) {
  const geo = new THREE.SphereGeometry(0.024, 12, 12);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xd8ecff,
    metalness: 0.0,
    roughness: 0.02,
    transmission: 0.96,
    transparent: true,
    opacity: 0.55,
    ior: 1.333,
    clearcoat: 1.0,
    envMapIntensity: 1.15
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const particles = [];

  for (let i = 0; i < count; i++) {
    particles.push({
      x: (Math.random() - 0.5) * 2.5,
      y: (Math.random() - 0.5) * 3.2,
      z: (Math.random() - 0.5) * 1.8,
      speed: 0.25 + Math.random() * 0.45,
      scale: 0.45 + Math.random() * 1.3,
      phase: Math.random() * Math.PI * 2
    });
  }

  const dummy = new THREE.Object3D();
  mesh.userData.update = (elapsed, burstBoost = 0) => {
    for (let i = 0; i < count; i++) {
      const p = particles[i];
      p.y += p.speed * (0.014 + burstBoost * 0.022);
      if (p.y > 1.8) p.y = -1.7;

      const wobble = Math.sin(elapsed * 1.6 + p.phase) * 0.06;
      dummy.position.set(p.x + wobble, p.y, p.z);
      const s = p.scale * (1 + burstBoost * 0.35);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  mesh.userData.update(0, 0);
  return mesh;
}
