'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSceneMaterials } from './heroSceneMaterials';
import { buildArchitecturalWorld } from './heroArchitecture';

interface HeroCanvas3DProps {
  activeSlide: number;
  reducedMotion: boolean;
  isDark?: boolean;
  onReady: () => void;
  onFallback: () => void;
}

interface CameraPreset {
  pos: [number, number, number];
  look: [number, number, number];
}

const SLIDE_PRESETS: CameraPreset[] = [
  // 0: Corporate Headquarters Main Approach
  { pos: [-4.2, 7.4, 30.5], look: [1.2, 13.8, -2.2] },
  // 1: West Campus — Frozen Foods & Cold-Chain Hub
  { pos: [-16.5, 8.8, 24.5], look: [-11.5, 7.2, -2.5] },
  // 2: East Campus — Textile Complex & Photovoltaic Solar Array
  { pos: [17.0, 9.2, 23.0], look: [11.5, 7.4, -3.5] },
  // 3: Central Boulevard & Agro R&D Complex
  { pos: [-9.5, 6.2, 34.0], look: [-3.0, 10.5, -8.5] },
  // 4: Specialty Chemicals Silos & Executive Sky Crown
  { pos: [-14.0, 11.2, 17.5], look: [-4.5, 11.5, -10.5] },
];

const INTRO_START_POS = new THREE.Vector3(-12.5, 12.8, 56.0);
const INTRO_START_LOOK = new THREE.Vector3(0.5, 15.0, -3.0);

const DAY_FOG_COLOR = new THREE.Color(0x4a82bf);
const NIGHT_FOG_COLOR = new THREE.Color(0x081833);

const DAY_HEMI_SKY = new THREE.Color(0xdbeafe);
const NIGHT_HEMI_SKY = new THREE.Color(0x4777b8);

const DAY_HEMI_GROUND = new THREE.Color(0x263f61);
const NIGHT_HEMI_GROUND = new THREE.Color(0x07101f);

const DAY_SUN_COLOR = new THREE.Color(0xfff2dc);
const NIGHT_SUN_COLOR = new THREE.Color(0x9ec5fe);

const DAY_RIM_COLOR = new THREE.Color(0x7dd3fc);
const NIGHT_RIM_COLOR = new THREE.Color(0x38bdf8);

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentPos = new THREE.Vector3();
const _currentLook = new THREE.Vector3();

function detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  const gl = renderer.getContext();
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const glName = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '') : '';
  return /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(glName);
}

function paceAfterDraw(gl: WebGLRenderingContext | WebGL2RenderingContext, cb: () => void) {
  if ('fenceSync' in gl && typeof gl.fenceSync === 'function') {
    const gl2 = gl as WebGL2RenderingContext;
    const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (sync) {
      gl2.flush();
      const poll = () => {
        const status = gl2.clientWaitSync(sync, 0, 0);
        if (status === gl2.TIMEOUT_EXPIRED) {
          window.setTimeout(poll, 12);
          return;
        }
        gl2.deleteSync(sync);
        cb();
      };
      window.setTimeout(poll, 16);
      return;
    }
  }
  window.setTimeout(cb, 32);
}

