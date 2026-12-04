import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { METAL, useEnergy } from './shared';
import { Glow } from '../common';

/** An abstract, anonymous head-like volume built from points (the "subject"). */
function useSubject() {
  return useMemo(() => {
    const out = [];
    const rows = 58;
    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      const y = 1.35 - v * 2.7;
      const n = y / 1.35;
      let width = Math.sqrt(Math.max(0, 1 - n * n));
      if (y < -0.2) width *= 1 - (-0.2 - y) * 0.28; // taper towards the chin
      const count = Math.max(1, Math.round(width * 74));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + r * 0.31;
        const x = Math.cos(a) * width * 0.98;
        let z = Math.sin(a) * width * 1.02;
        if (z > 0) {
          const nose = Math.exp(-(x * x) / 0.018 - Math.pow(y + 0.12, 2) / 0.07) * 0.24;
          const eyes = Math.exp(-Math.pow(Math.abs(x) - 0.36, 2) / 0.02 - Math.pow(y - 0.22, 2) / 0.012) * 0.17;
          const mouth = Math.exp(-(x * x) / 0.07 - Math.pow(y + 0.58, 2) / 0.004) * 0.07;
          z += nose - eyes + mouth;
        }
        out.push(x, y, z);
      }
    }
    return new Float32Array(out);
  }, []);
}

const vertexShader = /* glsl */ `
  uniform float uScan;
  uniform float uSize;
  uniform float uLevel;
  varying float vHit;
  varying float vFront;
  void main() {
    vHit = exp(-pow((position.y - uScan) * 6.0, 2.0));
    vec3 p = position * (1.0 + vHit * 0.07 * (0.5 + uLevel));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vFront = smoothstep(-0.4, 0.8, normalize(normalMatrix * vec3(p.x, p.y * 0.4, p.z)).z);
    gl_PointSize = uSize * (1.0 + vHit * 1.5) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uLevel;
  varying float vHit;
  varying float vFront;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    vec3 c = mix(uColor * 0.75, vec3(0.92, 1.0, 1.0), vHit);
    float a = (0.14 + vFront * 0.55 + uLevel * 0.12) + vHit * 0.8;
    gl_FragColor = vec4(c, a * smoothstep(0.5, 0.15, d));
  }
`;

const bracket = (x, y) => [
  [x - Math.sign(x) * 0.42, y, 0],
  [x, y, 0],
  [x, y - Math.sign(y) * 0.42, 0],
];

export default function TruthLens({ accent }) {
  const positions = useSubject();
  const energy = useEnergy();
  const material = useRef();
  const scanner = useRef();
  const layers = useRef([]);
  const rings = useRef();
  const head = useRef();
  const dpr = useThree((s) => s.viewport.dpr);
  const height = useThree((s) => s.size.height);
  const uniforms = useMemo(
    () => ({ uScan: { value: 0 }, uSize: { value: 20 }, uLevel: { value: 0 }, uColor: { value: new THREE.Color(accent) } }),
    [accent],
  );

  useFrame(() => {
    const { time, level } = energy.current;
    const scan = Math.sin(time * 1.35) * 1.4;
    const u = material.current.uniforms;
    u.uScan.value = scan;
    u.uLevel.value = level;
    u.uSize.value = height * dpr * 0.052;
    scanner.current.position.y = scan;
    head.current.rotation.y = Math.sin(time * 0.55) * 0.55;
    layers.current.forEach((l, i) => {
      if (l) l.position.z = (i - 1) * (0.55 + level * 0.55);
    });
    rings.current.children.forEach((r, i) => {
      r.rotation.z = time * (i % 2 ? -0.35 : 0.25) * (i + 1) * 0.6;
    });
  });

  return (
    <group position={[0, 0.05, 0]}>
      <group ref={head}>
        <points scale={1.05}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          </bufferGeometry>
          <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
      </group>

      <group ref={scanner}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.5, 1.54, 72]} />
          <meshBasicMaterial color="#e5fffc" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.5, 72]} />
          <meshBasicMaterial color={accent} transparent opacity={0.09} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        {[-1.58, 1.58].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.16, 0.09, 0.16]} />
              <meshStandardMaterial {...METAL} />
            </mesh>
            <Glow color={accent} size={0.6} />
          </group>
        ))}
      </group>

      {[-1.72, 1.72].map((x) => (
        <mesh key={x} position={[x, 0, -0.02]}>
          <cylinderGeometry args={[0.025, 0.025, 3.2, 12]} />
          <meshStandardMaterial {...METAL} />
        </mesh>
      ))}

      {/* Layered inspection frames that separate when the exhibit wakes up */}
      {[0, 1, 2].map((i) => (
        <group key={i} ref={(el) => { layers.current[i] = el; }}>
          {[[-2.05, 1.65], [2.05, 1.65], [-2.05, -1.65], [2.05, -1.65]].map(([x, y]) => (
            <Line key={`${x}${y}`} points={bracket(x - Math.sign(x) * i * 0.1, y - Math.sign(y) * i * 0.1)} color={accent} lineWidth={i === 2 ? 2 : 1} transparent opacity={0.28 + i * 0.25} />
          ))}
        </group>
      ))}

      <group ref={rings} position={[0, 0, -1.2]}>
        {[1.9, 2.15, 2.4].map((r, i) => (
          <mesh key={r}>
            <ringGeometry args={[r, r + 0.015, 96, 1, i, 4.2 - i]} />
            <meshBasicMaterial color={accent} transparent opacity={0.4 - i * 0.08} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
