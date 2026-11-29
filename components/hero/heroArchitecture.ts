import * as THREE from 'three';
import type { SceneMaterialSet } from './heroSceneMaterials';

export interface ArchitecturalWorld {
  root: THREE.Group;
  clouds: THREE.Group;
  cloudMat: THREE.MeshBasicMaterial;
  particles: THREE.Points;
  particleMat: THREE.PointsMaterial;
  skyUniforms: { uTime: { value: number }; uThemeMix: { value: number } };
  beaconLight: THREE.Mesh;
  dispose: () => void;
}

function addShadowFlags(obj: THREE.Object3D, cast: boolean, receive: boolean) {
  obj.castShadow = cast;
  obj.receiveShadow = receive;
}

function createApexSkyscraper(
  mats: SceneMaterialSet,
  geometries: THREE.BufferGeometry[]
): { group: THREE.Group; beacon: THREE.Mesh } {
  const group = new THREE.Group();
  group.name = 'ApexCorporateSkyscraper';

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Grounded Granite & Glass Arrival Podium (y = 0 to 3.4)
  const podiumPlinthGeo = trackGeo(new THREE.BoxGeometry(17.5, 0.7, 13.5));
  const podiumPlinth = new THREE.Mesh(podiumPlinthGeo, mats.darkSteel);
  podiumPlinth.position.set(0, 0.35, 0);
  addShadowFlags(podiumPlinth, true, true);
  group.add(podiumPlinth);

  const podiumGlassGeo = trackGeo(new THREE.BoxGeometry(15.2, 2.7, 11.4));
  const podiumGlass = new THREE.Mesh(podiumGlassGeo, mats.podiumGlass);
  podiumGlass.position.set(0, 2.05, 0);
  addShadowFlags(podiumGlass, true, true);
  group.add(podiumGlass);

  // Cantilevered Steel & Glass Entrance Canopy facing +Z plaza
  const canopyBeamGeo = trackGeo(new THREE.BoxGeometry(9.6, 0.32, 4.4));
  const canopy = new THREE.Mesh(canopyBeamGeo, mats.brushedSteel);
  canopy.position.set(0, 3.1, 7.2);
  addShadowFlags(canopy, true, true);
  group.add(canopy);

  const canopyUnderGlowGeo = trackGeo(new THREE.BoxGeometry(8.8, 0.08, 3.6));
  const canopyGlow = new THREE.Mesh(canopyUnderGlowGeo, mats.skyGlow);
  canopyGlow.position.set(0, 2.91, 7.2);
  group.add(canopyGlow);

  // Primary Lower & Mid Tower Shaft (y = 3.4 to 23.4)
  const lowerShaftGeo = trackGeo(new THREE.BoxGeometry(11.6, 20.0, 9.2));
  const lowerShaft = new THREE.Mesh(lowerShaftGeo, mats.curtainGlass);
  lowerShaft.position.set(0, 13.4, -0.3);
  addShadowFlags(lowerShaft, true, true);
  group.add(lowerShaft);

  // Chamfered East/West Wing Massing (adds architectural depth)
  const eastWingGeo = trackGeo(new THREE.BoxGeometry(3.2, 16.2, 7.4));
  const eastWing = new THREE.Mesh(eastWingGeo, mats.curtainGlass);
  eastWing.position.set(6.4, 11.5, -0.8);
  addShadowFlags(eastWing, true, true);
  group.add(eastWing);

  const westWingGeo = trackGeo(new THREE.BoxGeometry(2.8, 13.4, 7.2));
  const westWing = new THREE.Mesh(westWingGeo, mats.curtainGlass);
  westWing.position.set(-6.1, 10.1, -0.9);
  addShadowFlags(westWing, true, true);
  group.add(westWing);

  // Mid Sky-Terrace Structural Collar (y = 23.4 to 24.3)
  const collarGeo = trackGeo(new THREE.BoxGeometry(12.2, 0.9, 9.8));
  const collar = new THREE.Mesh(collarGeo, mats.darkSteel);
  collar.position.set(0, 23.85, -0.3);
  addShadowFlags(collar, true, true);
  group.add(collar);

  const collarStripGeo = trackGeo(new THREE.BoxGeometry(12.3, 0.14, 9.9));
  const collarStrip = new THREE.Mesh(collarStripGeo, mats.skyGlow);
  collarStrip.position.set(0, 23.85, -0.3);
  group.add(collarStrip);

  // Upper Executive Setback Tower (y = 24.3 to 34.8)
  const upperShaftGeo = trackGeo(new THREE.BoxGeometry(9.0, 10.5, 7.2));
  const upperShaft = new THREE.Mesh(upperShaftGeo, mats.curtainGlass);
  upperShaft.position.set(-0.3, 29.55, -0.4);
  addShadowFlags(upperShaft, true, true);
  group.add(upperShaft);

  // Angled Steel & Glass Corporate Crown
  const crownShape = new THREE.Shape();
  crownShape.moveTo(-4.6, 0);
  crownShape.lineTo(4.6, 0);
  crownShape.lineTo(4.6, 4.6);
  crownShape.lineTo(-4.6, 2.0);
  crownShape.closePath();

  const crownGeo = trackGeo(
    new THREE.ExtrudeGeometry(crownShape, {
      depth: 7.3,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 2,
    })
  );
  crownGeo.translate(0, 0, -3.65);
  const crownMesh = new THREE.Mesh(crownGeo, mats.darkSteel);
  crownMesh.position.set(-0.3, 34.8, -0.4);
  addShadowFlags(crownMesh, true, false);
  group.add(crownMesh);

  // Crown Luminous Architectural Spine & Spire
  const crownTrimGeo = trackGeo(new THREE.BoxGeometry(9.45, 0.2, 7.55));
  const crownTrim = new THREE.Mesh(crownTrimGeo, mats.skyGlow);
  crownTrim.position.set(-0.3, 34.85, -0.4);
  group.add(crownTrim);

  const spireGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.18, 6.4, 12));
  const spire = new THREE.Mesh(spireGeo, mats.brushedSteel);
  spire.position.set(3.2, 41.2, -0.4);
  group.add(spire);

  const beaconGeo = trackGeo(new THREE.SphereGeometry(0.18, 12, 12));
  const beacon = new THREE.Mesh(beaconGeo, mats.warmBeacon);
  beacon.position.set(3.2, 44.45, -0.4);
  group.add(beacon);

  // Vertical Brushed-Steel Facade Fins (InstancedMesh)
  const finGeo = trackGeo(new THREE.BoxGeometry(0.16, 20.6, 0.42));
  const finCount = 26;
  const finInstanced = new THREE.InstancedMesh(finGeo, mats.brushedSteel, finCount);
  finInstanced.castShadow = true;
  const dummy = new THREE.Object3D();
  let finIdx = 0;

  // Front and back facade vertical fins
  for (let i = 0; i < 9; i++) {
    const x = -4.8 + i * 1.2;
    dummy.position.set(x, 13.7, 4.35);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    finInstanced.setMatrixAt(finIdx++, dummy.matrix);

    dummy.position.set(x, 13.7, -4.95);
    dummy.updateMatrix();
    finInstanced.setMatrixAt(finIdx++, dummy.matrix);
  }
  // Upper shaft corner accent fins
  for (let i = 0; i < 8; i++) {
    const x = -3.8 + i * 1.08;
    dummy.position.set(x - 0.3, 29.4, 3.25);
    dummy.scale.set(1, 0.52, 1);
    dummy.updateMatrix();
    finInstanced.setMatrixAt(finIdx++, dummy.matrix);
  }
  finInstanced.instanceMatrix.needsUpdate = true;
  group.add(finInstanced);

  return { group, beacon };
}

