import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import SceneCanvas from './SceneCanvas';
import { Glow, Particles, Studio, ease, pointer } from './common';
import { exploringGroup, skillGroups } from '../data/content';
import { useIsMobile } from '../hooks/useMedia';

const GROUPS = [...skillGroups, exploringGroup];

const WIDE = {
  programming: [-5.1, 1.6, 0],
  frontend: [-1.55, 2.45, -0.6],
  backend: [1.75, 2.15, 0],
  databases: [5.2, 1.65, -0.4],
  ai: [3.5, -1.75, 0.4],
  tools: [-0.25, -2.2, -0.2],
  exploring: [-4.5, -1.85, 0.2],
};

const TALL = {
  programming: [-1.55, 3.3, 0],
  frontend: [1.55, 3.5, 0],
  backend: [-1.6, 0.9, 0],
  databases: [1.6, 1.15, 0],
  ai: [1.55, -1.45, 0],
  tools: [-1.55, -1.65, 0],
  exploring: [0, -3.5, 0],
};

const world = new THREE.Vector3();

/** Pins a plain DOM label (rendered outside the canvas) to this point in 3D. */
function Anchor({ id, labels, ...props }) {
  const ref = useRef();
  useFrame(({ camera, size }) => {
    const el = labels.current.get(id);
    if (!el) return;
    ref.current.getWorldPosition(world).project(camera);
    el.style.transform = `translate3d(${((world.x + 1) / 2) * size.width}px, ${((1 - world.y) / 2) * size.height}px, 0)`;
    el.style.visibility = 'visible';
  });
  return <group ref={ref} {...props} />;
}

function layoutItems(group, index, mobile) {
  const radius = mobile ? 0.85 : group.items.length > 4 ? 1.3 : 1.05;
  return group.items.map((name, i) => {
    const a = (i / group.items.length) * Math.PI * 2 + index * 0.7 + 0.35;
    return { name, p: [Math.cos(a) * radius * 1.22, Math.sin(a) * radius * 0.8, Math.sin(a * 2 + index) * 0.4] };
  });
}

