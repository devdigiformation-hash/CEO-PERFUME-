import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { PERFUME_VARIANTS, VariantId } from '../data/productData';
import {
  applyVariantLabel,
  BottleMeshRefs,
  createStudioEnvironment,
  upgradeBottleScene,
} from '../three/studioMaterials';
import {
  clamp01,
  evaluateBottlePose,
  evaluateCapLocalTransform,
  getBreakpointMode,
  lerp,
  smoothstep,
} from '../three/poseChoreography';

interface BottleCanvasProps {
  activeSection: number;
  craftInView: boolean;
  selectedVariant: VariantId;
  capManualOpen: boolean | null;
  sprayNonce: number;
  reducedMotion: boolean;
  onModelReady?: () => void;
  onEffectiveCapChange?: (isOpen: boolean) => void;
}

interface EditionModelEntry {
  scene: THREE.Group;
  refs: BottleMeshRefs;
}

function isWebGLSupported(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl');
  } catch {
    return false;
  }
}

function createMistTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(247, 232, 192, 0.95)');
  grad.addColorStop(0.35, 'rgba(218, 186, 118, 0.45)');
  grad.addColorStop(1, 'rgba(218, 186, 118, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function BottleCanvas({
  activeSection,
  craftInView,
  selectedVariant,
  capManualOpen,
  sprayNonce,
  reducedMotion,
  onModelReady,
  onEffectiveCapChange,
}: BottleCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(() => !isWebGLSupported());
  const [modelReady, setModelReady] = useState(false);

  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;

  const craftInViewRef = useRef(craftInView);
  craftInViewRef.current = craftInView;

  const selectedVariantRef = useRef(selectedVariant);
  selectedVariantRef.current = selectedVariant;

  const capManualRef = useRef(capManualOpen);
  capManualRef.current = capManualOpen;

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const onModelReadyRef = useRef(onModelReady);
  onModelReadyRef.current = onModelReady;

  const onEffectiveCapChangeRef = useRef(onEffectiveCapChange);
  onEffectiveCapChangeRef.current = onEffectiveCapChange;

  const lastCapReportedRef = useRef<boolean | null>(null);
  const refsRef = useRef<BottleMeshRefs | null>(null);
  const spinPivotRef = useRef<THREE.Group | null>(null);
  const mistPointsRef = useRef<THREE.Points | null>(null);
  const modelCacheRef = useRef<Partial<Record<VariantId, EditionModelEntry>>>({});
  const loadEditionRef = useRef<((vid: VariantId) => void) | null>(null);

  // Natural-speed Craft cap playback timestamps (real wall clock so 1.0x speed stays accurate regardless of GPU FPS)
  const craftEnteredAtRef = useRef<number>(-1);
  const craftLeftAtRef = useRef<number>(-1);
  useEffect(() => {
    const now = performance.now();
    if (craftInView) {
      craftEnteredAtRef.current = now;
      craftLeftAtRef.current = -1;
    } else {
      if (craftEnteredAtRef.current >= 0) {
        craftLeftAtRef.current = now;
      }
      craftEnteredAtRef.current = -1;
    }
  }, [craftInView]);

  // Trigger mist burst via mutable ref state inside RAF
  const mistTimerRef = useRef<number>(-1);
  useEffect(() => {
    if (sprayNonce > 0) {
      mistTimerRef.current = 0;
    }
  }, [sprayNonce]);

  // Swap distinct physical 50ML / 100ML GLB edition smoothly when variant changes
  useEffect(() => {
    const spinPivot = spinPivotRef.current;
    const loaderFn = loadEditionRef.current;
    if (!spinPivot || !loaderFn) return;

    const cached = modelCacheRef.current[selectedVariant];
    if (cached) {
      for (const vid of ['50ml', '100ml'] as VariantId[]) {
        const entry = modelCacheRef.current[vid];
        if (entry) {
          entry.scene.visible = vid === selectedVariant;
        }
      }
      refsRef.current = cached.refs;
      if (mistPointsRef.current) {
        mistPointsRef.current.position.copy(cached.refs.sprayNozzlePos);
      }
    } else {
      loaderFn(selectedVariant);
    }
  }, [selectedVariant]);

  useEffect(() => {
    if (!webglFailed) return;
    onModelReady?.();
  }, [webglFailed, onModelReady]);

  useEffect(() => {
    if (webglFailed) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    let currentDpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(currentDpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    // Calibrated directly to match our verified 4K studio renders
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(
      32,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.set(0, 0.04, 5.4);

    // Calibrated studio key, fill, rim & warm amber core lights matching studioRenderV2
    const keyLight = new THREE.DirectionalLight(0xfff7ea, 1.85);
    keyLight.position.set(-4.2, 4.5, 6.2);
    scene.add(keyLight);

    const frontFill = new THREE.DirectionalLight(0xfff2d6, 0.65);
    frontFill.position.set(1.2, 1.0, 6.8);
    scene.add(frontFill);

    const rimLight = new THREE.DirectionalLight(0xe4efff, 1.55);
    rimLight.position.set(5.4, 3.0, -2.0);
    scene.add(rimLight);

    const warmGlow = new THREE.PointLight(0xffc952, 1.65, 5.2, 1.6);
    warmGlow.position.set(0.0, 0.05, -1.8);
    scene.add(warmGlow);

    const ambient = new THREE.AmbientLight(0xffffff, 0.14);
    scene.add(ambient);

    const outerPivot = new THREE.Group();
    const spinPivot = new THREE.Group();
    spinPivotRef.current = spinPivot;
    outerPivot.add(spinPivot);
    scene.add(outerPivot);

    // Subtle mist plume attached inside spinPivot so mist always sprays out of active nozzle
    const MIST_COUNT = 150;
    const mistPositions = new Float32Array(MIST_COUNT * 3);
    const mistVelocities = new Float32Array(MIST_COUNT * 3);
    const mistSeeds = new Float32Array(MIST_COUNT);
    for (let i = 0; i < MIST_COUNT; i++) {
      const spread = 0.28 + Math.random() * 0.42;
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.1 + Math.random() * 1.4;
      mistVelocities[i * 3] = Math.cos(angle) * spread;
      mistVelocities[i * 3 + 1] = Math.sin(angle) * spread * 0.72 + 0.14;
      mistVelocities[i * 3 + 2] = speed;
      mistSeeds[i] = Math.random();
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPositions, 3));
    const mistTex = createMistTexture();
    const mistMat = new THREE.PointsMaterial({
      size: 0.085,
      map: mistTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mistPoints = new THREE.Points(mistGeo, mistMat);
    mistPoints.position.set(0, 0.854, 0.192);
    mistPoints.visible = false;
    mistPointsRef.current = mistPoints;
    spinPivot.add(mistPoints);

    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    const texLoader = new THREE.TextureLoader();
    const gltfLoader = new GLTFLoader();
    const loadingEditions = new Set<VariantId>();
    let disposed = false;
    let modelLoadedAt = -1;
    let firstReadyNotified = false;

    const loadEdition = (vid: VariantId) => {
      if (disposed || modelCacheRef.current[vid] || loadingEditions.has(vid)) return;
      loadingEditions.add(vid);
      const v = PERFUME_VARIANTS[vid];

      gltfLoader.load(
        v.modelUrl,
        (gltf) => {
          loadingEditions.delete(vid);
          if (disposed) return;

          const refs = upgradeBottleScene(gltf.scene, maxAniso, vid);
          applyVariantLabel(refs.label, texLoader, v.labelTextureUrl, v.labelMrTextureUrl, maxAniso);

          gltf.scene.visible = selectedVariantRef.current === vid;
          spinPivot.add(gltf.scene);
          modelCacheRef.current[vid] = { scene: gltf.scene, refs };

          if (selectedVariantRef.current === vid) {
            refsRef.current = refs;
            mistPoints.position.copy(refs.sprayNozzlePos);
            if (!firstReadyNotified) {
              firstReadyNotified = true;
              modelLoadedAt = performance.now();
              requestAnimationFrame(() => {
                if (!disposed) setModelReady(true);
              });
              onModelReadyRef.current?.();
              // Preload alternate edition quietly so 50ML / 100ML switch is instant
              const alt: VariantId = vid === '100ml' ? '50ml' : '100ml';
              loadEdition(alt);
            }
          }
        },
        undefined,
        () => {
          loadingEditions.delete(vid);
          if (!disposed && !firstReadyNotified) {
            setWebglFailed(true);
          }
        }
      );
    };

    loadEditionRef.current = loadEdition;
    loadEdition(selectedVariantRef.current);

    // Interactive pointer drag & keyboard arrow nudge state
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let dragYawOffset = 0;
    let dragPitchOffset = 0;
    let dragYawVel = 0;
    let dragPitchVel = 0;
    let turntableAngle = 0;

    const hitTestBottle = (clientX: number, clientY: number): boolean => {
      if (!refsRef.current) return false;
      pointerNdc.x = (clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(spinPivot, true);
      if (hits.length > 0) return true;
      const worldCenter = new THREE.Vector3();
      outerPivot.getWorldPosition(worldCenter);
      const projected = worldCenter.clone().project(camera);
      const dx = pointerNdc.x - projected.x;
      const dy = pointerNdc.y - projected.y;
      return dx * dx + dy * dy < 0.14;
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, select, [role="dialog"], [data-no-drag]')) return;
      if (!hitTestBottle(e.clientX, e.clientY)) return;
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      document.body.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dragYawOffset += dx * 0.0085;
      dragPitchOffset = Math.max(-0.35, Math.min(0.35, dragPitchOffset + dy * 0.0045));
      dragYawVel = dx * 0.0085;
      dragPitchVel = dy * 0.0045;
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      document.body.style.cursor = '';
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        dragYawVel += 0.095;
      } else if (e.key === 'ArrowLeft') {
        dragYawVel -= 0.095;
      } else if (e.key === 'ArrowUp') {
        dragPitchVel = Math.max(-0.08, dragPitchVel - 0.04);
      } else if (e.key === 'ArrowDown') {
        dragPitchVel = Math.min(0.08, dragPitchVel + 0.04);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const currentPose = { ...evaluateBottlePose(activeSectionRef.current, getBreakpointMode(window.innerWidth)) };
    let currentVariantScale = PERFUME_VARIANTS[selectedVariantRef.current].bottleScale;
    let currentCapOpen = 0;

    let slowFrames = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const elapsedSec = Math.max(0.001, (now - lastTime) / 1000);
      const dt = Math.min(0.05, elapsedSec);
      const poseDt = Math.min(0.25, elapsedSec);
      lastTime = now;

      if (dt > 0.045 && currentDpr > 1) {
        slowFrames += 3;
        if (slowFrames >= 6) {
          currentDpr = 1;
          renderer.setPixelRatio(1);
        }
      } else if (dt > 0.028 && currentDpr > 1) {
        slowFrames += 1;
        if (slowFrames > 20) {
          currentDpr = 1;
          renderer.setPixelRatio(1);
        }
      } else {
        slowFrames = Math.max(0, slowFrames - 1);
      }

      const mode = getBreakpointMode(window.innerWidth);
      const targetPose = evaluateBottlePose(activeSectionRef.current, mode);
      const reduced = reducedMotionRef.current;

      // Smooth time-based section pose transition (never tied to scroll velocity)
      const dampRate = reduced ? 1.0 : 1 - Math.exp(-11.0 * poseDt);
      currentPose.x = lerp(currentPose.x, targetPose.x, dampRate);
      currentPose.y = lerp(currentPose.y, targetPose.y, dampRate);
      currentPose.z = lerp(currentPose.z, targetPose.z, dampRate);
      currentPose.rotX = lerp(currentPose.rotX, targetPose.rotX, dampRate);
      currentPose.rotY = lerp(currentPose.rotY, targetPose.rotY, dampRate);
      currentPose.rotZ = lerp(currentPose.rotZ, targetPose.rotZ, dampRate);
      currentPose.scale = lerp(currentPose.scale, targetPose.scale, dampRate);

      const targetVariantScale = PERFUME_VARIANTS[selectedVariantRef.current].bottleScale;
      currentVariantScale = lerp(currentVariantScale, targetVariantScale, dampRate);

      // Smooth initial handoff (minimal vertical lift so poster -> WebGL swap never jumps)
      let introLiftY = 0;
      let introSpin = 0;
      if (modelLoadedAt > 0 && !reduced) {
        const elapsed = (now - modelLoadedAt) / 1000;
        const riseT = clamp01(elapsed / 0.8);
        const easeOut = 1 - Math.pow(1 - riseT, 3);
        introLiftY = (1 - easeOut) * -0.04;
        introSpin = (1 - easeOut) * -0.18;
      }

      if (!isDragging && !reduced) {
        const tSec = now * 0.001;
        turntableAngle = Math.sin(tSec * 0.44) * 0.28;
        dragYawOffset += dragYawVel;
        dragPitchOffset = Math.max(-0.35, Math.min(0.35, dragPitchOffset + dragPitchVel));
        dragYawVel *= Math.exp(-5.5 * dt);
        dragPitchVel *= Math.exp(-6.5 * dt);
        dragPitchOffset *= Math.exp(-1.4 * dt);
      } else if (reduced) {
        turntableAngle = 0;
        dragYawOffset += dragYawVel;
        dragYawVel *= 0.85;
      }

      const floatY = reduced ? 0 : Math.sin(now * 0.0014) * 0.02;

      outerPivot.position.set(currentPose.x, currentPose.y + introLiftY + floatY, currentPose.z);
      outerPivot.rotation.set(currentPose.rotX, 0, currentPose.rotZ);
      outerPivot.scale.setScalar(currentPose.scale * currentVariantScale);

      spinPivot.rotation.set(
        dragPitchOffset,
        currentPose.rotY + turntableAngle + dragYawOffset + introSpin,
        0
      );

      // Natural-speed Craft sequence playback (enters Craft -> plays 0..1 in 1.05s and holds final open pose; leaves Craft -> smoothly resets to 0)
      let autoCapOpen = 0;
      if (craftEnteredAtRef.current >= 0) {
        if (reduced) {
          autoCapOpen = 1.0;
        } else {
          const playElapsed = Math.max(0, (now - craftEnteredAtRef.current) / 1000);
          autoCapOpen = smoothstep(0.0, 1.05, playElapsed);
        }
      } else if (craftLeftAtRef.current >= 0) {
        if (reduced) {
          autoCapOpen = 0.0;
          craftLeftAtRef.current = -1;
        } else {
          const resetElapsed = Math.max(0, (now - craftLeftAtRef.current) / 1000);
          if (resetElapsed >= 0.55) {
            autoCapOpen = 0.0;
            craftLeftAtRef.current = -1;
          } else {
            autoCapOpen = 1.0 - smoothstep(0.0, 0.55, resetElapsed);
          }
        }
      }

      const targetCap =
        capManualRef.current !== null
          ? capManualRef.current
            ? 1.0
            : 0.0
          : autoCapOpen;

      const capDamp = reduced ? 1.0 : 1 - Math.exp(-16.0 * poseDt);
      currentCapOpen = lerp(currentCapOpen, targetCap, capDamp);

      const isEffectivelyOpen = currentCapOpen > 0.38;
      if (lastCapReportedRef.current !== isEffectivelyOpen) {
        lastCapReportedRef.current = isEffectivelyOpen;
        onEffectiveCapChangeRef.current?.(isEffectivelyOpen);
      }

      if (refsRef.current?.cap) {
        const capXform = evaluateCapLocalTransform(currentCapOpen);
        refsRef.current.cap.position.set(capXform.posX, capXform.posY, capXform.posZ);
        refsRef.current.cap.rotation.set(capXform.rotX, capXform.rotY, capXform.rotZ);
      }

      // Atomizer mist visualization when triggered
      if (mistTimerRef.current >= 0 && !reduced) {
        mistTimerRef.current += dt;
        const duration = 1.15;
        if (mistTimerRef.current >= duration) {
          mistTimerRef.current = -1;
          mistPoints.visible = false;
          mistMat.opacity = 0;
        } else {
          mistPoints.visible = true;
          const t = mistTimerRef.current / duration;
          const arr = mistGeo.attributes.position.array as Float32Array;
          for (let i = 0; i < MIST_COUNT; i++) {
            const age = Math.max(0, t * 1.15 - mistSeeds[i] * 0.16);
            const drag = 1 - Math.exp(-2.8 * age);
            arr[i * 3] = mistVelocities[i * 3] * drag * 0.65;
            arr[i * 3 + 1] = mistVelocities[i * 3 + 1] * drag * 0.55;
            arr[i * 3 + 2] = mistVelocities[i * 3 + 2] * drag * 0.85;
          }
          mistGeo.attributes.position.needsUpdate = true;
          mistMat.opacity = Math.sin(t * Math.PI) * 0.62;
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      envTex.dispose();
      mistTex.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglFailed]);

  if (webglFailed) {
    const mode = getBreakpointMode(typeof window !== 'undefined' ? window.innerWidth : 1440);
    const pose = evaluateBottlePose(activeSection, mode);
    const isCapOpen = capManualOpen === true || (capManualOpen === null && craftInView);
    const src = isCapOpen
      ? '/assets/renders/ceo-atomizer-macro-4k.webp'
      : '/assets/renders/ceo-hero-front-4k.webp';
    const txPercent = pose.x * 22;
    const tyPercent = -pose.y * 12;

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center overflow-hidden"
      >
        <img
          src={src}
          alt="CEO Perfume bottle fallback render"
          style={{
            transform: `translate3d(${txPercent}%, ${tyPercent}%, 0) scale(${pose.scale}) rotate(${pose.rotZ}rad)`,
            transition: reducedMotion ? 'none' : 'transform 450ms ease-out',
          }}
          className="h-[68vh] w-auto max-w-[90vw] object-contain drop-shadow-[0_32px_60px_rgba(0,0,0,0.75)]"
        />
      </div>
    );
  }

  return (
    <>
      {!modelReady && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center overflow-hidden"
        >
          <img
            src="/assets/renders/ceo-hero-front-4k.webp"
            alt=""
            className="h-[38vh] w-auto max-w-[90vw] object-contain opacity-95 drop-shadow-[0_32px_60px_rgba(0,0,0,0.75)] md:h-[68vh]"
          />
        </div>
      )}
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      />
    </>
  );
}
