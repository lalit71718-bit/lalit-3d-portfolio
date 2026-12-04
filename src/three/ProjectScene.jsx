import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Glow, Particles, Studio, ease, pointer } from './common';
import { EnergyContext } from './exhibits/shared';
import CampusCast from './exhibits/CampusCast';
import FieldPilot from './exhibits/FieldPilot';
import GitContext from './exhibits/GitContext';
import TruthLens from './exhibits/TruthLens';

const EXHIBITS = { campuscast: CampusCast, fieldpilot: FieldPilot, gitcontext: GitContext, truthlens: TruthLens };

/** Shared pedestal, lighting response and hover "energy" for every exhibit. */
function Stage({ accent, active, children }) {
  const energy = useRef({ level: 0, time: 0 });
  const body = useRef();
  const lamp = useRef();
  const halo = useRef();
  const rings = useRef();
  const width = useThree((s) => s.viewport.width);

  useFrame((state, dt) => {
    const e = energy.current;
    e.level += ((active ? 1 : 0) - e.level) * ease(4, dt);
    e.time += Math.min(dt, 0.1) * (0.4 + e.level * 0.9);
    body.current.rotation.y += (Math.sin(e.time * 0.35) * 0.35 + pointer.x * 0.25 - body.current.rotation.y) * ease(3, dt);
    body.current.rotation.x += (-pointer.y * 0.08 - body.current.rotation.x) * ease(3, dt);
    body.current.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.07 + e.level * 0.08;
    body.current.scale.setScalar(1 + e.level * 0.06);
    lamp.current.intensity = 4 + e.level * 22;
    halo.current.material.opacity = 0.14 + e.level * 0.22;
    rings.current.rotation.z = e.time * 0.4;
  });

  return (
    <group scale={Math.min(1, width / 6.1)}>
      <pointLight ref={lamp} color={accent} position={[0, 1.4, 2.2]} distance={9} />
      <Glow ref={halo} color={accent} size={7} position={[0, 0, -2]} opacity={0.15} />
      <EnergyContext.Provider value={energy}>
        <group ref={body}>{children}</group>
      </EnergyContext.Provider>
      <group position={[0, -1.95, 0]} scale={0.82} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <circleGeometry args={[2.35, 72]} />
          <meshBasicMaterial color={accent} transparent opacity={0.07} depthWrite={false} />
        </mesh>
        <mesh>
          <ringGeometry args={[2.33, 2.35, 96]} />
          <meshBasicMaterial color={accent} transparent opacity={0.8} />
        </mesh>
        <group ref={rings}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]} position={[0, 0, 0.01]}>
              <ringGeometry args={[2.55, 2.58, 48, 1, 0, 1.2]} />
              <meshBasicMaterial color={accent} transparent opacity={0.45} />
            </mesh>
          ))}
        </group>
      </group>
      <Particles count={140} radius={[2.4, 3.8]} size={0.04} color={accent} />
    </group>
  );
}

export default function ProjectScene({ id, accent, active }) {
  const Exhibit = EXHIBITS[id];
  return (
    <>
      <Studio accent={accent} />
      <Stage accent={accent} active={active}>
        <Exhibit accent={accent} />
      </Stage>
    </>
  );
}
