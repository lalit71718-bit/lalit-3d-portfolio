import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Glow, ease, pointer } from './common';

const STEEL = { color: '#b2ada5', metalness: 0.96, roughness: 0.26 };
const GRAPHITE = { color: '#3a3732', metalness: 0.9, roughness: 0.38 };

/** Turns each face of an icosphere into its own bevelled armour plate. */
function usePlates(radius) {
  return useMemo(() => {
    const base = new THREE.IcosahedronGeometry(radius, 1);
    const pos = base.attributes.position;
    const plates = [];
    for (let f = 0; f < pos.count / 3; f++) {
      if (f % 4 === 1) continue; // gaps expose the energy core
      const v = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(pos, f * 3 + k));
      const centre = v[0].clone().add(v[1]).add(v[2]).divideScalar(3);
      const normal = centre.clone().normalize();
      const outer = v.map((p) => p.clone().lerp(centre, 0.2).addScaledVector(normal, 0.055).sub(centre));
      const inner = v.map((p) => p.clone().lerp(centre, 0.09).sub(centre));
      const tris = [outer[0], outer[1], outer[2], inner[2], inner[1], inner[0]];
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        tris.push(inner[i], inner[j], outer[j], inner[i], outer[j], outer[i]);
      }
      const geometry = new THREE.BufferGeometry().setFromPoints(tris);
      geometry.computeVertexNormals();
      plates.push({ geometry, centre, normal, phase: centre.x * 1.7 + centre.y * 2.3 + centre.z, dark: f % 3 === 0, paint: f % 7 === 2 });
    }
    base.dispose();
    return plates;
  }, [radius]);
}

function Ticks({ radius, count, color }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      o.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      o.rotation.z = a;
      o.scale.set(i % 6 === 0 ? 1.9 : 1, 1, 1);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [radius, count]);
  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <boxGeometry args={[0.07, 0.022, 0.09]} />
      <meshStandardMaterial {...STEEL} color={color} />
    </instancedMesh>
  );
}

function Ring({ radius, ticks, arc = 1.2, glow = '#ff5a1f' }) {
  return (
    <group>
      <mesh>
        <torusGeometry args={[radius, 0.045, 12, 160]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh>
        <torusGeometry args={[radius - 0.085, 0.012, 8, 160]} />
        <meshStandardMaterial {...GRAPHITE} />
      </mesh>
      {[0, Math.PI].map((a) => (
        <mesh key={a} rotation={[0, 0, a + 0.5]} position={[0, 0, 0.048]}>
          <torusGeometry args={[radius, 0.011, 8, 64, arc]} />
          <meshBasicMaterial color={glow} toneMapped={false} />
        </mesh>
      ))}
      <Ticks radius={radius + 0.085} count={ticks} color="#6e6962" />
      {/* Pivot hubs that visually couple this ring to its neighbour */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * radius, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.11, 0.11, 0.24, 24]} />
            <meshStandardMaterial {...GRAPHITE} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.118, 0.118, 0.035, 24]} />
            <meshBasicMaterial color={glow} toneMapped={false} />
          </mesh>
          <mesh position={[0, -s * 0.2, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.22, 12]} />
            <meshStandardMaterial {...STEEL} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function RoboticCore() {
  const root = useRef();
  const spin = useRef();
  const shell = useRef();
  const cage = useRef();
  const heart = useRef();
  const r1 = useRef();
  const r2 = useRef();
  const r3 = useRef();
  const drones = useRef();
  const plates = usePlates(1.05);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const k = ease(3, dt);
    root.current.rotation.y += (pointer.x * 0.45 - root.current.rotation.y) * k;
    root.current.rotation.x += (-pointer.y * 0.28 - root.current.rotation.x) * k;
    root.current.position.y = Math.sin(t * 0.8) * 0.08;
    spin.current.rotation.y += dt * 0.12;
    shell.current.rotation.y -= dt * 0.1;
    shell.current.children.forEach((m, i) => {
      const p = plates[i];
      const lift = Math.pow(Math.max(0, Math.sin(t * 0.9 + p.phase * 1.4)), 6) * 0.16;
      m.position.copy(p.centre).addScaledVector(p.normal, lift);
    });
    cage.current.rotation.x += dt * 0.35;
    cage.current.rotation.z += dt * 0.2;
    heart.current.scale.setScalar(1 + Math.sin(t * 2.2) * 0.045);
    r1.current.rotation.x = 1.15 + Math.sin(t * 0.31) * 0.4;
    r1.current.rotation.z += dt * 0.14;
    r2.current.rotation.y += dt * 0.27;
    r2.current.rotation.x = 0.4 + Math.cos(t * 0.27) * 0.3;
    r3.current.rotation.x += dt * 0.34;
    drones.current.rotation.y += dt * 0.45;
    drones.current.children.forEach((d, i) => {
      d.rotation.x += dt * (1 + i * 0.3);
      d.position.y = Math.sin(t * 1.1 + i * 2) * 0.55;
    });
  });

  return (
    <group ref={root}>
      <Glow size={5.6} opacity={0.42} />
      <Glow size={2.4} opacity={0.7} color="#ffb000" />
      <group ref={spin}>
        <group ref={heart}>
          <mesh>
            <sphereGeometry args={[0.46, 48, 48]} />
            <meshStandardMaterial color="#5c1b04" emissive="#ff4a0d" emissiveIntensity={1.7} roughness={0.35} />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[0.55, 2]} />
            <meshBasicMaterial color="#efe3cf" wireframe transparent opacity={0.35} />
          </mesh>
        </group>
        <pointLight color="#ff5a1f" intensity={9} distance={7} />
        <group ref={cage}>
          <mesh>
            <icosahedronGeometry args={[0.8, 0]} />
            <meshBasicMaterial color="#e8c98f" wireframe transparent opacity={0.45} />
          </mesh>
        </group>
        <group ref={shell}>
          {plates.map((p, i) => (
            <mesh key={i} geometry={p.geometry} position={p.centre}>
              <meshStandardMaterial {...(p.paint ? { color: '#ff5208', metalness: 0.5, roughness: 0.34 } : p.dark ? GRAPHITE : STEEL)} flatShading side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>

        <group ref={r1}>
          <Ring radius={1.55} ticks={60} />
        </group>
        <group ref={r2}>
          <Ring radius={1.92} ticks={72} arc={0.8} glow="#ffb000" />
        </group>
        <group rotation={[0, 0, 0.5]}>
          <group ref={r3}>
            <Ring radius={2.3} ticks={90} arc={0.45} />
          </group>
        </group>
      </group>

      <group ref={drones} rotation={[0.2, 0, -0.15]}>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(a) * 2.65, 0, Math.sin(a) * 2.65]}>
              <mesh>
                <octahedronGeometry args={[0.1]} />
                <meshStandardMaterial {...STEEL} flatShading />
              </mesh>
              <Glow size={0.45} opacity={0.65} color={i % 2 ? '#ffb000' : '#ff5a1f'} />
            </group>
          );
        })}
      </group>
    </group>
  );
}
