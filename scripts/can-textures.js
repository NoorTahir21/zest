/**
 * ZEST — Sparkling Drinks | Luxury Brushed-Aluminium PBR Can Textures
 * Clean, commercial beverage packaging printed directly onto brushed silver
 * aluminium with subtle anodized flavour sheen (no cartoon bands or blobs).
 */

import * as THREE from 'three';

export const FLAVOUR_CONFIG = {
  sunburst: {
    id: 'sunburst',
    name: 'SUNBURST',
    pairing: 'Orange & Tangerine',
    color: '#FF7438',
    secondary: '#FFB347',
    accent: '#B9F36B',
    dark: '#4A1806'
  },
  'berry-blast': {
    id: 'berry-blast',
    name: 'BERRY BLAST',
    pairing: 'Raspberry & Lime',
    color: '#F34F91',
    secondary: '#FF85B8',
    accent: '#B9F36B',
    dark: '#420B26'
  },
  'citrus-kick': {
    id: 'citrus-kick',
    name: 'CITRUS KICK',
    pairing: 'Lemon & Lime',
    color: '#E8F34A',
    secondary: '#B9F36B',
    accent: '#FFFFFF',
    dark: '#2A3306'
  },
  'berry-pop': {
    id: 'berry-pop',
    name: 'BERRY POP',
    pairing: 'Blueberry & Grape',
    color: '#8066F5',
    secondary: '#B49BFF',
    accent: '#B9F36B',
    dark: '#1D124B'
  }
};

const textureCache = new Map();
let sharedBumpTexture = null;

export function getBrushedBumpTexture() {
  if (sharedBumpTexture) return sharedBumpTexture;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y++) {
    const v = 116 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 512, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  sharedBumpTexture = tex;
  return tex;
}

export function getCanTextures(flavourId) {
  if (textureCache.has(flavourId)) {
    return textureCache.get(flavourId);
  }

  const cfg = FLAVOUR_CONFIG[flavourId] || FLAVOUR_CONFIG.sunburst;
  const W = 1024;
  const H = 512;

  // 1. Albedo: Satin Brushed Silver Aluminium + Refined Anodized Flavour Gradient
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = W;
  albedoCanvas.height = H;
  const ctx = albedoCanvas.getContext('2d');

  // Rich satin silver base
  const silverBase = ctx.createLinearGradient(0, 0, 0, H);
  silverBase.addColorStop(0, '#E3E7EF');
  silverBase.addColorStop(0.18, '#D2D8E4');
  silverBase.addColorStop(0.5, '#DCE1EC');
  silverBase.addColorStop(0.85, '#C5CCD8');
  silverBase.addColorStop(1, '#B4BCC9');
  ctx.fillStyle = silverBase;
  ctx.fillRect(0, 0, W, H);

  // Subtle vertical-to-diagonal anodized flavour wash (blended into metal, no harsh blobs)
  const washGrad = ctx.createLinearGradient(0, H * 0.52, 0, H);
  washGrad.addColorStop(0, 'rgba(255,255,255,0)');
  washGrad.addColorStop(0.45, cfg.color + '55');
  washGrad.addColorStop(1, cfg.color + 'CC');
  ctx.fillStyle = washGrad;
  ctx.fillRect(0, 0, W, H);

  // Fine horizontal brushed-aluminium grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let y = 0; y < H; y += 2) {
    if (y % 4 === 0) ctx.fillRect(0, y, W, 1);
  }

  // Minimalist editorial hairline rules (no chunky black sticker band)
  ctx.fillStyle = 'rgba(16, 19, 31, 0.22)';
  ctx.fillRect(0, H * 0.34, W, 1);
  ctx.fillRect(0, H * 0.66, W, 1);

  // Crisp luxury ZEST typography printed directly on the brushed aluminium
  [W * 0.5, 0, W].forEach((xCenter) => {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Subtle metallic highlight under text
    ctx.fillStyle = '#10131F';
    ctx.font = '700 66px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('ZEST', xCenter, H * 0.455);

    ctx.fillStyle = '#10131F';
    ctx.font = '700 13px "Space Grotesk", Arial, sans-serif';
    ctx.fillText(cfg.name, xCenter, H * 0.555);

    ctx.fillStyle = 'rgba(16, 19, 31, 0.65)';
    ctx.font = '600 8px "Inter", Arial, sans-serif';
    ctx.fillText('SPARKLING DRINK  ·  330 ML', xCenter, H * 0.605);
    ctx.restore();
  });

  // 2. Roughness Map (Satin brushed silver = 0.20, Matte ink = 0.45)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#343434';
  rCtx.fillRect(0, 0, W, H);

  // 3. Metalness Map (High metallic sheen across the whole silver cylinder)
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = W;
  metalCanvas.height = H;
  const mCtx = metalCanvas.getContext('2d');
  mCtx.fillStyle = '#F2F2F2';
  mCtx.fillRect(0, 0, W, H);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;

  const metalnessMap = new THREE.CanvasTexture(metalCanvas);
  metalnessMap.anisotropy = 8;

  const result = { map, roughnessMap, metalnessMap };
  textureCache.set(flavourId, result);
  return result;
}
