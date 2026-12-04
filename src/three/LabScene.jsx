import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Edges } from '@react-three/drei';
import SceneCanvas from './SceneCanvas';
import RobotArm from './RobotArm';
import { DarkRoom, Glow, Particles, Studio, ease, pointer } from './common';
import { useIsMobile } from '../hooks/useMedia';

function CameraRig() {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  useFrame((_, dt) => {
    const pull = aspect < 1.25 ? Math.min(1.75, 1.25 / aspect) : 1;
    const k = ease(2, dt);
    camera.position.x += ((2.1 + pointer.x * 0.3) * pull - camera.position.x) * k;
    camera.position.y += (3.05 + pointer.y * 0.2 + (pull - 1) * 1.2 - camera.position.y) * k;
    camera.position.z += (6.9 * pull - camera.position.z) * k;
    camera.lookAt(0, 1.35, 0);
  });
  return null;
}

function Room() {
  const sweep = useRef();
  useFrame((state) => {
    const p = (state.clock.elapsedTime * 0.14) % 1;
    sweep.current.scale.setScalar(0.5 + p * 3.8);
    sweep.current.material.opacity = (1 - p) * 0.5;
  });
  const bolts = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.011, 0]}>
        <circleGeometry args={[9, 72]} />
        <meshStandardMaterial color="#14120f" metalness={0.7} roughness={0.55} />
      </mesh>
      <gridHelper args={[16, 32, '#57301d', '#2b2620']} position={[0, 0, 0]} />
      {[1.05, 2.9, 3.0].map((r, i) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[r, r + (i === 1 ? 0.035 : 0.012), 96]} />
          <meshBasicMaterial color={i === 1 ? '#ff5a1f' : '#645a4b'} />
        </mesh>
      ))}
      <mesh ref={sweep} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[0.98, 1, 96]} />
        <meshBasicMaterial color="#ffb000" transparent depthWrite={false} />
      </mesh>
      {bolts.map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.9, 0.025, Math.sin(a) * 0.9]}>
          <cylinderGeometry args={[0.035, 0.035, 0.05, 10]} />
          <meshStandardMaterial color="#a6a199" metalness={0.95} roughness={0.3} />
        </mesh>
      ))}

      {/* Gantry arches and wall light bars */}
      {[-3.4, -5.6].map((z, n) => (
        <group key={z} position={[0, 0, z]}>
          {[-4.4, 4.4].map((x) => (
            <mesh key={x} position={[x, 2.4, 0]}>
              <boxGeometry args={[0.22, 4.8, 0.22]} />
              <meshStandardMaterial color="#27221c" metalness={0.85} roughness={0.4} />
              <Edges color="#4b4337" />
            </mesh>
          ))}
          <mesh position={[0, 4.8, 0]}>
            <boxGeometry args={[9.02, 0.22, 0.22]} />
            <meshStandardMaterial color="#27221c" metalness={0.85} roughness={0.4} />
            <Edges color="#4b4337" />
          </mesh>
          <mesh position={[0, 4.66, 0.02]}>
            <boxGeometry args={[5.4 - n * 1.6, 0.035, 0.05]} />
            <meshBasicMaterial color={n ? '#8f4a27' : '#eadabe'} />
          </mesh>
          {[-4.27, 4.27].map((x) => (
            <mesh key={x} position={[x, 1.6, 0]}>
              <boxGeometry args={[0.025, 2.2, 0.025]} />
              <meshBasicMaterial color="#ff5a1f" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Instrument pillars with sample parts */}
      {[
        [-2.7, 0.75, -1.1],
        [2.75, 0.55, -1.4],
      ].map(([x, h, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, h / 2, 0]}>
            <cylinderGeometry args={[0.32, 0.4, h, 6]} />
            <meshStandardMaterial color="#2a251f" metalness={0.85} roughness={0.35} />
            <Edges color="#5a5042" />
          </mesh>
          <Sample y={h + 0.35} i={i} />
        </group>
      ))}
    </group>
  );
}

function Sample({ y, i }) {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    ref.current.rotation.set(t * 0.4, t * 0.6 + i, 0);
    ref.current.position.y = y + Math.sin(t * 1.4 + i * 3) * 0.06;
  });
  return (
    <group ref={ref} position={[0, y, 0]}>
      <mesh>
        {i ? <torusKnotGeometry args={[0.13, 0.042, 64, 10]} /> : <octahedronGeometry args={[0.22]} />}
        <meshStandardMaterial color="#c2bdb6" metalness={0.98} roughness={0.18} flatShading={!i} />
      </mesh>
      <Glow size={0.9} opacity={0.35} />
    </group>
  );
}

export default function LabScene(props) {
  const mobile = useIsMobile();
  return (
    <SceneCanvas className="h-full w-full" camera={{ position: [2.1, 3.05, 6.9], fov: 40 }} label="Interactive simulation of a jointed robotic arm in a dark laboratory. Use the mode buttons and joint sliders to control it.">
      <DarkRoom.Provider value>
      <fog attach="fog" args={['#14120f', 9, 18]} />
      <Studio />
      <spotLight position={[0, 6.5, 2.5]} angle={0.55} penumbra={0.85} intensity={90} color="#f6f0e5" />
      <pointLight position={[-3, 1.6, 1.5]} intensity={9} color="#ff5a1f" distance={8} />
      <pointLight position={[3, 2.5, -2]} intensity={8} color="#ffb000" distance={8} />
      <CameraRig />
      <Room />
      <RobotArm {...props} />
      {!mobile && <ContactShadows position={[0, 0.012, 0]} opacity={0.75} scale={8} blur={2.2} far={4} resolution={512} color="#000000" />}
      <group position={[0, 2, -1]}>
        <Particles color="#ffb000" count={mobile ? 80 : 240} radius={[1.5, 5]} size={0.03} speed={0.02} opacity={0.5} />
      </group>
      </DarkRoom.Provider>
    </SceneCanvas>
  );
}
