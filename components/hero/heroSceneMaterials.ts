import * as THREE from 'three';

export interface SceneMaterialSet {
  curtainGlass: THREE.MeshPhysicalMaterial;
  podiumGlass: THREE.MeshPhysicalMaterial;
  brushedSteel: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  concretePlaza: THREE.MeshStandardMaterial;
  reflectingPool: THREE.MeshPhysicalMaterial;
  industrialWall: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshStandardMaterial;
  siloMetal: THREE.MeshStandardMaterial;
  cityBlock: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
  warmBeacon: THREE.MeshBasicMaterial;
  skyGlow: THREE.MeshStandardMaterial;
  particleTexture: THREE.CanvasTexture;
  cloudTexture: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for procedural texture.');
  }
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColorData: boolean,
  repeatX: number,
  repeatY: number,
  anisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColorData ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCurtainWallTextures(anisotropy: number) {
  const size = 512;
  const [albedoCanvas, aCtx] = createCanvas(size, size);
  const [roughCanvas, rCtx] = createCanvas(size, size);
  const [emissiveCanvas, eCtx] = createCanvas(size, size);

  aCtx.fillStyle = '#0d2647';
  aCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = 'rgb(22, 22, 22)';
  rCtx.fillRect(0, 0, size, size);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 16;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let r = 0; r < rows; r++) {
    const floorLit = r % 3 === 1 || r % 5 === 2;
    for (let c = 0; c < cols; c++) {
      const x = c * cellW;
      const y = r * cellH;
      const hash = Math.sin((r * 13 + c * 7) * 12.9898) * 43758.5453;
      const rand = hash - Math.floor(hash);

      const glassGrad = aCtx.createLinearGradient(x, y, x + cellW, y + cellH);
      if (rand > 0.7) {
        glassGrad.addColorStop(0, '#1e4a7c');
        glassGrad.addColorStop(1, '#12325a');
      } else if (rand > 0.3) {
        glassGrad.addColorStop(0, '#163b68');
        glassGrad.addColorStop(1, '#0d2546');
      } else {
        glassGrad.addColorStop(0, '#275991');
        glassGrad.addColorStop(1, '#153a66');
      }
      aCtx.fillStyle = glassGrad;
      aCtx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      if (floorLit && rand > 0.36) {
        const warmth = rand > 0.72 ? 'rgba(255, 224, 178, 0.42)' : 'rgba(186, 224, 255, 0.34)';
        eCtx.fillStyle = warmth;
        eCtx.fillRect(x + 4, y + 5, cellW - 8, cellH - 10);
      }

      aCtx.fillStyle = '#6f87a3';
      aCtx.fillRect(x, y, cellW, 2);
      aCtx.fillRect(x, y, 2, cellH);

      rCtx.fillStyle = 'rgb(96, 96, 96)';
      rCtx.fillRect(x, y, cellW, 2);
      rCtx.fillRect(x, y, 2, cellH);
    }

    if (r % 4 === 0) {
      const y = r * cellH;
      aCtx.fillStyle = '#0e1d34';
      aCtx.fillRect(0, y, size, 6);
      rCtx.fillStyle = 'rgb(125, 125, 125)';
      rCtx.fillRect(0, y, size, 6);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(0, y, size, 6);
    }
  }

  return {
    map: configureTexture(albedoCanvas, true, 2, 4, anisotropy),
    roughnessMap: configureTexture(roughCanvas, false, 2, 4, anisotropy),
    emissiveMap: configureTexture(emissiveCanvas, true, 2, 4, anisotropy),
  };
}

function createPlazaTextures(anisotropy: number) {
  const size = 512;
  const [albedoCanvas, aCtx] = createCanvas(size, size);
  const [roughCanvas, rCtx] = createCanvas(size, size);

  aCtx.fillStyle = '#1c293d';
  aCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = 'rgb(140, 140, 140)';
  rCtx.fillRect(0, 0, size, size);

  const step = 64;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const n = Math.sin((x * 0.13 + y * 0.29) * 3.1) * 0.5 + 0.5;
      const v = Math.round(28 + n * 14);
      aCtx.fillStyle = `rgb(${v}, ${v + 12}, ${v + 28})`;
      aCtx.fillRect(x + 2, y + 2, step - 3, step - 3);

      const rv = Math.round(122 + n * 48);
      rCtx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
      rCtx.fillRect(x + 2, y + 2, step - 3, step - 3);
    }
  }

  return {
    map: configureTexture(albedoCanvas, true, 24, 24, anisotropy),
    roughnessMap: configureTexture(roughCanvas, false, 24, 24, anisotropy),
  };
}

function createSolarTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#0a1f42';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#7ba7d7';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  ctx.strokeStyle = '#c8d6e5';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 252);

  return configureTexture(canvas, true, 1, 1, anisotropy);
}

function createIndustrialWallTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#d3deeb';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? '#b7c7da' : '#e4edf7';
    ctx.fillRect(x, 0, 6, 256);
  }
  ctx.fillStyle = '#1f4e8c';
  ctx.fillRect(0, 210, 256, 18);

  return configureTexture(canvas, true, 3, 1, anisotropy);
}

function createRadialSoftTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSceneMaterials(renderer: THREE.WebGLRenderer): SceneMaterialSet {
  const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  const curtainTextures = createCurtainWallTextures(maxAnisotropy);
  const plazaTextures = createPlazaTextures(maxAnisotropy);
  const solarTex = createSolarTexture(maxAnisotropy);
  const industrialTex = createIndustrialWallTexture(maxAnisotropy);
  const particleTexture = createRadialSoftTexture('rgba(240, 248, 255, 0.95)', 'rgba(147, 197, 253, 0.35)');
  const cloudTexture = createRadialSoftTexture('rgba(235, 245, 255, 0.36)', 'rgba(186, 218, 250, 0.14)');

  const curtainGlass = new THREE.MeshPhysicalMaterial({
    map: curtainTextures.map,
    roughnessMap: curtainTextures.roughnessMap,
    emissiveMap: curtainTextures.emissiveMap,
    emissive: new THREE.Color(0xfff0db),
    emissiveIntensity: 0.72,
    roughness: 0.14,
    metalness: 0.76,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.45,
  });

  const podiumGlass = new THREE.MeshPhysicalMaterial({
    color: 0x3b78b8,
    emissive: 0xffe4b5,
    emissiveIntensity: 0.26,
    roughness: 0.1,
    metalness: 0.55,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.5,
  });

  const brushedSteel = new THREE.MeshStandardMaterial({
    color: 0xd0dce8,
    roughness: 0.28,
    metalness: 0.88,
    envMapIntensity: 1.35,
  });

  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x10203a,
    roughness: 0.38,
    metalness: 0.74,
    envMapIntensity: 1.15,
  });

  const concretePlaza = new THREE.MeshStandardMaterial({
    map: plazaTextures.map,
    roughnessMap: plazaTextures.roughnessMap,
    roughness: 0.68,
    metalness: 0.12,
    envMapIntensity: 0.9,
  });

  const reflectingPool = new THREE.MeshPhysicalMaterial({
    color: 0x0b2a52,
    roughness: 0.06,
    metalness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.75,
  });

  const industrialWall = new THREE.MeshStandardMaterial({
    map: industrialTex,
    roughness: 0.45,
    metalness: 0.25,
    envMapIntensity: 1.0,
  });

  const solarPanel = new THREE.MeshStandardMaterial({
    map: solarTex,
    roughness: 0.2,
    metalness: 0.78,
    envMapIntensity: 1.4,
  });

  const siloMetal = new THREE.MeshStandardMaterial({
    color: 0xcbd7e6,
    roughness: 0.24,
    metalness: 0.88,
    envMapIntensity: 1.4,
  });

  const cityBlock = new THREE.MeshStandardMaterial({
    color: 0x162d4d,
    roughness: 0.55,
    metalness: 0.4,
    envMapIntensity: 0.85,
  });

  const foliage = new THREE.MeshStandardMaterial({
    color: 0x204d49,
    roughness: 0.82,
    metalness: 0.05,
  });

  const trunk = new THREE.MeshStandardMaterial({
    color: 0x3a322d,
    roughness: 0.9,
    metalness: 0.04,
  });

  const warmBeacon = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
  });

  const skyGlow = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x60a5fa,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.2,
  });

  const textures = [
    curtainTextures.map,
    curtainTextures.roughnessMap,
    curtainTextures.emissiveMap,
    plazaTextures.map,
    plazaTextures.roughnessMap,
    solarTex,
    industrialTex,
    particleTexture,
    cloudTexture,
  ];

  const materials = [
    curtainGlass,
    podiumGlass,
    brushedSteel,
    darkSteel,
    concretePlaza,
    reflectingPool,
    industrialWall,
    solarPanel,
    siloMetal,
    cityBlock,
    foliage,
    trunk,
    warmBeacon,
    skyGlow,
  ];

  return {
    curtainGlass,
    podiumGlass,
    brushedSteel,
    darkSteel,
    concretePlaza,
    reflectingPool,
    industrialWall,
    solarPanel,
    siloMetal,
    cityBlock,
    foliage,
    trunk,
    warmBeacon,
    skyGlow,
    particleTexture,
    cloudTexture,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
