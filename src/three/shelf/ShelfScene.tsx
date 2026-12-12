import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { assetUrl } from '../../components/Picture';
import type { ShelfItem } from '../../content/shelf';
import type { Tier } from '../../lib/gpu';
import { leatherTexture } from '../shared/textures';

/** Book (slipcase) dimensions in world units. Spine faces +Z. */
const H = 1.6;
const D = 1.15;
const GAP = 0.06;
const thickness = (i: number) => 0.16 + ((i * 37) % 5) * 0.012;

/* ---------- spine texture: vertical title, season, QnS mark ---------- */
function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Deepen the sampled cover colour so spines read as bound cloth, not flat swatches. */
function spineColor(hex: string) {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, Math.min(0.55, hsl.s * 0.9), THREE.MathUtils.clamp(hsl.l * 0.7, 0.1, 0.5));
  return '#' + c.getHexString();
}

function spineTexture(item: ShelfItem) {
  const W = 192;
  const Hh = 1600;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const g = c.getContext('2d')!;
  const bg = spineColor(item.color);
  const dark = luminance(bg) > 0.3;
  const ink = dark ? '#14110c' : '#f3ede2';
  g.fillStyle = bg;
  g.fillRect(0, 0, W, Hh);
  // cloth weave
  for (let y = 0; y < Hh; y += 3) {
    g.fillStyle = `rgba(0,0,0,${0.03 + (y % 9 === 0 ? 0.04 : 0)})`;
    g.fillRect(0, y, W, 1);
  }
  // head/tail bands
  g.fillStyle = dark ? 'rgba(0,0,0,0.25)' : 'rgba(243,237,226,0.22)';
  g.fillRect(0, 70, W, 3);
  g.fillRect(0, Hh - 74, W, 3);
  g.save();
  g.translate(W / 2, Hh / 2 - 40);
  g.rotate(Math.PI / 2);
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 84;
  g.font = `400 ${size}px "Fraunces Variable", Georgia, serif`;
  while (g.measureText(item.title).width > Hh - 420 && size > 40) {
    size -= 4;
    g.font = `400 ${size}px "Fraunces Variable", Georgia, serif`;
  }
  g.fillText(item.title, 0, 0);
  g.restore();
  g.save();
  g.translate(W / 2, Hh - 210);
  g.rotate(Math.PI / 2);
  g.fillStyle = ink;
  g.globalAlpha = 0.7;
  g.font = '600 26px "Inter Variable", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(item.meta.toUpperCase().split('').join(' '), 0, 0);
  g.restore();
  g.fillStyle = ink;
  g.globalAlpha = 0.85;
  g.font = 'italic 300 44px "Fraunces Variable", Georgia, serif';
  g.textAlign = 'center';
  g.fillText("Q'n'S", W / 2, 150);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ---------- lazy cover textures (selected ± 2 only) ---------- */
const coverCache = new Map<string, THREE.Texture>();
function useCover(asset: string, enabled: boolean) {
  const [tex, setTex] = useState<THREE.Texture | null>(() => coverCache.get(asset) ?? null);
  useEffect(() => {
    if (!enabled || tex) return;
    let alive = true;
    new THREE.TextureLoader().load(assetUrl(asset, asset.startsWith('covers/') ? 600 : 800), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      coverCache.set(asset, t);
      if (alive) setTex(t);
    });
    return () => {
      alive = false;
    };
  }, [asset, enabled, tex]);
  return tex;
}

export type ShelfState = {
  scroll: number; // continuous position in the visible list (0 … n-1)
  selected: number; // index into the visible list
};

type BookProps = {
  item: ShelfItem;
  index: number; // index in the full list
  slot: number | null; // index in the visible list, null = filtered out
  state: MutableRefObject<ShelfState>;
  onPick: (slot: number) => void;
  dragging: MutableRefObject<boolean>;
  near: boolean;
  slotX: (slot: number) => number;
};

