import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { DARK, Link, METAL, useCanvasTexture, useEnergy } from './shared';
import { Glow, seeded } from '../common';

const NODES = [
  { p: [-2.3, 0.1, 0.2], shape: 'octa' },
  { p: [-0.95, 1.05, -0.2], shape: 'box' },
  { p: [-0.95, -0.95, 0.4], shape: 'box' },
  { p: [0.25, 0.1, 0.65], shape: 'core' },
  { p: [1.35, 1.2, -0.1], shape: 'ring' },
  { p: [1.35, -1.0, 0.1], shape: 'ring' },
  { p: [2.45, 0.15, -0.3], shape: 'octa' },
];
const EDGES = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];

function Glyph({ shape, accent }) {
  if (shape === 'core')
    return (
      <mesh>
        <icosahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#0b3550" emissive={accent} emissiveIntensity={1.8} flatShading />
      </mesh>
    );
  return (
    <mesh>
      {shape === 'octa' && <octahedronGeometry args={[0.16]} />}
      {shape === 'box' && <boxGeometry args={[0.19, 0.19, 0.19]} />}
      {shape === 'ring' && <torusGeometry args={[0.13, 0.04, 10, 32]} />}
      <meshStandardMaterial {...METAL} emissive={accent} emissiveIntensity={0.35} />
    </mesh>
  );
}

function Node({ p, shape, accent, index }) {
  const group = useRef();
  const glyph = useRef();
  const glow = useRef();
  const energy = useEnergy();
  const big = shape === 'core';
  const s = big ? 0.82 : 0.58;

  useFrame(() => {
    const { time, level } = energy.current;
    const wave = Math.pow(Math.max(0, Math.sin(time * 2.8 - p[0] * 1.35)), 5);
    group.current.position.set(p[0], p[1] + Math.sin(time * 1.2 + index) * 0.06, p[2] + wave * level * 0.28);
    glyph.current.rotation.y = time * (big ? 1.4 : 0.9) + index;
    glyph.current.rotation.x = time * 0.6;
    glow.current.material.opacity = 0.08 + wave * (0.2 + level * 0.5);
  });

  return (
    <group ref={group} position={p}>
      <Glow ref={glow} color={accent} size={s * 2.6} />
      <RoundedBox args={[s, s, 0.12]} radius={0.055} position={[0, 0, -0.18]}>
        <meshStandardMaterial {...DARK} />
        <Edges color={accent} threshold={40} />
      </RoundedBox>
      <group ref={glyph} position={[0, 0, 0.08]} scale={big ? 1.35 : 1}>
        <Glyph shape={shape} accent={accent} />
      </group>
    </group>
  );
}

export default function FieldPilot({ accent }) {
  const board = useCanvasTexture(1024, 640, (g, w, h) => {
    const rnd = seeded(97);
    g.strokeStyle = 'rgba(100,180,255,0.14)';
    g.lineWidth = 1;
    for (let x = 0; x <= w; x += 48) g.strokeRect(x, 0, 0.5, h);
    for (let y = 0; y <= h; y += 48) g.strokeRect(0, y, w, 0.5);
    g.strokeStyle = accent;
    g.globalAlpha = 0.6;
    g.lineWidth = 3;
    g.strokeRect(12, 12, w - 24, h - 24);
    g.beginPath();
    g.moveTo(12, 70);
    g.lineTo(w - 12, 70);
    g.stroke();
    g.fillStyle = accent;
    for (let i = 0; i < 3; i++) g.fillRect(36 + i * 30, 34, 14, 14);
    for (let i = 0; i < 36; i++) {
      const bh = 12 + rnd() * 80;
      g.globalAlpha = 0.3;
      g.fillRect(48 + i * 17, h - 36 - bh, 8, bh);
    }
    for (let i = 0; i < 5; i++) g.fillRect(720, 480 + i * 24, 80 + rnd() * 170, 6);
  }, [accent]);

  return (
    <group scale={0.98}>
      <mesh position={[0, 0.1, -1.15]}>
        <planeGeometry args={[5.6, 3.5]} />
        <meshBasicMaterial map={board} transparent opacity={0.65} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {EDGES.map(([a, b], i) => (
        <Link key={i} from={NODES[a].p} to={NODES[b].p} bend={[0, (NODES[b].p[1] - NODES[a].p[1]) * -0.25, 0.35]} color={accent} offset={NODES[a].p[0] * 0.2} pulses={2} opacity={0.55} />
      ))}
      {NODES.map((n, i) => (
        <Node key={i} {...n} accent={accent} index={i} />
      ))}
    </group>
  );
}
