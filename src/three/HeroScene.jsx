import { useThree } from '@react-three/fiber';
import SceneCanvas from './SceneCanvas';
import RoboticCore from './RoboticCore';
import { Particles, Studio } from './common';
import { useIsMobile } from '../hooks/useMedia';

function Fitted({ children }) {
  const width = useThree((s) => s.viewport.width);
  return <group scale={Math.min(0.86, width / 5.8)}>{children}</group>;
}

export default function HeroScene() {
  const mobile = useIsMobile();
  return (
    <SceneCanvas className="h-full w-full" camera={{ position: [0, 0, 8.4], fov: 38 }} label="A floating robotic core: a metal sphere with a orange energy centre inside rotating gimbal rings">
      <Studio />
      <Fitted>
        <RoboticCore />
        <Particles count={mobile ? 260 : 800} radius={[2.8, 5.4]} size={0.045} />
        <Particles count={mobile ? 60 : 180} radius={[1.5, 2.9]} size={0.03} color="#16130f" speed={-0.08} />
      </Fitted>
    </SceneCanvas>
  );
}
