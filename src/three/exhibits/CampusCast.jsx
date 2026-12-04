import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';
import { DARK, Link, METAL, useCanvasTexture, useEnergy } from './shared';
import { Glow, seeded } from '../common';

const BLOCKS = [
  [-1.25, 0.35, 0.55, 0.75, 0.5],
  [1.2, 0.5, 0.6, 1.05, 0.5],
  [-0.75, -0.9, 0.5, 1.3, 0.45],
  [0.85, -0.85, 0.65, 0.65, 0.5],
  [-0.55, 1.05, 0.7, 0.4, 0.4],
  [0.55, 1.1, 0.45, 0.55, 0.4],
];

const PANELS = [
  { pos: [-2.2, 0.75, 0.3], rot: 0.45, seed: 11 },
  { pos: [2.2, 0.95, 0.1], rot: -0.45, seed: 29 },
  { pos: [-1.35, 1.9, -0.9], rot: 0.25, seed: 47 },
  { pos: [1.25, 2.05, -0.8], rot: -0.25, seed: 71 },
];

function Panel({ pos, rot, seed, accent, index }) {
  const ref = useRef();
  const energy = useEnergy();
  const map = useCanvasTexture(256, 176, (g, w, h) => {
    const rnd = seeded(seed);
    g.fillStyle = 'rgba(36,25,12,0.82)';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = accent;
    g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, w - 3, h - 3);
    g.fillStyle = accent;
    g.beginPath();
    g.arc(28, 28, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f9f4ec';
    g.fillRect(50, 22, 70 + rnd() * 60, 11);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = `rgba(245,225,195,${0.5 - i * 0.07})`;
      g.fillRect(18, 62 + i * 22, 100 + rnd() * 118, 7);
    }
    g.fillStyle = accent;
    g.fillRect(18, 150, 64, 10);
  }, [accent, seed]);

  useFrame(() => {
    const { time, level } = energy.current;
    const spread = 1 + level * 0.1;
    ref.current.position.set(pos[0] * spread, pos[1] + Math.sin(time * 1.3 + index * 1.7) * 0.09, pos[2] + level * 0.3);
  });

  return (
    <group ref={ref} position={pos} rotation={[0, rot, 0]}>
      <mesh>
        <planeGeometry args={[1.12, 0.77]} />
        <meshBasicMaterial map={map} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Building({ x, z, w, h, d, accent, index }) {
  const lamp = useRef();
  const energy = useEnergy();
  useFrame(() => {
    const { time, level } = energy.current;
    lamp.current.material.opacity = 0.25 + level * 0.55 + Math.sin(time * 3 + index) * 0.15;
  });
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial {...DARK} />
        <Edges color={accent} />
      </mesh>
      <mesh position={[0, h + 0.035, 0]}>
        <boxGeometry args={[w * 0.82, 0.07, d * 0.82]} />
        <meshStandardMaterial {...METAL} />
      </mesh>
      <mesh ref={lamp} position={[0, h * 0.55, d / 2 + 0.006]}>
        <planeGeometry args={[w * 0.7, 0.045]} />
        <meshBasicMaterial color="#f3eadb" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

export default function CampusCast({ accent }) {
  const beacon = useRef();
  const energy = useEnergy();
  useFrame(() => {
    const { time, level } = energy.current;
    beacon.current.children.forEach((r, i) => {
      const p = (time * 0.5 + i / 3) % 1;
      r.scale.setScalar(0.25 + p * (1 + level));
      r.material.opacity = (1 - p) * 0.8;
    });
  });

  return (
    <group position={[0, -0.25, 0]}>
      <group position={[0, -1.25, 0]}>
        <mesh position={[0, -0.09, 0]}>
          <cylinderGeometry args={[2, 1.8, 0.18, 6]} />
          <meshStandardMaterial {...DARK} />
          <Edges color={accent} />
        </mesh>
        {BLOCKS.map(([x, z, w, h, d], i) => (
          <Building key={i} index={i} x={x} z={z} w={w} h={h} d={d} accent={accent} />
        ))}
        {/* Central hall: steps, colonnade, roof, signal spire */}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[1.15, 0.16, 0.9]} />
          <meshStandardMaterial {...METAL} />
        </mesh>
        {[-0.4, -0.133, 0.133, 0.4].map((x) =>
          [-0.28, 0.28].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.55, z]}>
              <cylinderGeometry args={[0.042, 0.042, 0.8, 12]} />
              <meshStandardMaterial {...METAL} />
            </mesh>
          )),
        )}
        <mesh position={[0, 1.02, 0]}>
          <boxGeometry args={[1.1, 0.14, 0.82]} />
          <meshStandardMaterial {...DARK} />
          <Edges color={accent} />
        </mesh>
        <mesh position={[0, 1.09, 0]}>
          <sphereGeometry args={[0.34, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial {...METAL} />
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <cylinderGeometry args={[0.012, 0.025, 0.7, 8]} />
          <meshStandardMaterial {...METAL} />
        </mesh>
        <group position={[0, 2.1, 0]}>
          <Glow color={accent} size={0.8} opacity={0.9} />
          <group ref={beacon} rotation={[-Math.PI / 2, 0, 0]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i}>
                <ringGeometry args={[0.58, 0.6, 48]} />
                <meshBasicMaterial color={accent} transparent depthWrite={false} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
      {PANELS.map((p, i) => (
        <group key={i}>
          <Panel {...p} accent={accent} index={i} />
          <Link from={[0, 0.85, 0]} to={p.pos} bend={[0, 0.55, 0.2]} color={accent} offset={i * 0.23} />
        </group>
      ))}
    </group>
  );
}
