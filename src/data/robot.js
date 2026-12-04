// Joint limits (degrees) shared by the control panel and the 3D arm.
export const JOINTS = [
  { key: 'base', label: 'J1 · Base yaw', min: -160, max: 160 },
  { key: 'shoulder', label: 'J2 · Shoulder', min: -70, max: 90 },
  { key: 'elbow', label: 'J3 · Elbow', min: 0, max: 150 },
  { key: 'wrist', label: 'J4 · Wrist pitch', min: -20, max: 180 },
  { key: 'roll', label: 'J5 · Wrist roll', min: -180, max: 180 },
];

export const HOME_POSE = { base: 25, shoulder: 5, elbow: 82, wrist: 80, roll: 0 };

export const clampJoint = (key, v) => {
  const j = JOINTS.find((x) => x.key === key);
  return Math.min(j.max, Math.max(j.min, v));
};
