export type ShadowObjectShape = 'cube' | 'cone' | 'sphere' | 'tree' | 'star'

export interface ShadowGeometry {
  /** Horizontal shadow shift in SVG units (-90..+90) */
  offsetX: number
  /** Horizontal shadow stretch (0.6..1.8) */
  scaleX: number
  /** Vertical shadow flattening */
  scaleY: number
}

/**
 * Deterministic trigonometry-based shadow projection:
 * - lightAngleDeg: -60 (left) to +60 (right), 0 is directly overhead.
 * - lightDistance: 1 (close = larger shadow) to 3 (far = smaller shadow).
 */
export function computeShadowGeometry(lightAngleDeg: number, lightDistance: number): ShadowGeometry {
  const rad = (lightAngleDeg * Math.PI) / 180
  // Shadow projects opposite the light source
  const offsetX = -Math.sin(rad) * 85
  const distFactor = Math.max(0.7, Math.min(1.65, 1.9 - lightDistance * 0.35))
  const angleStretch = 1 + Math.abs(Math.sin(rad)) * 0.55
  return {
    offsetX: Math.round(offsetX * 10) / 10,
    scaleX: Math.round(distFactor * angleStretch * 100) / 100,
    scaleY: Math.round(0.32 * distFactor * 100) / 100,
  }
}

export function isShadowExperimentMatched(
  currentAngle: number,
  currentDistance: number,
  targetAngle: number,
  targetDistance: number,
  angleTolerance = 15,
): boolean {
  return Math.abs(currentAngle - targetAngle) <= angleTolerance && currentDistance === targetDistance
}
