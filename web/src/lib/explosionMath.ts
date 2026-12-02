export type Vec3Tuple = [number, number, number];

export function clampExplodeFactor(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computeAutoExplosionVector(
  partCenter: Vec3Tuple,
  modelCenter: Vec3Tuple
): Vec3Tuple {
  const dx = partCenter[0] - modelCenter[0];
  const dy = partCenter[1] - modelCenter[1];
  const dz = partCenter[2] - modelCenter[2];
  const length = Math.hypot(dx, dy, dz);
  if (length < 1e-4) {
    return [0, 1, 0];
  }
  return [dx / length, dy / length, dz / length];
}

export function computePartOffset(
  explodeVector: Vec3Tuple,
  factor: number,
  maxDistance = 1.35
): Vec3Tuple {
  const clamped = clampExplodeFactor(factor);
  return [
    explodeVector[0] * clamped * maxDistance,
    explodeVector[1] * clamped * maxDistance,
    explodeVector[2] * clamped * maxDistance,
  ];
}