export default function HeroCanvas3D({
  activeSlide,
  reducedMotion,
  isDark = false,
  onReady,
  onFallback,
}: HeroCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeSlideRef = useRef(activeSlide);
  const reducedMotionRef = useRef(reducedMotion);
  const isDarkRef = useRef(isDark);
  const renderOnceRef = useRef<(() => void) | null>(null);
  const onReadyRef = useRef(onReady);
  const onFallbackRef = useRef(onFallback);

  useEffect(() => {
    activeSlideRef.current = activeSlide;
    if (reducedMotionRef.current) {
      renderOnceRef.current?.();
    }
  }, [activeSlide]);

  useEffect(() => {
    isDarkRef.current = isDark;
    if (reducedMotionRef.current) {
      renderOnceRef.current?.();
    }
  }, [isDark]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    onReadyRef.current = onReady;
    onFallbackRef.current = onFallback;
  }, [onReady, onFallback]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      onFallbackRef.current();
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL(renderer);
    if (isSoftwareGl) {
      renderer.dispose();
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          powerPreference: 'default',
          alpha: false,
        });
      } catch {
        onFallbackRef.current();
        return;
      }
    }

    const gl = renderer.getContext();
    const initialW = Math.max(container.clientWidth, 320);
    const initialH = Math.max(container.clientHeight, 320);

    renderer.setSize(initialW, initialH);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const fog = new THREE.FogExp2(isDarkRef.current ? NIGHT_FOG_COLOR : DAY_FOG_COLOR, 0.0052);
    const bgColor = new THREE.Color(isDarkRef.current ? NIGHT_FOG_COLOR : DAY_FOG_COLOR);

    const scene = new THREE.Scene();
    scene.background = bgColor;
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(44, initialW / initialH, 0.5, 320);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;

    const mats = createSceneMaterials(renderer);
    const world = buildArchitecturalWorld(mats);
    scene.add(world.root);

    // Three-Point Architectural Daylight / Moonlight Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x263f61, 1.05);
    scene.add(hemiLight);

    const sunKey = new THREE.DirectionalLight(0xfff2dc, 2.5);
    sunKey.position.set(38, 52, 28);
    if (!isSoftwareGl) {
      sunKey.castShadow = true;
      sunKey.shadow.mapSize.set(1024, 1024);
      sunKey.shadow.camera.near = 10;
      sunKey.shadow.camera.far = 140;
      sunKey.shadow.camera.left = -46;
      sunKey.shadow.camera.right = 46;
      sunKey.shadow.camera.top = 46;
      sunKey.shadow.camera.bottom = -46;
      sunKey.shadow.bias = -0.0005;
      sunKey.shadow.normalBias = 0.025;
    }
    scene.add(sunKey);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.0);
    rimLight.position.set(-34, 24, -36);
    scene.add(rimLight);

    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    let aspectFactor = initialW / initialH;
    let themeMix = isDarkRef.current ? 1 : 0;

    const updateResponsiveCameraProjection = (w: number, h: number) => {
      aspectFactor = w / Math.max(h, 1);
      camera.aspect = aspectFactor;
      if (aspectFactor < 0.78) {
        camera.fov = 56;
      } else if (aspectFactor < 1.15) {
        camera.fov = 49;
      } else if (aspectFactor > 2.0) {
        camera.fov = 40;
      } else {
        camera.fov = 44;
      }
      camera.updateProjectionMatrix();
    };
    updateResponsiveCameraProjection(initialW, initialH);

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotionRef.current || e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      onFallbackRef.current();
    };
    const handleContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const startTime = performance.now();
    let prevTime = startTime;
    let rafId = 0;
    let disposed = false;
    let readySignaled = false;

    if (reducedMotionRef.current) {
      const preset = SLIDE_PRESETS[activeSlideRef.current % SLIDE_PRESETS.length];
      _currentPos.set(...preset.pos);
      _currentLook.set(...preset.look);
    } else {
      _currentPos.copy(INTRO_START_POS);
      _currentLook.copy(INTRO_START_LOOK);
    }

    const applyThemeAtmosphere = (mix: number) => {
      world.skyUniforms.uThemeMix.value = mix;
      fog.color.copy(DAY_FOG_COLOR).lerp(NIGHT_FOG_COLOR, mix);
      bgColor.copy(DAY_FOG_COLOR).lerp(NIGHT_FOG_COLOR, mix);

      hemiLight.color.copy(DAY_HEMI_SKY).lerp(NIGHT_HEMI_SKY, mix);
      hemiLight.groundColor.copy(DAY_HEMI_GROUND).lerp(NIGHT_HEMI_GROUND, mix);
      hemiLight.intensity = THREE.MathUtils.lerp(1.12, 0.58, mix);

      sunKey.color.copy(DAY_SUN_COLOR).lerp(NIGHT_SUN_COLOR, mix);
      sunKey.intensity = THREE.MathUtils.lerp(2.6, 1.35, mix);

      rimLight.color.copy(DAY_RIM_COLOR).lerp(NIGHT_RIM_COLOR, mix);
      rimLight.intensity = THREE.MathUtils.lerp(0.95, 1.45, mix);

      mats.curtainGlass.emissiveIntensity = THREE.MathUtils.lerp(0.38, 1.28, mix);
      mats.podiumGlass.emissiveIntensity = THREE.MathUtils.lerp(0.22, 0.68, mix);
      mats.skyGlow.emissiveIntensity = THREE.MathUtils.lerp(0.65, 1.4, mix);

      world.cloudMat.opacity = THREE.MathUtils.lerp(0.54, 0.22, mix);
      world.particleMat.opacity = THREE.MathUtils.lerp(0.42, 0.74, mix);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.12, 0.98, mix);
    };

    const renderFrame = (now: number) => {
      if (disposed || contextLost) return;

      const dt = Math.min((now - prevTime) / 1000, 0.1);
      prevTime = now;
      const elapsed = (now - startTime) / 1000;

      const isReduced = reducedMotionRef.current;
      const targetTheme = isDarkRef.current ? 1 : 0;
      themeMix = isReduced
        ? targetTheme
        : THREE.MathUtils.damp(themeMix, targetTheme, 4.2, dt);
      applyThemeAtmosphere(themeMix);

      const slideIdx = Math.max(0, activeSlideRef.current) % SLIDE_PRESETS.length;
      const preset = SLIDE_PRESETS[slideIdx];

      const mobileZBoost = aspectFactor < 0.8 ? 9.0 : aspectFactor < 1.15 ? 4.0 : 0;
      const mobileYBoost = aspectFactor < 0.8 ? 1.4 : 0;

      if (isReduced) {
        _currentPos.set(preset.pos[0], preset.pos[1] + mobileYBoost, preset.pos[2] + mobileZBoost);
        _currentLook.set(preset.look[0], preset.look[1], preset.look[2]);
      } else {
        const introT = THREE.MathUtils.clamp(elapsed / 4.2, 0, 1);
        const easedIntro = 1 - Math.pow(1 - introT, 3);

        pointerSmooth.x = THREE.MathUtils.damp(pointerSmooth.x, pointerTarget.x, 3.2, dt);
        pointerSmooth.y = THREE.MathUtils.damp(pointerSmooth.y, pointerTarget.y, 3.2, dt);

        const swayX = Math.sin(elapsed * 0.22) * 1.1;
        const swayY = Math.cos(elapsed * 0.17) * 0.35;

        const destX = preset.pos[0] + pointerSmooth.x * 1.65 + swayX;
        const destY = preset.pos[1] + mobileYBoost - pointerSmooth.y * 0.75 + swayY;
        const destZ = preset.pos[2] + mobileZBoost + Math.sin(elapsed * 0.14) * 0.7;

        if (introT < 1 && slideIdx === 0) {
          _targetPos.set(
            THREE.MathUtils.lerp(INTRO_START_POS.x, destX, easedIntro),
            THREE.MathUtils.lerp(INTRO_START_POS.y, destY, easedIntro),
            THREE.MathUtils.lerp(INTRO_START_POS.z, destZ, easedIntro)
          );
          _targetLook.set(
            THREE.MathUtils.lerp(
              INTRO_START_LOOK.x,
              preset.look[0] + pointerSmooth.x * 0.5,
              easedIntro
            ),
            THREE.MathUtils.lerp(
              INTRO_START_LOOK.y,
              preset.look[1] - pointerSmooth.y * 0.35,
              easedIntro
            ),
            THREE.MathUtils.lerp(INTRO_START_LOOK.z, preset.look[2], easedIntro)
          );
          _currentPos.copy(_targetPos);
          _currentLook.copy(_targetLook);
        } else {
          _targetPos.set(destX, destY, destZ);
          _targetLook.set(
            preset.look[0] + pointerSmooth.x * 0.55,
            preset.look[1] - pointerSmooth.y * 0.35,
            preset.look[2]
          );
          _currentPos.x = THREE.MathUtils.damp(_currentPos.x, _targetPos.x, 2.4, dt);
          _currentPos.y = THREE.MathUtils.damp(_currentPos.y, _targetPos.y, 2.4, dt);
          _currentPos.z = THREE.MathUtils.damp(_currentPos.z, _targetPos.z, 2.4, dt);

          _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, 2.8, dt);
          _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, 2.8, dt);
          _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, 2.8, dt);
        }

        world.skyUniforms.uTime.value = elapsed;
        world.clouds.children.forEach((child, idx) => {
          child.position.x += dt * (0.35 + (idx % 3) * 0.12);
          if (child.position.x > 95) child.position.x = -95;
        });

        world.particles.rotation.y = elapsed * 0.015;
        world.particles.position.y = Math.sin(elapsed * 0.4) * 0.45;
      }

      camera.position.copy(_currentPos);
      camera.lookAt(_currentLook);
      renderer.render(scene, camera);

      if (!readySignaled) {
        readySignaled = true;
        onReadyRef.current();
      }
    };

    renderOnceRef.current = () => renderFrame(performance.now());

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        renderer.setSize(w, h);
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
        updateResponsiveCameraProjection(w, h);
        if (reducedMotionRef.current) {
          renderFrame(performance.now());
        }
      }
    });
    resizeObserver.observe(container);

    const tick = () => {
      if (disposed || contextLost) return;
      renderFrame(performance.now());
      if (reducedMotionRef.current) return;

      if (isSoftwareGl) {
        paceAfterDraw(gl, tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      renderOnceRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      world.dispose();
      mats.dispose();
      envRT.dispose();
      envScene.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full overflow-hidden"
    />
  );
}
