import { Component, Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { useIsMobile, useReducedMotionPref, useViewport } from '../hooks/useMedia';
import Fallback from '../components/Fallback';

let webglSupport;
function hasWebGL() {
  if (webglSupport === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      webglSupport = !!gl;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}

/**
 * Performance wrapper for every 3D scene: mounts only when near the viewport,
 * stops rendering when off screen, caps pixel density, and falls back to a
 * static graphic when WebGL is unavailable.
 */
export default function SceneCanvas({ children, className = '', camera, label, margin, ...rest }) {
  const ref = useRef(null);
  const { near, visible } = useViewport(ref, margin);
  const mobile = useIsMobile();
  const reduced = useReducedMotionPref();

  return (
    <div ref={ref} className={className} role="img" aria-label={label}>
      {!hasWebGL() ? (
        <Fallback />
      ) : near ? (
        <SceneBoundary>
          <Canvas
            resize={{ offsetSize: true }}
            camera={camera}
            dpr={[1, mobile ? 1.25 : 1.75]}
            frameloop={!visible ? 'never' : reduced ? 'demand' : 'always'}
            gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
            style={{ touchAction: 'pan-y' }}
            {...rest}
          >
            <Suspense fallback={null}>{children}</Suspense>
          </Canvas>
        </SceneBoundary>
      ) : null}
    </div>
  );
}
