import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { Glow, ease } from './common';
import { solveIK, DIM } from './ik';
import { JOINTS } from '../data/robot';
import { useReducedMotionPref } from '../hooks/useMedia';

const STEEL = { color: '#c0bbb4', metalness: 0.96, roughness: 0.24 };
const SHELL = { color: '#443f37', metalness: 0.82, roughness: 0.34 };
const BLACK = { color: '#171513', metalness: 0.8, roughness: 0.42 };
const PAINT = { color: '#ff5208', metalness: 0.42, roughness: 0.36 };
const RAD = THREE.MathUtils.degToRad;

const Mat = ({ m }) => <meshStandardMaterial {...m} />;

/** A joint motor: drum, caps, bolts and a status ring, aligned with the X axis. */
function Motor({ r, w }) {
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[r, r, w, 40]} />
        <Mat m={BLACK} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, s * (w / 2 + 0.025), 0]}>
          <mesh>
            <cylinderGeometry args={[r * 0.82, r * 0.82, 0.05, 40]} />
            <Mat m={STEEL} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, s * 0.028, 0]}>
            <torusGeometry args={[r * 0.52, 0.011, 8, 48]} />
            <meshBasicMaterial color="#ffb000" toneMapped={false} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} position={[Math.cos(i * 1.047) * r * 0.68, s * 0.032, Math.sin(i * 1.047) * r * 0.68]}>
              <cylinderGeometry args={[0.018, 0.018, 0.02, 8]} />
              <Mat m={BLACK} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** Twin side plates, a central spine and a hydraulic rod between two joints. */
function Segment({ length, gap, depth }) {
  return (
    <group>
      {[-gap, gap].map((x) => (
        <group key={x} position={[x, length / 2, 0]}>
          <RoundedBox args={[0.085, length * 0.86, depth]} radius={0.035}>
            <Mat m={PAINT} />
          </RoundedBox>
          <mesh position={[Math.sign(x) * 0.047, 0, 0]}>
            <boxGeometry args={[0.012, length * 0.56, 0.032]} />
            <meshBasicMaterial color="#ff5a1f" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[gap * 1.5, length * 0.5, depth * 0.55]} radius={0.04} position={[0, length * 0.5, 0]}>
        <Mat m={SHELL} />
      </RoundedBox>
      <mesh position={[0, length * 0.42, -depth * 0.68]}>
        <cylinderGeometry args={[0.048, 0.048, length * 0.42, 16]} />
        <Mat m={BLACK} />
      </mesh>
      <mesh position={[0, length * 0.66, -depth * 0.68]}>
        <cylinderGeometry args={[0.026, 0.026, length * 0.36, 12]} />
        <Mat m={STEEL} />
      </mesh>
    </group>
  );
}

function Cable({ points }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), []);
  return (
    <mesh>
      <tubeGeometry args={[curve, 32, 0.022, 8, false]} />
      <meshStandardMaterial color="#0b0a08" metalness={0.3} roughness={0.6} />
    </mesh>
  );
}

