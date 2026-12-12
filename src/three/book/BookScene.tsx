import { ContactShadows, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { assetUrl } from '../../components/Picture';
import { site } from '../../content/site';
import type { Tier } from '../../lib/gpu';
import { coverTexture, endpaperTexture, missionPageTexture, pageTexture, titlePageTexture, woodTexture } from '../shared/textures';

/**
 * Procedural hardcover (system-designs.md §5.2). Spine along Z at x = 0; the closed book lies on +X.
 * Leaves (cover + 7 pages) hinge around the spine; each page bends in the vertex shader while turning.
 */
const W = 1.3; // page width (x)
const D = 1.8; // page height (z)
const BLOCK = 0.07; // half of the text block
const BASE = 0.03 + BLOCK; // top of the right-hand block
const PAGES = 7;

const smooth = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Adds a `uCurl` uniform that droops the free edge of a page as it turns. */
function bendable(mat: THREE.MeshStandardMaterial) {
  const uniforms = { uCurl: { value: 0 } };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCurl = uniforms.uCurl;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uCurl;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float u = clamp(position.x / ${W.toFixed(2)}, 0.0, 1.0);
         transformed.y -= uCurl * u * u * 0.55;
         transformed.x -= uCurl * u * u * 0.12;`,
      );
  };
  return uniforms;
}

function pageGeo() {
  const g = new THREE.PlaneGeometry(W, D, 40, 1);
  g.rotateX(-Math.PI / 2);
  g.translate(W / 2, 0, 0);
  return g;
}

type Progress = MutableRefObject<number>;

function Leaf({ i, progress, front, back, thickness = 0.0016 }: { i: number; progress: Progress; front: THREE.Texture; back: THREE.Texture; thickness?: number }) {
  const g = useRef<THREE.Group>(null);
  const geo = useMemo(pageGeo, []);
  const [fm, bm, fu, bu] = useMemo(() => {
    const f = new THREE.MeshStandardMaterial({ map: front, roughness: 0.92, side: THREE.FrontSide });
    // the back plane is mirrored in x by the leaf flip: mirror its texture to compensate
    const bt = back.clone();
    bt.repeat.set(-1, 1);
    bt.offset.set(1, 0);
    bt.needsUpdate = true;
    const b = new THREE.MeshStandardMaterial({ map: bt, roughness: 0.92, side: THREE.FrontSide });
    return [f, b, bendable(f), bendable(b)];
  }, [front, back]);
  const start = 0.3 + i * 0.065;
  const startH = BASE + (PAGES - i) * thickness;
  const endH = BASE + (i + 1) * thickness;
  useFrame(() => {
    const t = smooth(start, start + 0.2, progress.current);
    if (!g.current) return;
    g.current.rotation.z = t * Math.PI;
    g.current.position.y = THREE.MathUtils.lerp(startH, endH, t) + Math.sin(t * Math.PI) * 0.04;
    const curl = Math.sin(t * Math.PI) * 0.9;
    fu.uCurl.value = curl;
    bu.uCurl.value = curl;
  });
  return (
    <group ref={g}>
      <mesh geometry={geo} material={fm} castShadow receiveShadow />
      {/* back face: same plane flipped, mirrored in x so the texture reads correctly */}
      <mesh geometry={geo} material={bm} rotation={[0, 0, Math.PI]} scale={[-1, 1, 1]} position={[0, -0.0004, 0]} castShadow receiveShadow />
    </group>
  );
}

function Book({ progress }: { progress: Progress }) {
  const tex = useMemo(() => {
    const blank = Array.from({ length: PAGES }, (_, i) => pageTexture({ seed: 100 + i, side: i % 2 ? 'left' : 'right' }));
    return {
      cover: coverTexture(),
      endpaper: endpaperTexture(),
      blank,
      title: titlePageTexture({
        eyebrow: 'The official magazine club under CACS, IIIT Kota',
        title: "Quills ‘n’ Stills",
        sub: 'A kaleidoscope of thoughts, a canvas for the imagination, and a voice for the silent stories echoing through our campus.',
        foot: 'First edition · September 2020',
      }),
      mission: missionPageTexture(
        { title: site.about.missionTitle, quote: '“…to punch above our weight.”', caption: 'The QnS team at work.' },
        assetUrl('media/team-in-action', 800),
      ),
    };
  }, []);
  const coverLeaf = useRef<THREE.Group>(null);
  const coverMats = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: '#2f1512', roughness: 0.7 });
    const out = new THREE.MeshStandardMaterial({ map: tex.cover, roughness: 0.55, metalness: 0.05 });
    const inside = new THREE.MeshStandardMaterial({ map: tex.endpaper, roughness: 0.85 });
    // box face order: +x, -x, +y, -y, +z, -z
    return [edge, edge, out, inside, edge, edge];
  }, [tex]);
  const blockMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e3dac6', roughness: 0.95 }), []);
  const rightTop = useMemo(() => new THREE.MeshStandardMaterial({ map: tex.mission, roughness: 0.9 }), [tex]);

  useFrame(() => {
    const t = smooth(0.06, 0.3, progress.current);
    if (coverLeaf.current) {
      coverLeaf.current.rotation.z = t * Math.PI;
      coverLeaf.current.position.y = BASE + Math.sin(t * Math.PI) * 0.03;
    }
  });

  // last leaf's back = the title page; the others carry manuscript pages
  return (
    <group>
      {/* back board + right-hand text block */}
      <mesh position={[W / 2 + 0.02, 0.015, 0]} material={coverMats[0]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.06, 0.03, D + 0.08]} />
      </mesh>
      <mesh position={[W / 2, 0.03 + BLOCK / 2, 0]} material={blockMat} castShadow receiveShadow>
        <boxGeometry args={[W - 0.01, BLOCK, D - 0.01]} />
      </mesh>
      <mesh position={[W / 2, BASE + 0.0004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={rightTop} receiveShadow>
        <planeGeometry args={[W, D]} />
      </mesh>
      {/* rounded spine */}
      <mesh position={[0, BASE / 2 + 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={coverMats[0]} castShadow>
        <cylinderGeometry args={[BASE / 2 + 0.03, BASE / 2 + 0.03, D + 0.08, 24, 1, true, Math.PI, Math.PI]} />
      </mesh>

      {/* cover leaf = left text block + front board, hinged at the spine */}
      <group ref={coverLeaf} position={[0, BASE, 0]}>
        <mesh position={[W / 2, BLOCK / 2, 0]} material={blockMat} castShadow receiveShadow>
          <boxGeometry args={[W - 0.01, BLOCK, D - 0.01]} />
        </mesh>
        <mesh position={[W / 2 + 0.02, BLOCK + 0.015, 0]} material={coverMats} castShadow receiveShadow>
          <boxGeometry args={[W + 0.06, 0.03, D + 0.08]} />
        </mesh>
      </group>

      {tex.blank.map((t, i) => (
        <Leaf key={i} i={i} progress={progress} front={t} back={i === PAGES - 1 ? tex.title : tex.blank[(i + 3) % PAGES]} />
      ))}
    </group>
  );
}

function CameraRig({ progress }: { progress: Progress }) {
  const { camera, size, scene } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const off = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const p = progress.current;
    const open = smooth(0.06, 0.45, p);
    const settle = smooth(0.7, 1, p);
    const aspect = size.width / size.height;
    const fov = aspect < 0.9 ? 42 : 32;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    // framing was tuned at 16:10 / fov 32; scale distance so the spread always fits the width
    const fit = Math.max(1, (1.6 / aspect) * (Math.tan(THREE.MathUtils.degToRad(16)) / Math.tan(THREE.MathUtils.degToRad(fov / 2))));
    // closed book (centre x ≈ W/2) → open spread (centre x = 0)
    const cx = THREE.MathUtils.lerp(W / 2, 0, open);
    off.set((1 - open) * 0.6, THREE.MathUtils.lerp(3.2, 3.0, open) - settle * 0.15, THREE.MathUtils.lerp(2.9, 2.3, open) - settle * 0.05);
    const k = THREE.MathUtils.lerp(1, fit, open);
    off.multiplyScalar(k);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = 4.5 * k;
      scene.fog.far = 10 * k;
    }
    camera.position.set(cx + off.x, off.y, off.z);
    look.set(cx, 0, 0.05 - settle * 0.05);
    camera.lookAt(look);
  });
  return null;
}

function FirstFrame({ onReady }: { onReady?: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 3) onReady?.();
  });
  return null;
}

export default function BookScene({ progress, tier, active, preserve, onReady }: { progress: Progress; tier: Tier; active: boolean; preserve?: boolean; onReady?: () => void }) {
  const [quality, setQuality] = useState(tier);
  const post = quality >= 2;
  const wood = useMemo(() => {
    const t = woodTexture();
    t.repeat.set(3, 3);
    return t;
  }, []);
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    document.fonts.ready.then(() => setFontsReady(true));
  }, []);

  return (
    <Canvas
      aria-hidden="true"
      frameloop={active ? 'always' : 'never'}
      dpr={quality >= 3 ? [1, 2] : quality === 2 ? [1, 1.75] : [1, 1.25]}
      shadows={quality >= 2 ? 'soft' : false}
      camera={{ fov: 32, position: [1.2, 3.2, 2.9], near: 0.05, far: 30 }}
      gl={{ antialias: !post, powerPreference: 'high-performance', preserveDrawingBuffer: preserve }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      <PerformanceMonitor onDecline={() => setQuality((q) => Math.max(1, q - 1) as Tier)} onIncline={() => setQuality((q) => Math.min(tier, q + 1) as Tier)} flipflops={3} />
      <color attach="background" args={['#05060a']} />
      <fog attach="fog" args={['#05060a', 4.5, 10]} />
      <ambientLight intensity={0.08} />
      <spotLight position={[-2.2, 4.2, 1.6]} angle={0.55} penumbra={0.9} intensity={70} decay={2} color="#ffd9b8" castShadow={quality >= 2} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <pointLight position={[2.5, 1.2, -1.5]} intensity={2.2} color="#9fb4ff" />
      <Environment resolution={64} environmentIntensity={0.25}>
        <Lightformer form="rect" intensity={2} color="#ffd9b8" position={[-3, 4, 2]} scale={[4, 1, 1]} target={[0, 0, 0]} />
      </Environment>

      {/* desk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={wood} roughness={0.55} metalness={0.05} />
      </mesh>
      <ContactShadows position={[0, 0.001, 0]} opacity={0.6} scale={6} blur={2.4} far={1} resolution={512} color="#000000" />

      {fontsReady && <Book progress={progress} />}
      <CameraRig progress={progress} />
      <FirstFrame onReady={onReady} />
      {post && (
        <EffectComposer multisampling={quality >= 3 ? 4 : 0}>
          <Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.35} />
          <Vignette offset={0.2} darkness={0.85} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