function Book({ item, index, slot, state, onPick, dragging, near, slotX }: BookProps) {
  const group = useRef<THREE.Group>(null);
  const booklet = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const w = thickness(index);
  const spine = useMemo(() => spineTexture(item), [item]);
  const cover = useCover(item.image, near);
  const sleeve = useMemo(() => new THREE.MeshStandardMaterial({ color: spineColor(item.color), roughness: 0.75, metalness: 0.05 }), [item.color]);
  const spineMat = useMemo(() => new THREE.MeshStandardMaterial({ map: spine, roughness: 0.62 }), [spine]);
  const coverMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d8d0c0', roughness: 0.5 }), []);
  useEffect(() => {
    if (cover) {
      coverMat.map = cover;
      coverMat.color.set('#ffffff');
      coverMat.needsUpdate = true;
    }
  }, [cover, coverMat]);
  const dim = useRef(1);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const s = state.current;
    const k = 1 - Math.exp(-7 * dt);
    let tx: number, ty: number, tz: number, ry: number, rx: number, dimT: number, slide: number;
    if (slot === null) {
      // filtered out → retreats to a dim back row
      tx = (index - 8) * 0.24;
      ty = -0.05;
      tz = -1.6;
      ry = 0;
      rx = -0.12;
      dimT = 0.22;
      slide = 0;
    } else {
      const sel = slot === s.selected && !dragging.current && Math.abs(s.scroll - s.selected) < 0.35;
      tx = slotX(slot) - slotX(s.scroll as number);
      // neighbours ease apart around the pulled-out book
      const d = slot - s.selected;
      if (sel) tx = 0;
      else if (Math.abs(d) <= 3 && !dragging.current) tx += Math.sign(d) * 0.32 * (1 - (Math.abs(d) - 1) * 0.2);
      ty = sel ? 0.06 : hover ? 0.05 : 0;
      tz = sel ? 0.95 : 0;
      ry = sel ? -1.05 : 0;
      rx = sel ? 0.05 : 0;
      dimT = 1;
      slide = sel ? 0.62 : 0;
    }
    g.position.x += (tx - g.position.x) * k;
    g.position.y += (ty - g.position.y) * k;
    g.position.z += (tz - g.position.z) * k;
    g.rotation.y += (ry - g.rotation.y) * k;
    g.rotation.x += (rx - g.rotation.x) * k;
    dim.current += (dimT - dim.current) * k;
    sleeve.color.set(spineColor(item.color)).multiplyScalar(dim.current);
    spineMat.color.setScalar(dim.current);
    if (booklet.current) booklet.current.position.y += (slide - booklet.current.position.y) * (1 - Math.exp(-5 * dt));
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (slot !== null && !dragging.current) onPick(slot);
  };

  return (
    <group
      ref={group}
      position={[(index - 8) * 0.24, 0, 0]}
      onClick={click}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (slot !== null) {
          setHover(true);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = '';
      }}
    >
      {/* slipcase */}
      <mesh position={[0, H / 2, 0]} material={sleeve} castShadow receiveShadow>
        <boxGeometry args={[w, H, D]} />
      </mesh>
      {/* spine face */}
      <mesh position={[0, H / 2, D / 2 + 0.001]} material={spineMat}>
        <planeGeometry args={[w, H]} />
      </mesh>
      {/* booklet that slides out of the sleeve when selected */}
      <group ref={booklet}>
        <mesh position={[0, H / 2, -0.01]} castShadow>
          <boxGeometry args={[w * 0.7, H * 0.97, D * 0.94]} />
          <meshStandardMaterial color="#e9e2d3" roughness={0.9} />
        </mesh>
        <mesh position={[w * 0.35 + 0.002, H / 2, -0.01]} rotation={[0, Math.PI / 2, 0]} material={coverMat}>
          <planeGeometry args={[D * 0.94, H * 0.97]} />
        </mesh>
      </group>
    </group>
  );
}

type SpotProps = { position: [number, number, number]; target: [number, number, number]; angle: number; penumbra: number; intensity: number; color: string; shadows?: boolean };
/** Spotlight whose target is part of the scene graph (so its matrix updates). */
function SpotAt({ position, target, shadows, ...rest }: SpotProps) {
  const t = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(target[0], target[1], target[2]);
    return o;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target[0], target[1], target[2]]);
  return (
    <>
      <primitive object={t} />
      <spotLight position={position} target={t} decay={2} castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} {...rest} />
    </>
  );
}

function Rig({ wide }: { wide: boolean }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    cam.fov = aspect < 0.8 ? 40 : aspect < 1.3 ? 36 : 30;
    cam.position.set(0, aspect < 0.8 ? 1.55 : wide ? 1.75 : 1.85, aspect < 0.8 ? 4.9 : 7.0);
    cam.lookAt(0, 0.98, 0);
    cam.updateProjectionMatrix();
  }, [camera, size, wide]);
  return null;
}

