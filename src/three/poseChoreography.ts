export type BreakpointMode = 'desktop' | 'tablet' | 'mobile';

export interface BottlePose {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
}

const DESKTOP_POSES: BottlePose[] = [
  // 0: Hero — centered stage, prominent C.E.O label with clearance below Navbar for lifted cap
  { x: 0.0, y: -0.15, z: 0.0, rotX: 0.03, rotY: -0.08, rotZ: 0.0, scale: 0.94 },
  // 1: Fragrance — glides large to the right, copy on left
  { x: 1.44, y: -0.08, z: 0.18, rotX: 0.05, rotY: 0.16, rotZ: -0.04, scale: 1.0 },
  // 2: Craft — glides to the left, macro atomizer/cap reveal below Navbar, copy on right
  { x: -1.36, y: -0.28, z: 0.32, rotX: 0.10, rotY: -0.16, rotZ: 0.03, scale: 1.0 },
  // 3: Collection — glides to the right with graceful sculptural tilt, commerce cleanly on left
  { x: 1.48, y: -0.06, z: 0.08, rotX: 0.15, rotY: -0.22, rotZ: -0.20, scale: 0.92 },
];

const TABLET_POSES: BottlePose[] = [
  // On tablet (768x1024), left column holds text + edition selector, bottle occupies right stage
  { x: 0.78, y: -0.10, z: -0.15, rotX: 0.03, rotY: -0.08, rotZ: 0.0, scale: 0.80 },
  { x: 0.92, y: -0.08, z: 0.02, rotX: 0.05, rotY: 0.14, rotZ: -0.04, scale: 0.82 },
  { x: -0.84, y: -0.22, z: 0.12, rotX: 0.10, rotY: -0.14, rotZ: 0.03, scale: 0.84 },
  { x: 0.94, y: -0.06, z: 0.0, rotX: 0.14, rotY: -0.18, rotZ: -0.18, scale: 0.78 },
];

const MOBILE_POSES: BottlePose[] = [
  // Mobile Hero: sits strictly inside h-[320px] spacer below CTAs and above edition selector
  { x: 0.0, y: -0.78, z: -0.35, rotX: 0.03, rotY: -0.06, rotZ: 0.0, scale: 0.48 },
  // Mobile Sections 2-4: compact bottle strictly inside top h-[310..325px] stage below Navbar and above section heading
  { x: 0.0, y: 0.74, z: -0.45, rotX: 0.05, rotY: 0.14, rotZ: -0.03, scale: 0.41 },
  { x: 0.0, y: 0.60, z: -0.35, rotX: 0.08, rotY: -0.12, rotZ: 0.02, scale: 0.39 },
  { x: 0.0, y: 0.76, z: -0.45, rotX: 0.12, rotY: -0.16, rotZ: -0.14, scale: 0.42 },
];

export function getBreakpointMode(width: number): BreakpointMode {
  if (width >= 1024) return 'desktop';
  if (width >= 768) return 'tablet';
  return 'mobile';
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Computes interpolated bottle pose for normalized scroll progress in [0, 3].
 * Uses smoothstep easing between each section anchor to preserve Butterly's glide cadence.
 */
export function evaluateBottlePose(scrollProgress: number, mode: BreakpointMode): BottlePose {
  const poses =
    mode === 'desktop' ? DESKTOP_POSES : mode === 'tablet' ? TABLET_POSES : MOBILE_POSES;
  const clamped = Math.max(0, Math.min(poses.length - 1, scrollProgress));
  const idx = Math.min(poses.length - 2, Math.floor(clamped));
  const localT = clamped - idx;
  const eased = localT * localT * (3 - 2 * localT);
  const a = poses[idx];
  const b = poses[idx + 1];

  return {
    x: lerp(a.x, b.x, eased),
    y: lerp(a.y, b.y, eased),
    z: lerp(a.z, b.z, eased),
    rotX: lerp(a.rotX, b.rotX, eased),
    rotY: lerp(a.rotY, b.rotY, eased),
    rotZ: lerp(a.rotZ, b.rotZ, eased),
    scale: lerp(a.scale, b.scale, eased),
  };
}

/**
 * Deterministic scroll-driven cap reveal factor in [0, 1] peaking in Section 3 (progress ~ 2.0).
 * Scrubs cleanly forward and in reverse.
 */
export function evaluateScrollCapOpen(scrollProgress: number): number {
  const enter = smoothstep(1.32, 1.72, scrollProgress);
  const exit = 1.0 - smoothstep(2.12, 2.36, scrollProgress);
  return clamp01(enter * exit);
}

/**
 * Computes local Cap position & rotation from normalized openProgress in [0, 1].
 * Lifting strictly along bottle local +Y first before side swing guarantees zero atomizer clipping while spinning.
 */
export function evaluateCapLocalTransform(openProgress: number) {
  const t = clamp01(openProgress);
  const liftPhase = smoothstep(0.0, 0.56, t);
  const tiltPhase = smoothstep(0.42, 1.0, t);

  return {
    posX: 0.28 * tiltPhase,
    posY: 0.40 * liftPhase + 0.09 * tiltPhase,
    posZ: -0.04 * tiltPhase,
    rotX: -0.08 * tiltPhase,
    rotY: 0.12 * tiltPhase,
    rotZ: -0.36 * tiltPhase,
  };
}
