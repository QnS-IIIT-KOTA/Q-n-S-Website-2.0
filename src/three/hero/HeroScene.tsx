import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from '../../design/gsap';
import { dur, gsapEase } from '../../design/motion';
import type { Tier } from '../../lib/gpu';
import { complete, introDone } from '../../lib/loading';
import { FOCUS, Sculpture } from './Sculpture';

export type PillarId = 'quills' | 'stills' | 'design' | 'voice';

/** Camera poses per pillar (system-designs.md §5.1). `voice` = the wide establishing shot. */
const POSES: Record<PillarId | 'overview', { pos: [number, number, number]; look: THREE.Vector3 }> = {
  overview: { pos: [0.7, 2.5, 7.4], look: FOCUS.overview },
  voice: { pos: [-0.3, 3.4, 8.8], look: FOCUS.overview },
  quills: { pos: [-0.15, 1.95, 3.7], look: FOCUS.quills },
  stills: { pos: [3.0, 1.25, 3.4], look: FOCUS.stills },
  design: { pos: [-0.8, 2.15, 3.9], look: FOCUS.design },
};

/* ---------- shared pointer (window-level so the DOM above stays interactive) ---------- */
const pointer = { x: 0, y: 0, last: -1e9, coarse: false };
function usePointer() {
  useEffect(() => {
    pointer.coarse = window.matchMedia('(pointer: coarse)').matches;
    const on = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.last = performance.now();
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, []);
}

/* ---------- camera rig: pillar tweens + pointer parallax + responsive framing ---------- */
function CameraRig({ pillar }: { pillar: PillarId | null }) {
  const { camera, size } = useThree();
  const pose = useMemo(() => {
    const p = POSES.overview;
    return { px: p.pos[0], py: p.pos[1] + 0.6, pz: p.pos[2] + 2.2, lx: p.look.x, ly: p.look.y, lz: p.look.z };
  }, []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const par = useRef({ x: 0, y: 0 });
  const distK = useRef(1);

  // intro dolly once the preloader lifts
  useEffect(() => {
    let tween: gsap.core.Tween | undefined;
    introDone.then(() => {
      const p = POSES.overview;
      tween = gsap.to(pose, { px: p.pos[0], py: p.pos[1], pz: p.pos[2], duration: dur[5] * 1.6, ease: gsapEase.cine });
    });
    return () => {
      tween?.kill();
    };
  }, [pose]);

  // pillar change → camera + look target tween
  useEffect(() => {
    if (!pillar) return;
    const p = POSES[pillar];
    const tween = gsap.to(pose, { px: p.pos[0], py: p.pos[1], pz: p.pos[2], lx: p.look.x, ly: p.look.y, lz: p.look.z, duration: dur[4] * 1.3, ease: gsapEase.inOut, overwrite: true });
    return () => {
      tween.kill();
    };
  }, [pillar, pose]);

  // framing: desktop → composition sits right of the headline; mobile → above the copy, pulled back
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    cam.fov = aspect < 1.2 ? 36 : 30;
    distK.current = aspect < 0.75 ? 1.5 : aspect < 1.2 ? 1.2 : 1;
    const ox = aspect >= 1.2 ? -size.width * 0.2 : 0;
    cam.setViewOffset(size.width, size.height, ox, 0, size.width, size.height);
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((_, dt) => {
    const idle = pointer.coarse || performance.now() - pointer.last > 4000;
    const tx = idle ? 0 : pointer.x;
    const ty = idle ? 0 : pointer.y;
    par.current.x = THREE.MathUtils.damp(par.current.x, tx, 3, dt);
    par.current.y = THREE.MathUtils.damp(par.current.y, ty, 3, dt);
    look.set(pose.lx, pose.ly, pose.lz);
    const k = distK.current;
    camera.position.set(look.x + (pose.px - look.x) * k + par.current.x * 0.22, look.y + (pose.py - look.y) * k - par.current.y * 0.12, look.z + (pose.pz - look.z) * k);
    camera.lookAt(look);
  });
  return null;
}

/* ---------- warm key spotlight that follows the cursor (or drifts on touch) ---------- */
function CursorLight({ pillar, shadows }: { pillar: PillarId | null; shadows: boolean }) {
  const light = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const home = useRef(FOCUS.overview.clone());
  const cur = useRef(new THREE.Vector3(-1.5, 4.6, 3.2));
  const aim = useRef(FOCUS.overview.clone());

  useEffect(() => {
    const f = pillar && pillar !== 'voice' ? FOCUS[pillar] : FOCUS.overview;
    home.current.copy(f);
  }, [pillar]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const idle = pointer.coarse || performance.now() - pointer.last > 4000;
    // Lissajous drift when idle / on touch
    const nx = idle ? Math.sin(t * 0.31) * 0.85 : pointer.x;
    const ny = idle ? Math.sin(t * 0.23 + 1) * 0.6 : pointer.y;
    const wantAim = home.current.clone().add(new THREE.Vector3(nx * 1.5, -ny * 0.55, -ny * 0.4));
    const wantPos = new THREE.Vector3(home.current.x - 1.4 + nx * 2.4, 4.4 - ny * 0.6, home.current.z + 3.0);
    const l = 1 - Math.exp(-3.2 * dt);
    aim.current.lerp(wantAim, l);
    cur.current.lerp(wantPos, l);
    if (light.current) {
      light.current.position.copy(cur.current);
      target.position.copy(aim.current);
      target.updateMatrixWorld();
    }
  });

  return (
    <>
      <primitive object={target} />
      <spotLight
        ref={light}
        target={target}
        color="#ffd9b8"
        intensity={95}
        angle={0.42}
        penumbra={0.85}
        decay={2}
        distance={0}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-camera-near={1}
        shadow-camera-far={14}
      />
    </>
  );
}

/* ---------- dust motes drifting through the beam ---------- */
function Dust({ count = 260 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 6;
      p[i * 3 + 1] = Math.random() * 3.2;
      p[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, [count]);
  useFrame((_, dt) => {
    const pts = ref.current;
    if (!pts) return;
    pts.rotation.y += dt * 0.012;
    pts.position.y = Math.sin(performance.now() * 0.00012) * 0.08;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.012} color="#ffe6cc" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

/** Signals the preloader once real frames are on screen. */
function FirstFrame() {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 3) complete('hero');
  });
  return null;
}

type Props = { tier: Tier; pillar: PillarId | null; active: boolean; preserve?: boolean };

export default function HeroScene({ tier, pillar, active, preserve }: Props) {
  const [quality, setQuality] = useState(tier);
  usePointer();
  const shadows = quality >= 2;
  const post = quality >= 2;
  const dpr: [number, number] = quality >= 3 ? [1, 2] : quality === 2 ? [1, 1.75] : [1, 1.25];

  return (
    <Canvas
      aria-hidden="true"
      className="!pointer-events-none"
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      shadows={shadows ? 'soft' : false}
      camera={{ fov: 30, near: 0.1, far: 40, position: [0.5, 2.8, 7.8] }}
      gl={{ antialias: !post, powerPreference: 'high-performance', preserveDrawingBuffer: preserve }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <PerformanceMonitor
        onDecline={() => setQuality((q) => Math.max(1, q - 1) as Tier)}
        onIncline={() => setQuality((q) => Math.min(tier, q + 1) as Tier)}
        flipflops={3}
      />
      <color attach="background" args={['#05060a']} />
      <fog attach="fog" args={['#05060a', 7, 15]} />
      <ambientLight intensity={0.035} />
      <directionalLight position={[3, 3.5, -4.5]} intensity={0.55} color="#9fb4ff" />
      <CursorLight pillar={pillar} shadows={shadows} />
      <Environment resolution={64} environmentIntensity={0.2}>
        <Lightformer form="rect" intensity={2.2} color="#ffd9b8" position={[-3, 4, 3]} scale={[4, 1.2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#9fb4ff" position={[4, 2, -3]} scale={[2, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 3, 5]} scale={1.2} target={[0, 0, 0]} />
      </Environment>

      <Sculpture />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0b0c11" roughness={0.82} metalness={0.05} />
      </mesh>
      {quality >= 2 && <Dust />}

      <CameraRig pillar={pillar} />
      <FirstFrame />
      {post && (
        <EffectComposer multisampling={quality >= 3 ? 4 : 0}>
          <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.6} />
          <Vignette offset={0.22} darkness={0.78} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