type SceneProps = {
  items: ShelfItem[];
  visible: boolean[];
  state: MutableRefObject<ShelfState>;
  selected: number;
  onPick: (slot: number) => void;
  dragging: MutableRefObject<boolean>;
  tier: Tier;
  active: boolean;
};

export default function ShelfScene({ items, visible, state, selected, onPick, dragging, tier, active }: SceneProps) {
  const [quality, setQuality] = useState(tier);
  const post = quality >= 2;
  const slots = useMemo(() => {
    let n = 0;
    return visible.map((v) => (v ? n++ : null));
  }, [visible]);
  // cumulative x positions of visible slots (books have different thicknesses)
  const xs = useMemo(() => {
    const arr: number[] = [];
    let x = 0;
    items.forEach((_, i) => {
      if (slots[i] === null) return;
      arr.push(x);
      x += thickness(i) + GAP;
    });
    return arr;
  }, [items, slots]);
  const slotX = useMemo(
    () => (s: number) => {
      if (!xs.length) return 0;
      const i = Math.floor(THREE.MathUtils.clamp(s, 0, xs.length - 1));
      const f = THREE.MathUtils.clamp(s, 0, xs.length - 1) - i;
      const a = xs[i];
      const b = xs[Math.min(i + 1, xs.length - 1)];
      return a + (b - a) * f;
    },
    [xs],
  );
  const wood = useMemo(() => {
    const t = leatherTexture(9);
    t.repeat.set(8, 1);
    return t;
  }, []);

  return (
    <Canvas
      aria-hidden="true"
      frameloop={active ? 'always' : 'never'}
      dpr={quality >= 3 ? [1, 2] : quality === 2 ? [1, 1.75] : [1, 1.25]}
      shadows={quality >= 2}
      camera={{ fov: 30, position: [0, 1.4, 5.6], near: 0.1, far: 30 }}
      gl={{ antialias: !post, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      <PerformanceMonitor onDecline={() => setQuality((q) => Math.max(1, q - 1) as Tier)} onIncline={() => setQuality((q) => Math.min(tier, q + 1) as Tier)} flipflops={3} />
      <color attach="background" args={['#05060a']} />
      <fog attach="fog" args={['#05060a', 6, 13]} />
      <Rig wide={quality >= 2} />
      <ambientLight intensity={0.06} />
      {/* gallery key light at the centre of the shelf: books slide through it */}
      <SpotAt position={[0.4, 4.6, 3.6]} target={[0, 0.8, 0.6]} angle={0.34} penumbra={0.9} intensity={120} color="#ffd9b8" shadows={quality >= 2} />
      <SpotAt position={[-5, 4, 2]} target={[-3, 0.8, 0]} angle={0.6} penumbra={1} intensity={22} color="#ffe8d0" />
      <SpotAt position={[5, 4, 2]} target={[3, 0.8, 0]} angle={0.6} penumbra={1} intensity={22} color="#ffe8d0" />
      <directionalLight position={[-1, 5, -4]} intensity={0.25} color="#9fb4ff" />
      <Environment resolution={64} environmentIntensity={0.25}>
        <Lightformer form="rect" intensity={2} color="#ffd9b8" position={[0, 4, 4]} scale={[6, 1, 1]} target={[0, 0, 0]} />
      </Environment>

      {/* shelf board + back wall */}
      <mesh position={[0, -0.07, -0.1]} receiveShadow castShadow>
        <boxGeometry args={[40, 0.14, 1.7]} />
        <meshStandardMaterial map={wood} color="#6b4a36" roughness={0.88} envMapIntensity={0.3} />
      </mesh>
      <mesh position={[0, 1.4, -2.4]} receiveShadow>
        <planeGeometry args={[40, 6]} />
        <meshStandardMaterial color="#0d0e13" roughness={0.95} />
      </mesh>

      {items.map((it, i) => (
        <Book
          key={it.id}
          item={it}
          index={i}
          slot={slots[i]}
          state={state}
          onPick={onPick}
          dragging={dragging}
          near={slots[i] !== null && Math.abs((slots[i] as number) - selected) <= 2}
          slotX={slotX}
        />
      ))}

      {post && (
        <EffectComposer multisampling={quality >= 3 ? 4 : 0}>
          <Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.4} />
          <Vignette offset={0.25} darkness={0.8} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
