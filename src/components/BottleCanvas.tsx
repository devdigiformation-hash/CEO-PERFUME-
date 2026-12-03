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
  evaluateScrollCapOpen,
  getBreakpointMode,
  lerp,
} from '../three/poseChoreography';

interface BottleCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  selectedVariant: VariantId;
  capManualOpen: boolean | null;
  sprayNonce: number;
  reducedMotion: boolean;
  onModelReady?: () => void;
  onEffectiveCapChange?: (isOpen: boolean) => void;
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
  scrollProgressRef,
  selectedVariant,
  capManualOpen,
  sprayNonce,
  reducedMotion,
  onModelReady,
  onEffectiveCapChange,
}: BottleCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(() => !isWebGLSupported());
  const [fallbackTick, setFallbackTick] = useState(0);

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
  const texLoaderRef = useRef<THREE.TextureLoader | null>(null);
  const maxAnisoRef = useRef(8);

  // Trigger mist burst via mutable ref state inside RAF
  const mistTimerRef = useRef<number>(-1);
  useEffect(() => {
    if (sprayNonce > 0) {
      mistTimerRef.current = 0;
    }
  }, [sprayNonce]);

  // Swap 4K label texture smoothly when user toggles 50ML / 100ML
  useEffect(() => {
    const refs = refsRef.current;
    const loader = texLoaderRef.current;
    if (!refs || !loader) return;
    const v = PERFUME_VARIANTS[selectedVariant];
    applyVariantLabel(
      refs.label,
      loader,
      v.labelTextureUrl,
      v.labelMrTextureUrl,
      maxAnisoRef.current
    );
  }, [selectedVariant]);

  // Fallback ticker if WebGL is unavailable
  useEffect(() => {
    if (!webglFailed) return;
    onModelReady?.();
    const onScroll = () => setFallbackTick((n) => n + 1);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
    renderer.toneMappingExposure = 1.18;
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

    // Studio key, rim & warm amber glow lights matching 4K studio look
    const keyLight = new THREE.DirectionalLight(0xfff7ea, 1.85);
    keyLight.position.set(-4.2, 4.5, 6.2);
    scene.add(keyLight);

    const frontFill = new THREE.DirectionalLight(0xfff2d6, 0.72);
    frontFill.position.set(1.2, 1.0, 6.8);
    scene.add(frontFill);

    const rimLight = new THREE.DirectionalLight(0xe4efff, 1.9);
    rimLight.position.set(5.4, 3.0, -2.0);
    scene.add(rimLight);

    const warmGlow = new THREE.PointLight(0xffc952, 1.85, 5.2, 1.6);
    warmGlow.position.set(0.0, 0.05, -1.8);
    scene.add(warmGlow);

    const ambient = new THREE.AmbientLight(0xffffff, 0.14);
    scene.add(ambient);

    // Master animated pivot hierarchy:
    // outerPivot handles scroll choreography pose + scale + intro rise
    // spinPivot handles turntable + pointer drag + arrow nudges
    const outerPivot = new THREE.Group();
    const spinPivot = new THREE.Group();
    outerPivot.add(spinPivot);
    scene.add(outerPivot);

    // Subtle mist plume attached inside spinPivot so mist always sprays out of nozzle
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
    mistPoints.position.set(0, 0.875, 0.21);
    mistPoints.visible = false;
    spinPivot.add(mistPoints);

    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    maxAnisoRef.current = maxAniso;
    const texLoader = new THREE.TextureLoader();
    texLoaderRef.current = texLoader;

    const gltfLoader = new GLTFLoader();
    let disposed = false;
    let modelLoadedAt = -1;

    gltfLoader.load(
      '/models/ceo-bottle.glb',
      (gltf) => {
        if (disposed) return;
        const refs = upgradeBottleScene(gltf.scene, maxAniso);
        refsRef.current = refs;
        spinPivot.add(gltf.scene);
        const initialVariant = PERFUME_VARIANTS[selectedVariantRef.current];
        applyVariantLabel(
          refs.label,
          texLoader,
          initialVariant.labelTextureUrl,
          initialVariant.labelMrTextureUrl,
          maxAniso
        );
        modelLoadedAt = performance.now();
        onModelReadyRef.current?.();
      },
      undefined,
      () => {
        if (!disposed) setWebglFailed(true);
      }
    );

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
      // Generous fallback bounding sphere check around bottle center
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

    // Current damped state
    const currentPose = { ...evaluateBottlePose(0, getBreakpointMode(window.innerWidth)) };
    let currentVariantScale = PERFUME_VARIANTS[selectedVariantRef.current].bottleScale;
    let currentCapOpen = 0;

    // Performance monitor for adaptive DPR
    let slowFrames = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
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
      const scrollP = scrollProgressRef.current;
      const targetPose = evaluateBottlePose(scrollP, mode);
      const reduced = reducedMotionRef.current;

      // Damped pose interpolation (immediate under reduced motion)
      const dampRate = reduced ? 1.0 : 1 - Math.exp(-8.5 * dt);
      currentPose.x = lerp(currentPose.x, targetPose.x, dampRate);
      currentPose.y = lerp(currentPose.y, targetPose.y, dampRate);
      currentPose.z = lerp(currentPose.z, targetPose.z, dampRate);
      currentPose.rotX = lerp(currentPose.rotX, targetPose.rotX, dampRate);
      currentPose.rotY = lerp(currentPose.rotY, targetPose.rotY, dampRate);
      currentPose.rotZ = lerp(currentPose.rotZ, targetPose.rotZ, dampRate);
      currentPose.scale = lerp(currentPose.scale, targetPose.scale, dampRate);

      const targetVariantScale = PERFUME_VARIANTS[selectedVariantRef.current].bottleScale;
      currentVariantScale = lerp(currentVariantScale, targetVariantScale, dampRate);

      // Intro rise & brief cap flourish on load (0 -> 1 over 1.6s)
      let introLiftY = 0;
      let introSpin = 0;
      let introCapPulse = 0;
      if (modelLoadedAt > 0 && !reduced) {
        const elapsed = (now - modelLoadedAt) / 1000;
        const riseT = clamp01(elapsed / 1.25);
        const easeOut = 1 - Math.pow(1 - riseT, 3);
        introLiftY = (1 - easeOut) * -0.45;
        introSpin = (1 - easeOut) * -0.65;

        // Subtle opening lift & clean reseat during intro between 0.45s and 1.75s
        if (elapsed > 0.45 && elapsed < 1.85) {
          const p = (elapsed - 0.45) / 1.4;
          introCapPulse = Math.sin(p * Math.PI) * 0.42;
        }
      }

      // Gentle editorial turntable sweep keeping gold C.E.O label prominent while user drag/arrows enable full 360° spin
      if (!isDragging && !reduced) {
        const tSec = now * 0.001;
        turntableAngle = Math.sin(tSec * 0.46) * 0.34;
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

      // Subtle executive breath float when not reduced
      const floatY = reduced ? 0 : Math.sin(now * 0.0014) * 0.025;

      outerPivot.position.set(currentPose.x, currentPose.y + introLiftY + floatY, currentPose.z);
      outerPivot.rotation.set(currentPose.rotX, 0, currentPose.rotZ);
      outerPivot.scale.setScalar(currentPose.scale * currentVariantScale);

      spinPivot.rotation.set(
        dragPitchOffset,
        currentPose.rotY + turntableAngle + dragYawOffset + introSpin,
        0
      );

      // Cap state: manual Explore Cap toggle overrides scroll-driven Section 3 reveal
      const scrollCap = evaluateScrollCapOpen(scrollP);
      const targetCap =
        capManualRef.current !== null
          ? capManualRef.current
            ? 1.0
            : 0.0
          : Math.max(scrollCap, introCapPulse);

      const capDamp = reduced ? 1.0 : 1 - Math.exp(-13.5 * dt);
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

      // Subtle restrained atomizer mist visualization when triggered & cap is clear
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
  }, [webglFailed, scrollProgressRef]);

  if (webglFailed) {
    // Graceful 4K transparent PNG/WebP studio fallback when WebGL is unavailable
    void fallbackTick;
    const p = scrollProgressRef.current;
    const mode = getBreakpointMode(typeof window !== 'undefined' ? window.innerWidth : 1440);
    const pose = evaluateBottlePose(p, mode);
    const isCapOpen = capManualOpen === true || (capManualOpen === null && evaluateScrollCapOpen(p) > 0.45);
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
            transition: reducedMotion ? 'none' : 'transform 250ms ease-out',
          }}
          className="h-[68vh] w-auto max-w-[90vw] object-contain drop-shadow-[0_32px_60px_rgba(0,0,0,0.75)]"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    />
  );
}
