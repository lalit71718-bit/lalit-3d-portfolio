import { clampJoint } from '../data/robot';

export const DIM = { shoulderHeight: 0.9, upper: 1.55, fore: 1.35, tool: 0.62 };
const DEG = 180 / Math.PI;

/**
 * Analytic inverse kinematics: base yaw plus a two-link planar solution, with
 * the tool held pointing straight down. Angles are returned in degrees,
 * measured the same way the arm's joint groups rotate (0 = pointing up).
 */
export function solveIK(x, y, z) {
  const { shoulderHeight, upper: a, fore: b, tool } = DIM;
  const yaw = Math.atan2(x, z);
  const r = Math.max(0.25, Math.hypot(x, z));
  const h = y + tool - shoulderHeight;
  const dist = Math.hypot(r, h);
  const d = Math.min(a + b - 0.02, Math.max(Math.abs(a - b) + 0.3, dist));
  const q2 = Math.acos(Math.min(1, Math.max(-1, (d * d - a * a - b * b) / (2 * a * b))));
  const q1 = Math.atan2(r, h) - Math.atan2(b * Math.sin(q2), a + b * Math.cos(q2));
  const shoulder = clampJoint('shoulder', q1 * DEG);
  const elbow = clampJoint('elbow', q2 * DEG);
  return {
    base: clampJoint('base', yaw * DEG),
    shoulder,
    elbow,
    wrist: clampJoint('wrist', 180 - shoulder - elbow),
  };
}