function createIndustrialCampus(
  mats: SceneMaterialSet,
  geometries: THREE.BufferGeometry[]
): THREE.Group {
  const campus = new THREE.Group();
  campus.name = 'ApexIndustrialCampus';

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Ground Plaza Deck (y = 0)
  const groundGeo = trackGeo(new THREE.PlaneGeometry(240, 240));
  groundGeo.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(groundGeo, mats.concretePlaza);
  ground.position.y = 0;
  ground.receiveShadow = true;
  campus.add(ground);

  // Foreground Architectural Reflecting Water Basin
  const poolFrameGeo = trackGeo(new THREE.BoxGeometry(24, 0.24, 9.6));
  const poolFrame = new THREE.Mesh(poolFrameGeo, mats.darkSteel);
  poolFrame.position.set(0, 0.12, 14.5);
  poolFrame.receiveShadow = true;
  campus.add(poolFrame);

  const poolWaterGeo = trackGeo(new THREE.BoxGeometry(23.1, 0.26, 8.7));
  const poolWater = new THREE.Mesh(poolWaterGeo, mats.reflectingPool);
  poolWater.position.set(0, 0.13, 14.5);
  poolWater.receiveShadow = true;
  campus.add(poolWater);

  // East Campus: Composite Textile & Apparel Mill with Sawtooth Skylights + Solar Array
  const textileGroup = new THREE.Group();
  textileGroup.position.set(22, 0, -4);

  const millHallGeo = trackGeo(new THREE.BoxGeometry(16, 4.8, 12));
  const millHall = new THREE.Mesh(millHallGeo, mats.industrialWall);
  millHall.position.set(0, 2.4, 0);
  addShadowFlags(millHall, true, true);
  textileGroup.add(millHall);

  const millTrimGeo = trackGeo(new THREE.BoxGeometry(16.3, 0.35, 12.3));
  const millTrim = new THREE.Mesh(millTrimGeo, mats.darkSteel);
  millTrim.position.set(0, 4.9, 0);
  textileGroup.add(millTrim);

  // Sawtooth skylights
  const sawGeo = trackGeo(new THREE.CylinderGeometry(1.1, 1.1, 11.4, 3));
  sawGeo.rotateX(Math.PI / 2);
  for (let i = -2; i <= 2; i++) {
    const bay = new THREE.Mesh(sawGeo, mats.brushedSteel);
    bay.position.set(i * 2.9, 5.35, 0);
    bay.scale.set(1.2, 0.7, 1);
    addShadowFlags(bay, true, false);
    textileGroup.add(bay);
  }

  // Rooftop Photovoltaic Solar Panel Array (InstancedMesh)
  const panelGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.08, 1.35));
  const solarRows = 4;
  const solarCols = 5;
  const solarMesh = new THREE.InstancedMesh(panelGeo, mats.solarPanel, solarRows * solarCols);
  const dummy = new THREE.Object3D();
  let sIdx = 0;
  for (let r = 0; r < solarRows; r++) {
    for (let c = 0; c < solarCols; c++) {
      dummy.position.set(-5.6 + c * 2.8, 5.85, -4.2 + r * 2.75);
      dummy.rotation.set(0.28, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      solarMesh.setMatrixAt(sIdx++, dummy.matrix);
    }
  }
  solarMesh.instanceMatrix.needsUpdate = true;
  textileGroup.add(solarMesh);

  // Glazed Admin Annex on Textile Plant
  const annexGeo = trackGeo(new THREE.BoxGeometry(4.4, 6.2, 4.8));
  const annex = new THREE.Mesh(annexGeo, mats.podiumGlass);
  annex.position.set(-7.6, 3.1, 3.2);
  addShadowFlags(annex, true, true);
  textileGroup.add(annex);

  campus.add(textileGroup);

  // West Campus: Cold-Chain Logistics & Frozen Foods Processing Facility
  const foodGroup = new THREE.Group();
  foodGroup.position.set(-22, 0, -2.5);

  const coldBayGeo = trackGeo(new THREE.BoxGeometry(15, 5.6, 11));
  const coldBay = new THREE.Mesh(coldBayGeo, mats.industrialWall);
  coldBay.position.set(0, 2.8, 0);
  addShadowFlags(coldBay, true, true);
  foodGroup.add(coldBay);

  const coldRoofBandGeo = trackGeo(new THREE.BoxGeometry(15.4, 0.4, 11.4));
  const coldRoofBand = new THREE.Mesh(coldRoofBandGeo, mats.darkSteel);
  coldRoofBand.position.set(0, 5.65, 0);
  foodGroup.add(coldRoofBand);

  // Loading Bay Canopy
  const dockCanopyGeo = trackGeo(new THREE.BoxGeometry(12.2, 0.25, 2.6));
  const dockCanopy = new THREE.Mesh(dockCanopyGeo, mats.brushedSteel);
  dockCanopy.position.set(0, 3.3, 6.6);
  addShadowFlags(dockCanopy, true, true);
  foodGroup.add(dockCanopy);

  // Rooftop HVAC & Chiller Units
  const chillerGeo = trackGeo(new THREE.BoxGeometry(2.4, 1.3, 2.1));
  for (let i = -1; i <= 1; i++) {
    const chiller = new THREE.Mesh(chillerGeo, mats.siloMetal);
    chiller.position.set(i * 4.2, 6.5, -1.5);
    addShadowFlags(chiller, true, false);
    foodGroup.add(chiller);
  }
  campus.add(foodGroup);

  // West-Rear Midground: Specialty Chemicals & Bio-Agro Silos + R&D Lab
  const chemGroup = new THREE.Group();
  chemGroup.position.set(-19, 0, -18.5);

  const siloGeo = trackGeo(new THREE.CylinderGeometry(1.75, 1.75, 8.2, 24));
  const capGeo = trackGeo(new THREE.SphereGeometry(1.75, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));
  for (let i = 0; i < 3; i++) {
    const xOff = -3.8 + i * 3.8;
    const silo = new THREE.Mesh(siloGeo, mats.siloMetal);
    silo.position.set(xOff, 4.1, 0);
    addShadowFlags(silo, true, true);
    chemGroup.add(silo);

    const cap = new THREE.Mesh(capGeo, mats.brushedSteel);
    cap.position.set(xOff, 8.2, 0);
    chemGroup.add(cap);
  }

  // Elevated Pipe Rack connecting Silos to Lab
  const pipeRackGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 12, 12));
  pipeRackGeo.rotateZ(Math.PI / 2);
  const pipe1 = new THREE.Mesh(pipeRackGeo, mats.brushedSteel);
  pipe1.position.set(5.5, 5.2, 0);
  chemGroup.add(pipe1);
  const pipe2 = new THREE.Mesh(pipeRackGeo, mats.brushedSteel);
  pipe2.position.set(5.5, 4.5, 0.7);
  chemGroup.add(pipe2);

  // R&D Laboratory Wing
  const labGeo = trackGeo(new THREE.BoxGeometry(10.5, 6.8, 6.8));
  const lab = new THREE.Mesh(labGeo, mats.curtainGlass);
  lab.position.set(11.5, 3.4, 0);
  addShadowFlags(lab, true, true);
  chemGroup.add(lab);

  campus.add(chemGroup);

  // Landscaped Plaza Trees lining the Boulevard (InstancedMesh)
  const treePositions: [number, number][] = [
    [-14.5, 12.0],
    [-14.5, 18.0],
    [-14.5, 24.0],
    [14.5, 12.0],
    [14.5, 18.0],
    [14.5, 24.0],
    [-10.5, 7.8],
    [10.5, 7.8],
    [29.5, 6.5],
    [-29.5, 6.5],
  ];

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.13, 0.18, 1.8, 8));
  const canopyGeo = trackGeo(new THREE.IcosahedronGeometry(1.15, 1));
  const trunks = new THREE.InstancedMesh(trunkGeo, mats.trunk, treePositions.length);
  const canopies = new THREE.InstancedMesh(canopyGeo, mats.foliage, treePositions.length);
  canopies.castShadow = true;

  treePositions.forEach(([tx, tz], idx) => {
    const scale = 0.88 + ((idx * 17) % 5) * 0.08;
    dummy.position.set(tx, 0.9, tz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.set(1, scale, 1);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 2.35 * scale, tz);
    dummy.scale.set(scale, scale * 0.92, scale);
    dummy.updateMatrix();
    canopies.setMatrixAt(idx, dummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  campus.add(trunks, canopies);

  // Perimeter Dhaka City Skyline Silhouettes (InstancedMesh)
  const blockGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const cityPlacements: [number, number, number, number, number][] = [];
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 1.45 - Math.PI * 1.22;
    const radius = 56 + ((i * 19) % 28);
    const cx = Math.cos(angle) * radius;
    const cz = Math.sin(angle) * radius - 14;
    if (cz > 12) continue;
    const w = 5.5 + ((i * 7) % 6);
    const d = 5.5 + ((i * 11) % 6);
    const h = 10 + ((i * 13) % 22);
    cityPlacements.push([cx, cz, w, h, d]);
  }
  const skyline = new THREE.InstancedMesh(blockGeo, mats.cityBlock, cityPlacements.length);
  cityPlacements.forEach(([cx, cz, w, h, d], idx) => {
    dummy.position.set(cx, h / 2, cz);
    dummy.rotation.set(0, (idx % 4) * 0.08, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    skyline.setMatrixAt(idx, dummy.matrix);
  });
  skyline.instanceMatrix.needsUpdate = true;
  campus.add(skyline);

  return campus;
}

export function buildArchitecturalWorld(mats: SceneMaterialSet): ArchitecturalWorld {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const customMaterials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Procedural Atmospheric Sky Dome Shader (Daylight <-> Midnight Dark Mode)
  const skyUniforms = {
    uTime: { value: 0 },
    uThemeMix: { value: 0 },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uThemeMix;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);

        vec3 zenithDay = vec3(0.065, 0.245, 0.545);
        vec3 midDay = vec3(0.165, 0.435, 0.785);
        vec3 horizonDay = vec3(0.545, 0.735, 0.925);

        vec3 zenithNight = vec3(0.012, 0.032, 0.088);
        vec3 midNight = vec3(0.035, 0.095, 0.225);
        vec3 horizonNight = vec3(0.095, 0.215, 0.395);

        vec3 zenith = mix(zenithDay, zenithNight, uThemeMix);
        vec3 midSky = mix(midDay, midNight, uThemeMix);
        vec3 horizon = mix(horizonDay, horizonNight, uThemeMix);

        vec3 sky = mix(horizon, midSky, smoothstep(0.0, 0.24, h));
        sky = mix(sky, zenith, smoothstep(0.22, 0.82, h));

        // Subtle atmospheric cloud wisps
        vec2 cloudUv = dir.xz / (dir.y + 0.18) * 1.45 + vec2(uTime * 0.008, uTime * 0.003);
        float n = noise(cloudUv * 1.8) * 0.6 + noise(cloudUv * 3.7) * 0.4;
        float cloudMask = smoothstep(0.54, 0.82, n) * smoothstep(0.03, 0.35, h) * (1.0 - smoothstep(0.45, 0.9, h));
        vec3 cloudColor = mix(vec3(0.92, 0.96, 1.0), vec3(0.32, 0.48, 0.72), uThemeMix);
        sky = mix(sky, cloudColor, cloudMask * mix(0.38, 0.2, uThemeMix));

        // Solar / Lunar rim glow near right horizon shoulder
        vec3 sunDir = normalize(vec3(0.52, 0.26, -0.81));
        float sunAmt = max(dot(dir, sunDir), 0.0);
        vec3 celestialColor = mix(vec3(0.98, 0.88, 0.74), vec3(0.35, 0.62, 0.95), uThemeMix);
        sky += celestialColor * pow(sunAmt, 14.0) * mix(0.4, 0.22, uThemeMix);

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  customMaterials.push(skyMat);

  const skyGeo = trackGeo(new THREE.SphereGeometry(180, 32, 20));
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  root.add(skyDome);

  // Drifting Volumetric-Feel Atmospheric Cloud Billboards
  const clouds = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({
    map: mats.cloudTexture,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  customMaterials.push(cloudMat);
  const cloudPlaneGeo = trackGeo(new THREE.PlaneGeometry(42, 14));

  for (let i = 0; i < 8; i++) {
    const cMesh = new THREE.Mesh(cloudPlaneGeo, cloudMat);
    const x = -75 + i * 22;
    const y = 26 + (i % 3) * 6;
    const z = -55 - (i % 4) * 14;
    cMesh.position.set(x, y, z);
    cMesh.scale.set(0.85 + (i % 3) * 0.3, 0.8 + (i % 2) * 0.35, 1);
    clouds.add(cMesh);
  }
  root.add(clouds);

  // Subtle Floating Atmospheric Light Particles
  const particleCount = 180;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 76;
    pPositions[i * 3 + 1] = 1.5 + Math.random() * 34;
    pPositions[i * 3 + 2] = -25 + Math.random() * 62;
  }
  const particleGeo = trackGeo(new THREE.BufferGeometry());
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const particleMat = new THREE.PointsMaterial({
    size: 0.38,
    map: mats.particleTexture,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  customMaterials.push(particleMat);
  const particles = new THREE.Points(particleGeo, particleMat);
  root.add(particles);

  // Main Tower + Surrounding Industrial Campus
  const { group: skyscraper, beacon } = createApexSkyscraper(mats, geometries);
  skyscraper.position.set(1.2, 0, -2.2);
  root.add(skyscraper);

  const campus = createIndustrialCampus(mats, geometries);
  root.add(campus);

  return {
    root,
    clouds,
    cloudMat,
    particles,
    particleMat,
    skyUniforms,
    beaconLight: beacon,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      customMaterials.forEach((m) => m.dispose());
    },
  };
}