export default function RobotArm({ mode, grip, manual, pose, readouts, sliders }) {
  const base = useRef();
  const shoulder = useRef();
  const elbow = useRef();
  const wrist = useRef();
  const roll = useRef();
  const fingers = useRef([]);
  const gripGlow = useRef();
  const reticle = useRef();
  const lastMove = useRef(-Infinity);
  const lastPointer = useRef(new THREE.Vector2());
  const opening = useRef(0.17);
  const reduced = useReducedMotionPref();
  const invalidate = useThree((s) => s.invalidate);

  const tools = useMemo(
    () => ({ ray: new THREE.Raycaster(), plane: new THREE.Plane(), normal: new THREE.Vector3(), target: new THREE.Vector3(0, 1.4, 1.5), hit: new THREE.Vector3() }),
    [],
  );

  useEffect(() => invalidate(), [mode, grip, manual, invalidate]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const { ray, plane, normal, target, hit } = tools;

    if (state.pointer.distanceToSquared(lastPointer.current) > 1e-6) {
      lastPointer.current.copy(state.pointer);
      lastMove.current = t;
    }
    // Follow the pointer while it is active; otherwise drift through a sweep.
    const following = mode === 'track' && t - lastMove.current < 4;

    let goal;
    if (mode === 'manual') {
      goal = manual;
    } else {
      if (following) {
        normal.set(state.camera.position.x, 0, state.camera.position.z).normalize();
        plane.setFromNormalAndCoplanarPoint(normal, hit.copy(normal).multiplyScalar(1.15));
        ray.setFromCamera(state.pointer, state.camera);
        if (ray.ray.intersectPlane(plane, hit)) target.lerp(hit, ease(14, dt));
      } else {
        hit.set(Math.sin(t * 0.45) * 1.9, 1.45 + Math.sin(t * 0.8) * 0.75, 1.35 + Math.cos(t * 0.33) * 0.35);
        target.lerp(hit, ease(3, dt));
      }
      target.y = THREE.MathUtils.clamp(target.y, 0.35, 3.1);
      goal = { ...solveIK(target.x, target.y, target.z), roll: following ? state.pointer.x * 110 : Math.sin(t * 0.7) * 90 };
    }

    const k = reduced ? 1 : ease(mode === 'manual' ? 9 : 6, dt);
    const cur = pose.current;
    for (const j of JOINTS) cur[j.key] += (goal[j.key] - cur[j.key]) * k;

    base.current.rotation.y = RAD(cur.base);
    shoulder.current.rotation.x = RAD(cur.shoulder);
    elbow.current.rotation.x = RAD(cur.elbow);
    wrist.current.rotation.x = RAD(cur.wrist);
    roll.current.rotation.y = RAD(cur.roll);

    opening.current += ((grip ? 0.065 : 0.17) - opening.current) * (reduced ? 1 : ease(10, dt));
    fingers.current[0].position.x = -opening.current;
    fingers.current[1].position.x = opening.current;
    gripGlow.current.material.opacity = grip ? 0.85 : 0.25;

    reticle.current.visible = mode !== 'manual';
    reticle.current.position.copy(target);
    reticle.current.quaternion.copy(state.camera.quaternion);
    reticle.current.scale.setScalar(1 + Math.sin(t * 4) * 0.07);

    // Telemetry is written straight to the DOM to avoid re-rendering React each frame.
    for (const j of JOINTS) {
      const value = Math.round(cur[j.key]);
      const text = `${value}°`;
      const out = readouts.current[j.key];
      if (out && out.textContent !== text) out.textContent = text;
      const input = sliders.current[j.key];
      if (input && mode !== 'manual' && Number(input.value) !== value) input.value = value;
    }
  });

  return (
    <>
      {/* Static pedestal */}
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.72, 0.8, 0.18, 48]} />
        <Mat m={SHELL} />
      </mesh>
      <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.63, 0.016, 8, 96]} />
        <meshBasicMaterial color="#ff5a1f" toneMapped={false} />
      </mesh>

      <group ref={base}>
        {/* J1 turntable and shoulder yoke */}
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.5, 0.58, 0.3, 40]} />
          <Mat m={PAINT} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.4, 0.46, 0.08, 40]} />
          <Mat m={BLACK} />
        </mesh>
        {[-0.34, 0.34].map((x) => (
          <RoundedBox key={x} args={[0.13, 0.55, 0.5]} radius={0.05} position={[x, 0.76, 0]}>
            <Mat m={PAINT} />
          </RoundedBox>
        ))}
        <RoundedBox args={[0.44, 0.3, 0.24]} radius={0.05} position={[0, 0.72, -0.4]}>
          <Mat m={BLACK} />
        </RoundedBox>

        <group ref={shoulder} position={[0, DIM.shoulderHeight, 0]}>
          <Motor r={0.27} w={0.74} />
          <Segment length={DIM.upper} gap={0.22} depth={0.28} />
          <Cable points={[[0.12, 0.1, -0.24], [0.15, 0.55, -0.42], [0.12, 1.15, -0.36], [0.08, DIM.upper, -0.22]]} />

          <group ref={elbow} position={[0, DIM.upper, 0]}>
            <Motor r={0.22} w={0.52} />
            <Segment length={DIM.fore} gap={0.15} depth={0.22} />
            <Cable points={[[-0.08, 0.05, -0.2], [-0.1, 0.5, -0.34], [-0.07, 1, -0.28], [-0.05, DIM.fore, -0.15]]} />

            <group ref={wrist} position={[0, DIM.fore, 0]}>
              <Motor r={0.15} w={0.34} />
              <group ref={roll}>
                {/* J5 flange and parallel gripper */}
                <mesh position={[0, 0.2, 0]}>
                  <cylinderGeometry args={[0.11, 0.13, 0.2, 28]} />
                  <Mat m={STEEL} />
                </mesh>
                <mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.115, 0.01, 8, 40]} />
                  <meshBasicMaterial color="#ffb000" toneMapped={false} />
                </mesh>
                <RoundedBox args={[0.48, 0.11, 0.18]} radius={0.03} position={[0, 0.35, 0]}>
                  <Mat m={BLACK} />
                </RoundedBox>
                {[-1, 1].map((s, i) => (
                  <group key={s} ref={(el) => { fingers.current[i] = el; }} position={[s * 0.17, 0, 0]}>
                    <RoundedBox args={[0.065, 0.24, 0.13]} radius={0.02} position={[0, 0.51, 0]}>
                      <Mat m={STEEL} />
                    </RoundedBox>
                    <RoundedBox args={[0.065, 0.14, 0.1]} radius={0.02} position={[-s * 0.025, 0.66, 0]} rotation={[0, 0, s * 0.35]}>
                      <Mat m={SHELL} />
                    </RoundedBox>
                  </group>
                ))}
                <Glow ref={gripGlow} position={[0, DIM.tool, 0]} size={0.55} opacity={0.3} color="#ffb000" />
              </group>
            </group>
          </group>
        </group>
      </group>

      <group ref={reticle}>
        <mesh>
          <ringGeometry args={[0.17, 0.182, 48]} />
          <meshBasicMaterial color="#ffb000" transparent opacity={0.8} depthTest={false} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 2]} position={[Math.cos((i * Math.PI) / 2) * 0.25, Math.sin((i * Math.PI) / 2) * 0.25, 0]}>
            <planeGeometry args={[0.09, 0.012]} />
            <meshBasicMaterial color="#ffb000" transparent opacity={0.8} depthTest={false} />
          </mesh>
        ))}
      </group>
    </>
  );
}