function Labels({ labels, focus, mobile }) {
  const register = (id) => (el) => {
    if (el) labels.current.set(id, el);
    else labels.current.delete(id);
  };
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {GROUPS.map((g) => {
        const exploring = g.id === 'exploring';
        const focused = focus === g.id;
        const dimmed = focus && !focused;
        return (
          <div key={g.id}>
            <div ref={register(g.id)} className="invisible absolute top-0 left-0">
              <div
                className={`absolute top-0 left-0 -translate-x-1/2 translate-y-3 rounded-md border bg-paper/85 px-2.5 py-1 font-mono text-[0.56rem] tracking-[0.18em] whitespace-nowrap uppercase transition-opacity duration-500 md:text-[0.62rem] ${exploring ? 'border-dashed border-explore/60 text-explore' : 'border-accent/40 text-ink'}`}
                style={{ opacity: dimmed ? (mobile ? 0 : 0.2) : 1 }}
              >
                {g.label}
              </div>
            </div>
            {g.items.map((name) => (
              <div key={name} ref={register(`${g.id}:${name}`)} className="invisible absolute top-0 left-0">
                <div
                  className={`absolute top-0 left-0 -translate-x-1/2 -translate-y-[calc(100%+0.4rem)] rounded-md px-1.5 py-0.5 text-[0.68rem] whitespace-nowrap transition-opacity duration-500 ${exploring ? 'text-explore' : 'text-ink'} ${focused ? 'border border-ink/15 bg-paper/85 md:text-sm' : 'bg-paper/50'}`}
                  style={{ opacity: (mobile ? focused : !dimmed) ? 1 : 0 }}
                >
                  {name}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Cluster({ group, position, focus, mobile, index, labels }) {
  const ref = useRef();
  const orbit = useRef();
  const exploring = group.id === 'exploring';
  const focused = focus === group.id;
  const dimmed = focus && !focused;
  const items = useMemo(() => layoutItems(group, index, mobile), [group, index, mobile]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    ref.current.position.set(position[0], position[1] + Math.sin(t * 0.6 + index * 1.4) * 0.1, position[2]);
    orbit.current.rotation.z = Math.sin(t * 0.25 + index) * 0.12;
    const s = ref.current.scale.x + ((focused ? 1.08 : dimmed ? 0.8 : 1) - ref.current.scale.x) * ease(5, dt);
    ref.current.scale.setScalar(s);
  });

  const alpha = dimmed ? 0.15 : 1;

  return (
    <group ref={ref} position={position}>
      <Glow color={group.color} size={focused ? 2.6 : 1.5} opacity={0.45 * alpha} />
      <mesh>
        <icosahedronGeometry args={[0.2, 0]} />
        {exploring ? (
          <meshBasicMaterial color={group.color} wireframe transparent opacity={alpha} />
        ) : (
          <meshStandardMaterial color={group.color} metalness={0.9} roughness={0.25} emissive={group.color} emissiveIntensity={0.3} flatShading transparent opacity={alpha} />
        )}
      </mesh>
      <mesh rotation={[1.2, 0.3, 0]}>
        <torusGeometry args={[0.34, 0.008, 8, 48]} />
        <meshBasicMaterial color={group.color} transparent opacity={0.7 * alpha} />
      </mesh>
      <Anchor id={group.id} labels={labels} position={[0, -0.05, 0.3]} />

      <group ref={orbit}>
        {items.map(({ name, p }) => (
          <group key={name}>
            <Line points={[[0, 0, 0], p]} color={group.color} lineWidth={1} transparent opacity={(focused ? 0.65 : 0.28) * alpha} dashed={exploring} dashSize={0.09} gapSize={0.07} />
            <group position={p}>
              <mesh>
                {exploring ? <octahedronGeometry args={[0.11]} /> : <sphereGeometry args={[0.075, 20, 20]} />}
                {exploring ? (
                  <meshBasicMaterial color={group.color} wireframe transparent opacity={alpha} />
                ) : (
                  <meshStandardMaterial color={group.color} metalness={0.85} roughness={0.2} emissive={group.color} emissiveIntensity={0.55} transparent opacity={alpha} />
                )}
              </mesh>
              <Anchor id={`${group.id}:${name}`} labels={labels} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

function Universe({ focus, mobile, labels }) {
  const view = useRef();
  const sway = useRef();
  const hub = useRef();
  const viewport = useThree((s) => s.viewport);
  const layout = mobile ? TALL : WIDE;
  const fit = mobile ? Math.min(viewport.width / 6.2, viewport.height / 10.3) : Math.min(viewport.width / 14.2, viewport.height / 7.8, 1.15);

  useFrame((_, dt) => {
    const target = focus ? layout[focus] : [0, 0, 0];
    const zoom = fit * (focus ? (mobile ? 1.75 : 1.4) : 1);
    const k = ease(3.5, dt);
    const v = view.current;
    const s = v.scale.x + (zoom - v.scale.x) * k;
    v.scale.setScalar(s);
    // Pull the focused cluster most of the way to the centre.
    const pull = mobile ? 1 : 0.8;
    v.position.x += (-target[0] * s * pull - v.position.x) * k;
    v.position.y += (-target[1] * s * pull - v.position.y) * k;
    sway.current.rotation.y += (pointer.x * 0.14 - sway.current.rotation.y) * k;
    sway.current.rotation.x += (-pointer.y * 0.08 - sway.current.rotation.x) * k;
    hub.current.rotation.x += dt * 0.25;
    hub.current.rotation.y += dt * 0.35;
  });

  return (
    <group ref={view} scale={fit}>
      <group ref={sway}>
        <group position={[0, mobile ? -0.2 : 0.15, -0.9]}>
          <group ref={hub}>
            <mesh>
              <icosahedronGeometry args={[0.55, 1]} />
              <meshBasicMaterial color="#ff5a1f" wireframe transparent opacity={focus ? 0.2 : 0.55} />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[0.27, 0]} />
              <meshStandardMaterial color="#c8c2ba" metalness={0.95} roughness={0.2} flatShading />
            </mesh>
          </group>
          <Glow size={2.6} opacity={0.4} />
        </group>
        {GROUPS.map((g) => (
          <Line key={g.id} points={[[0, mobile ? -0.2 : 0.15, -0.9], layout[g.id]]} color={g.color} lineWidth={1} transparent opacity={focus === g.id ? 0.7 : 0.16} dashed={g.id === 'exploring'} dashSize={0.14} gapSize={0.1} />
        ))}
        {GROUPS.map((g, i) => (
          <Cluster key={g.id} labels={labels} index={i} group={g} position={layout[g.id]} focus={focus} mobile={mobile} />
        ))}
      </group>
    </group>
  );
}

export default function SkillsUniverse({ focus }) {
  const mobile = useIsMobile();
  const labels = useRef(new Map());
  return (
    <div className="relative h-full w-full">
      <SceneCanvas className="h-full w-full" camera={{ position: [0, 0, 11], fov: 45 }} label="Interactive node map of technical skills. The same list follows as text below.">
        <Studio />
        <Universe focus={focus} mobile={mobile} labels={labels} />
        <Particles count={mobile ? 150 : 450} radius={[4, 10]} size={0.045} speed={0.012} opacity={0.5} />
      </SceneCanvas>
      <Labels labels={labels} focus={focus} mobile={mobile} />
    </div>
  );
}
