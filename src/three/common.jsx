import { createContext, useContext, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

/** Window-wide pointer (-1..1), so scenes react even when HTML sits on top of them. */
export const pointer = { x: 0, y: 0 };
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true },
  );
}

/** Additive light only reads on dark rooms; on the ivory studio we blend normally. */
export const DarkRoom = createContext(false);

/** Frame-rate independent smoothing factor. */
export const ease = (rate, dt) => 1 - Math.exp(-rate * Math.min(dt, 0.1));

/** Studio lighting with a procedural environment map: no downloaded HDRs. */
export function Studio({ accent = '#ff5a1f' }) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#f9f4ec" />
      <directionalLight position={[-6, -2, -4]} intensity={1.4} color={accent} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 1.4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} position={[-5, 0, 1]} scale={[1, 6, 1]} color="#e7d5b7" target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} position={[5, 1, -1]} scale={[0.6, 5, 1]} color={accent} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.2} position={[1, -2, 5]} scale={2} color="#ffb000" target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

let sprite;
export function glowTexture() {
  if (sprite) return sprite;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.2, 'rgba(255,255,255,0.65)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.14)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  sprite = new THREE.CanvasTexture(c);
  return sprite;
}

export function Glow({ color = '#ff5a1f', size = 3, opacity = 0.6, ...props }) {
  const dark = useContext(DarkRoom);
  return (
    <sprite scale={[size, size, 1]} {...props}>
      <spriteMaterial map={glowTexture()} color={color} transparent opacity={dark ? opacity : opacity * 0.55} depthWrite={false} blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </sprite>
  );
}

// Deterministic pseudo-random so layouts are stable between mounts.
export const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export function Particles({ count = 400, radius = [2.6, 5], size = 0.035, color = '#cc3f08', speed = 0.03, opacity = 0.75 }) {
  const ref = useRef();
  const dark = useContext(DarkRoom);
  const positions = useMemo(() => {
    const rnd = seeded(count * 13 + 7);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = radius[0] + rnd() * (radius[1] - radius[0]);
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(2 * rnd() - 1);
      arr.set([r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) * 0.75, r * Math.sin(phi) * Math.sin(theta)], i * 3);
    }
    return arr;
  }, [count, radius[0], radius[1]]);

  useFrame((_, dt) => {
    ref.current.rotation.y += dt * speed;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={size} map={glowTexture()} color={color} transparent opacity={opacity} depthWrite={false} blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending} sizeAttenuation />
    </points>
  );
}
