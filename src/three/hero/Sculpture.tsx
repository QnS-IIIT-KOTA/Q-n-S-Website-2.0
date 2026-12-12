import { useMemo } from 'react';
import * as THREE from 'three';
import { leatherTexture, lensScaleTexture, marbleTexture, pageTexture, rng } from '../shared/textures';

/**
 * The hero composition — Quills n Stills' twin pillars, modelled procedurally (no downloads):
 *   • an open manuscript with a fountain pen resting on it   (Quills · writing)
 *   • a broken fluted classical column                        (Editorial · form & design)
 *   • a vintage cine lens with coated front glass             (Stills · photography & film)
 * World units ≈ metres-ish; floor at y = 0.
 */

export const FOCUS = {
  quills: new THREE.Vector3(-1.2, 0.15, 0.55),
  stills: new THREE.Vector3(1.35, 0.3, 0.4),
  design: new THREE.Vector3(0.2, 1.45, -0.9),
  overview: new THREE.Vector3(0.1, 0.75, -0.15),
};

/* ---------------- materials ---------------- */
function useMaterials() {
  return useMemo(() => {
    const brass = new THREE.MeshPhysicalMaterial({ color: '#c9a35b', metalness: 1, roughness: 0.28, clearcoat: 0.4, clearcoatRoughness: 0.2 });
    const lacquer = new THREE.MeshPhysicalMaterial({ color: '#0b0b0e', metalness: 0.1, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
    const anodised = new THREE.MeshStandardMaterial({ color: '#141418', metalness: 0.75, roughness: 0.38 });
    const knurl = new THREE.MeshStandardMaterial({ color: '#0e0e11', metalness: 0.6, roughness: 0.55 });
    const chrome = new THREE.MeshStandardMaterial({ color: '#cfcfd4', metalness: 1, roughness: 0.16 });
    const scale = new THREE.MeshStandardMaterial({ map: lensScaleTexture(), metalness: 0.5, roughness: 0.4 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#100f1d',
      metalness: 0,
      roughness: 0.03,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      iridescence: 1,
      iridescenceIOR: 1.6,
      iridescenceThicknessRange: [180, 520],
      envMapIntensity: 2.2,
    });
    const mTex = marbleTexture();
    mTex.repeat.set(1.5, 2);
    const marble = new THREE.MeshStandardMaterial({ map: mTex, roughness: 0.48, metalness: 0 });
    const leather = new THREE.MeshStandardMaterial({ map: leatherTexture(), roughness: 0.7 });
    const paperEdge = new THREE.MeshStandardMaterial({ color: '#d9cfba', roughness: 0.95 });
    const left = new THREE.MeshStandardMaterial({ map: pageTexture({ heading: 'Quills', seed: 11, side: 'left' }), roughness: 0.92, side: THREE.DoubleSide });
    const right = new THREE.MeshStandardMaterial({ map: pageTexture({ seed: 29, side: 'right' }), roughness: 0.92, side: THREE.DoubleSide });
    const ink = new THREE.MeshStandardMaterial({ color: '#0c0b14', roughness: 0.15, metalness: 0.2 });
    return { brass, lacquer, anodised, knurl, chrome, scale, glass, marble, leather, paperEdge, left, right, ink };
  }, []);
}
type Mats = ReturnType<typeof useMaterials>;

/* ---------------- open book / manuscript ---------------- */
function pageGeometry(side: 'left' | 'right') {
  const W = 0.92;
  const D = 1.22;
  const g = new THREE.PlaneGeometry(W, D, 40, 1);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + W / 2; // 0 at spine … W at fore-edge (before mirroring)
    const t = x / W;
    const y = 0.035 + 0.075 * Math.sin(Math.min(t * 1.15, 1) * Math.PI * 0.5) - 0.02 * t * t;
    p.setXYZ(i, side === 'right' ? x : -x, y, p.getZ(i));
  }
  g.computeVertexNormals();
  return g;
}

function Manuscript({ m }: { m: Mats }) {
  const [leftG, rightG] = useMemo(() => [pageGeometry('left'), pageGeometry('right')], []);
  return (
    <group position={[-1.25, 0, 0.55]} rotation={[0, 0.32, 0]}>
      {/* cover boards */}
      <mesh position={[0, 0.012, 0]} receiveShadow castShadow material={m.leather}>
        <boxGeometry args={[1.96, 0.024, 1.3]} />
      </mesh>
      {/* page blocks */}
      <mesh position={[-0.46, 0.035, 0]} castShadow receiveShadow material={m.paperEdge}>
        <boxGeometry args={[0.9, 0.04, 1.2]} />
      </mesh>
      <mesh position={[0.46, 0.035, 0]} castShadow receiveShadow material={m.paperEdge}>
        <boxGeometry args={[0.9, 0.04, 1.2]} />
      </mesh>
      <mesh geometry={leftG} material={m.left} castShadow receiveShadow />
      <mesh geometry={rightG} material={m.right} castShadow receiveShadow />
      {/* ink bottle */}
      <group position={[1.25, 0, -0.42]}>
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow material={m.ink}>
          <cylinderGeometry args={[0.13, 0.15, 0.24, 48]} />
        </mesh>
        <mesh position={[0, 0.27, 0]} castShadow material={m.brass}>
          <cylinderGeometry args={[0.07, 0.07, 0.07, 32]} />
        </mesh>
      </group>
      <FountainPen m={m} />
    </group>
  );
}

function nibGeometry() {
  // outline in the XY plane: tip at x = 0, shoulders toward +x
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.05, 0.012, 0.16, 0.05, 0.24, 0.055);
  s.lineTo(0.34, 0.05);
  s.lineTo(0.34, -0.05);
  s.lineTo(0.24, -0.055);
  s.bezierCurveTo(0.16, -0.05, 0.05, -0.012, 0, 0);
  const breather = new THREE.Path();
  breather.absarc(0.17, 0, 0.011, 0, Math.PI * 2, false);
  const slit = new THREE.Path();
  slit.moveTo(0.025, 0.0018);
  slit.lineTo(0.16, 0.0018);
  slit.lineTo(0.16, -0.0018);
  slit.lineTo(0.025, -0.0018);
  slit.closePath();
  s.holes.push(breather, slit);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 24 });
  // curve the nib around the pen axis (nibs are sections of a cylinder)
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setZ(i, p.getZ(i) - 1.6 * y * y);
  }
  g.computeVertexNormals();
  return g;
}

