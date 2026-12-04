import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { Link, METAL, useCanvasTexture, useEnergy } from './shared';
import { Glow, seeded } from '../common';

function useGraph(count = 72) {
  return useMemo(() => {
    const rnd = seeded(2024);
    const nodes = Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      const reach = 1.25 + rnd() * 0.65;
      return new THREE.Vector3(Math.cos(a) * r * reach, y * reach * 0.95, Math.sin(a) * r * reach);
    });
    const segments = [];
    nodes.forEach((n, i) => {
      nodes
        .map((m, j) => [n.distanceTo(m), j])
        .filter(([, j]) => j > i)
        .sort((a, b) => a[0] - b[0])
        .slice(0, 2)
        .forEach(([d, j]) => d < 1.25 && segments.push(...n.toArray(), ...nodes[j].toArray()));
    });
    return { nodes, segments: new Float32Array(segments) };
  }, [count]);
}

const FRAGMENTS = [
  { text: ['repo.index()', '  → chunks', '  → embeddings'], pos: [-2.35, 1.15, 0.4] },
  { text: ['retrieve(query)', '  .context()'], pos: [2.25, 1.35, 0.2] },
  { text: ['explain(symbol) {', '  // why it exists', '}'], pos: [2.3, -0.8, 0.8] },
  { text: ['search(docs,', '  "auth flow")'], pos: [-2.2, -0.95, 0.9] },
];

function Fragment({ text, pos, accent, index }) {
  const ref = useRef();
  const energy = useEnergy();
  const map = useCanvasTexture(384, 176, (g, w, h) => {
    g.fillStyle = 'rgba(24,26,12,0.8)';
    g.fillRect(0, 0, w, h);
    g.fillStyle = accent;
    g.fillRect(0, 0, 5, h);
    g.font = '500 29px "JetBrains Mono Variable", monospace';
    text.forEach((line, i) => {
      g.fillStyle = i === 0 ? '#fbf8f2' : '#eeb99f';
      g.fillText(line, 26, 52 + i * 46);
    });
  }, [accent]);

  useFrame(() => {
    const { time, level } = energy.current;
    const s = 1 + level * 0.1;
    ref.current.position.set(pos[0] * s, pos[1] + Math.sin(time * 1.1 + index * 2) * 0.12, pos[2] + level * 0.25);
  });

  return (
    <group ref={ref} position={pos}>
      <Billboard>
        <mesh>
          <planeGeometry args={[1.28, 0.587]} />
          <meshBasicMaterial map={map} transparent depthWrite={false} />
        </mesh>
      </Billboard>
    </group>
  );
}

export default function GitContext({ accent }) {
  const { nodes, segments } = useGraph();
  const mesh = useRef();
  const lines = useRef();
  const graph = useRef();
  const core = useRef();
  const energy = useEnergy();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    nodes.forEach((n, i) => {
      dummy.position.copy(n);
      dummy.scale.setScalar(i % 9 === 0 ? 1.9 : 1);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [nodes, dummy]);

  useFrame(() => {
    const { time, level } = energy.current;
    graph.current.rotation.y = time * 0.22;
    graph.current.scale.setScalar(0.96 + level * 0.1);
    core.current.rotation.set(time * 0.7, time * 0.9, 0);
    lines.current.material.opacity = 0.17 + level * 0.28;
  });

  return (
    <group>
      <group ref={graph}>
        <instancedMesh ref={mesh} args={[null, null, nodes.length]}>
          <sphereGeometry args={[0.036, 12, 12]} />
          <meshBasicMaterial color="#2f4600" />
        </instancedMesh>
        <lineSegments ref={lines}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[segments, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color={accent} transparent opacity={0.2} />
        </lineSegments>
        {/* Retrieval paths: selected nodes feeding context back to the centre */}
        {[0, 9, 18, 27, 36, 45, 54, 63].map((n, i) => (
          <group key={n}>
            <Link from={nodes[n].toArray()} to={[0, 0, 0]} bend={[0.2, 0.35, 0.2]} color={accent} offset={i * 0.137} />
            <Glow position={nodes[n]} color={accent} size={0.4} opacity={0.7} />
          </group>
        ))}
      </group>
      <group ref={core}>
        <mesh>
          <dodecahedronGeometry args={[0.34]} />
          <meshStandardMaterial {...METAL} emissive={accent} emissiveIntensity={0.55} flatShading />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.58, 1]} />
          <meshBasicMaterial color={accent} wireframe transparent opacity={0.35} />
        </mesh>
      </group>
      <Glow color={accent} size={2.2} opacity={0.55} />
      {FRAGMENTS.map((f, i) => (
        <Fragment key={i} {...f} accent={accent} index={i} />
      ))}
    </group>
  );
}
