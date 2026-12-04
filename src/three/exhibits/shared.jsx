import { createContext, useContext, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { Glow } from '../common';

export const EnergyContext = createContext({ current: { level: 0, time: 0 } });
export const useEnergy = () => useContext(EnergyContext);

export const METAL = { color: '#a6a199', metalness: 0.95, roughness: 0.3 };
export const DARK = { color: '#6b6358', metalness: 0.65, roughness: 0.38 };

/** A connector curve with signal pulses travelling along it. */
export function Link({ from, to, bend = [0, 0.5, 0], color, offset = 0, pulses = 1, opacity = 0.35 }) {
  const energy = useEnergy();
  const dots = useRef([]);
  const { curve, points } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(...bend));
    const c = new THREE.QuadraticBezierCurve3(a, mid, b);
    return { curve: c, points: c.getPoints(32) };
  }, [String(from), String(to), String(bend)]);

  useFrame(() => {
    const { time, level } = energy.current;
    dots.current.forEach((d, i) => {
      if (!d) return;
      curve.getPoint((time * 0.45 + offset + i / pulses) % 1, d.position);
      d.scale.setScalar(0.65 + level * 0.55);
    });
  });

  return (
    <group>
      <Line points={points} color={color} lineWidth={1} transparent opacity={opacity} />
      {Array.from({ length: pulses }, (_, i) => (
        <group key={i} ref={(el) => { dots.current[i] = el; }}>
          <mesh>
            <sphereGeometry args={[0.032, 10, 10]} />
            <meshBasicMaterial color="#16130f" />
          </mesh>
          <Glow color={color} size={0.36} opacity={0.85} />
        </group>
      ))}
    </group>
  );
}

/** Draws a crisp texture on a canvas once; used for holographic panels. */
export function useCanvasTexture(width, height, draw, deps = []) {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    draw(c.getContext('2d'), width, height);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, deps);
}