function FountainPen({ m }: { m: Mats }) {
  const nib = useMemo(nibGeometry, []);
  // Pen axis = local +X. Tip rests on the right page, barrel raised toward the back.
  return (
    <group position={[0.18, 0.12, 0.28]} rotation={[0, 0.85, 0.1]}>
      <mesh geometry={nib} material={m.brass} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} castShadow />
      {/* grip section */}
      <mesh position={[0.44, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={m.lacquer}>
        <cylinderGeometry args={[0.04, 0.032, 0.22, 48]} />
      </mesh>
      {/* gold band */}
      <mesh position={[0.56, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={m.brass}>
        <cylinderGeometry args={[0.047, 0.047, 0.03, 48]} />
      </mesh>
      {/* barrel */}
      <mesh position={[1.02, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={m.lacquer}>
        <capsuleGeometry args={[0.046, 0.86, 8, 48]} />
      </mesh>
      {[0.9, 1.38].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.brass} castShadow>
          <torusGeometry args={[0.047, 0.006, 12, 48]} />
        </mesh>
      ))}
      {/* clip */}
      <mesh position={[1.18, 0.055, 0]} material={m.brass} castShadow>
        <boxGeometry args={[0.36, 0.008, 0.022]} />
      </mesh>
    </group>
  );
}

/* ---------------- broken fluted column ---------------- */
function columnGeometry() {
  const H = 2.25;
  const g = new THREE.CylinderGeometry(0.33, 0.37, H, 160, 60, false);
  const p = g.attributes.position;
  const r = rng(5);
  const breakNoise = Array.from({ length: 24 }, () => r());
  const brk = (theta: number) => {
    const u = ((theta / (Math.PI * 2)) % 1 + 1) % 1 * breakNoise.length;
    const i = Math.floor(u);
    const f = u - i;
    const a = breakNoise[i % breakNoise.length];
    const b = breakNoise[(i + 1) % breakNoise.length];
    const smooth = a + (b - a) * (f * f * (3 - 2 * f));
    return 0.06 + 0.42 * Math.pow(0.5 + 0.5 * Math.sin(theta * 1.0 + 0.6), 2) + 0.07 * smooth;
  };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const rad = Math.hypot(x, z);
    const theta = Math.atan2(z, x);
    let nr = rad;
    if (rad > 0.2) {
      // 20 concave flutes separated by narrow fillets
      const f = Math.cos(theta * 20);
      const flute = Math.pow(Math.max(0, f), 0.6);
      nr = rad - 0.022 * flute;
    }
    let ny = y;
    const top = H / 2 - brk(theta);
    if (y > top) ny = top - (y - top) * 0.02;
    const k = rad > 0 ? nr / rad : 1;
    p.setXYZ(i, x * k, ny, z * k);
  }
  g.computeVertexNormals();
  return g;
}

function Column({ m }: { m: Mats }) {
  const shaft = useMemo(columnGeometry, []);
  return (
    <group position={[0.25, 0, -0.95]}>
      <mesh position={[0, 0.11, 0]} castShadow receiveShadow material={m.marble}>
        <boxGeometry args={[1.0, 0.22, 1.0]} />
      </mesh>
      <mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow material={m.marble}>
        <torusGeometry args={[0.39, 0.06, 24, 96]} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow material={m.marble}>
        <cylinderGeometry args={[0.37, 0.4, 0.08, 96]} />
      </mesh>
      <mesh geometry={shaft} position={[0, 0.4 + 2.25 / 2, 0]} castShadow receiveShadow material={m.marble} />
      {/* fallen fragment */}
      <mesh position={[0.72, 0.17, 0.45]} rotation={[0.2, 0.9, Math.PI / 2]} castShadow receiveShadow material={m.marble} scale={0.5}>
        <cylinderGeometry args={[0.33, 0.33, 0.5, 40, 1]} />
      </mesh>
    </group>
  );
}

/* ---------------- vintage cine lens ---------------- */
function lensBarrel() {
  // (radius, height) profile from rear mount (y = 0) to front (y = 0.92)
  const pts = [
    [0, 0], [0.19, 0], [0.19, 0.06], [0.25, 0.06], [0.25, 0.1], [0.27, 0.1], [0.27, 0.12],
    [0.282, 0.12], [0.282, 0.3], [0.27, 0.3], [0.27, 0.34], [0.3, 0.34], [0.3, 0.35],
    [0.3, 0.55], [0.29, 0.56], [0.28, 0.6], [0.31, 0.64], [0.325, 0.66], [0.325, 0.89],
    [0.31, 0.92], [0.255, 0.92], [0.255, 0.88], [0.23, 0.87],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 128);
}

function knurlGeometry() {
  const g = new THREE.CylinderGeometry(0.306, 0.306, 0.19, 240, 1, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const th = Math.atan2(z, x);
    const r = 0.306 + 0.007 * Math.sign(Math.sin(th * 60)) * Math.abs(Math.sin(th * 60)) ** 0.3;
    p.setX(i, Math.cos(th) * r);
    p.setZ(i, Math.sin(th) * r);
  }
  g.computeVertexNormals();
  return g;
}

function Lens({ m }: { m: Mats }) {
  const barrel = useMemo(lensBarrel, []);
  const knurl = useMemo(knurlGeometry, []);
  return (
    // optical axis = local +Y, laid on its side, front glass turned toward camera-left
    <group position={[1.4, 0.325, 0.45]} rotation={[0, -0.75, 0]}>
      <group rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.46]}>
        <mesh geometry={barrel} material={m.anodised} castShadow receiveShadow />
        <mesh geometry={knurl} position={[0, 0.45, 0]} material={m.knurl} castShadow />
        <mesh position={[0, 0.21, 0]} material={m.scale}>
          <cylinderGeometry args={[0.2835, 0.2835, 0.1, 128, 1, true]} />
        </mesh>
        <mesh position={[0, 0.034, 0]} material={m.chrome} castShadow>
          <cylinderGeometry args={[0.255, 0.255, 0.05, 96]} />
        </mesh>
        <mesh position={[0, 0.335, 0]} material={m.chrome}>
          <torusGeometry args={[0.3, 0.006, 12, 96]} />
        </mesh>
        {/* coated front element */}
        <mesh position={[0, 0.66, 0]} material={m.glass}>
          <sphereGeometry args={[0.32, 96, 32, 0, Math.PI * 2, 0, 0.82]} />
        </mesh>
      </group>
    </group>
  );
}

export function Sculpture() {
  const m = useMaterials();
  return (
    <group>
      <Manuscript m={m} />
      <Column m={m} />
      <Lens m={m} />
    </group>
  );
}
