import * as THREE from 'three';

/** Deterministic PRNG so textures look identical across loads (and in the captured poster). */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function toTexture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** A manuscript page: aged paper, ruled text lines, optional heading in Fraunces. */
export function pageTexture(opts: { heading?: string; seed: number; side: 'left' | 'right' }) {
  const W = 1024;
  const H = 1366;
  const [c, g] = canvas(W, H);
  const r = rng(opts.seed);
  // paper
  const grad = g.createLinearGradient(opts.side === 'left' ? W : 0, 0, opts.side === 'left' ? 0 : W, 0);
  grad.addColorStop(0, '#cfc5b0');
  grad.addColorStop(0.18, '#e8dfcc');
  grad.addColorStop(1, '#efe8d8');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // fibres / foxing
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(120,95,60,${r() * 0.05})`;
    g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
  }
  const mx = 120;
  let y = 150;
  g.fillStyle = '#2a241c';
  if (opts.heading) {
    g.font = 'italic 300 112px "Fraunces Variable", Georgia, serif';
    g.fillText(opts.heading, mx, y + 60);
    y += 150;
    g.fillStyle = 'rgba(42,36,28,0.55)';
    g.font = '600 22px "Inter Variable", sans-serif';
    g.fillText('O N E   W O R D   A T   A   T I M E', mx, y);
    y += 70;
  }
  // handwritten-ish lines (ink strokes)
  g.strokeStyle = 'rgba(30,26,40,0.72)';
  g.lineCap = 'round';
  while (y < H - 140) {
    const len = W - mx * 2 - (r() < 0.15 ? r() * 400 : 0);
    let x = mx;
    g.lineWidth = 3 + r() * 1.5;
    while (x < mx + len) {
      const word = 18 + r() * 70;
      g.beginPath();
      g.moveTo(x, y + (r() - 0.5) * 3);
      const steps = Math.ceil(word / 9);
      for (let s = 1; s <= steps; s++) g.lineTo(x + (word * s) / steps, y + Math.sin(s * 1.7 + r()) * 4);
      g.stroke();
      x += word + 16 + r() * 8;
    }
    y += 46;
    if (r() < 0.12) y += 46; // paragraph break
  }
  return toTexture(c);
}

/** Marble: warm white with soft grey veining. */
export function marbleTexture(seed = 7) {
  const W = 1024;
  const [c, g] = canvas(W, W);
  const r = rng(seed);
  g.fillStyle = '#dcd5c8';
  g.fillRect(0, 0, W, W);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(255,255,255,${r() * 0.08})`;
    g.beginPath();
    g.arc(r() * W, r() * W, 4 + r() * 30, 0, Math.PI * 2);
    g.fill();
  }
  for (let v = 0; v < 14; v++) {
    g.strokeStyle = `rgba(90,86,80,${0.1 + r() * 0.25})`;
    g.lineWidth = 0.8 + r() * 2.5;
    g.beginPath();
    let x = r() * W;
    let y = -20;
    g.moveTo(x, y);
    while (y < W + 20) {
      x += (r() - 0.5) * 60;
      y += 20 + r() * 40;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Engraved aperture / focus scale for the lens ring (white figures on black anodising). */
export function lensScaleTexture() {
  const [c, g] = canvas(2048, 128);
  g.fillStyle = '#0d0d10';
  g.fillRect(0, 0, 2048, 128);
  g.fillStyle = '#e8e4da';
  g.font = '500 44px "Inter Variable", sans-serif';
  g.textAlign = 'center';
  const marks = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16', '22', '∞', '10', '5', '3', '2', '1.5', '1.2'];
  marks.forEach((m, i) => {
    const x = (i + 0.5) * (2048 / marks.length);
    g.fillText(m, x, 72);
    g.fillRect(x - 1.5, 92, 3, 22);
  });
  g.fillStyle = '#ff6b2c';
  g.fillRect(1024 - 2, 0, 4, 18);
  return toTexture(c);
}

/** Leather grain for the book cover (used as roughness/bump-ish colour variation). */
export function leatherTexture(seed = 3) {
  const [c, g] = canvas(512, 512);
  const r = rng(seed);
  g.fillStyle = '#3a1d17';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const v = r();
    g.fillStyle = v > 0.5 ? `rgba(255,220,200,${r() * 0.04})` : `rgba(0,0,0,${r() * 0.12})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Dark walnut desk surface. */
export function woodTexture(seed = 21) {
  const W = 1024;
  const [c, g] = canvas(W, W);
  const r = rng(seed);
  g.fillStyle = '#2a1a12';
  g.fillRect(0, 0, W, W);
  for (let y = 0; y < W; y += 2) {
    const v = Math.sin(y * 0.02 + Math.sin(y * 0.003) * 6) * 0.5 + 0.5;
    g.fillStyle = `rgba(${70 + v * 40},${42 + v * 22},${26 + v * 12},${0.25 + r() * 0.2})`;
    g.fillRect(0, y, W, 2);
  }
  for (let i = 0; i < 260; i++) {
    g.strokeStyle = `rgba(15,8,5,${0.08 + r() * 0.18})`;
    g.lineWidth = 0.5 + r() * 1.5;
    g.beginPath();
    const y = r() * W;
    g.moveTo(0, y);
    g.bezierCurveTo(W * 0.3, y + (r() - 0.5) * 30, W * 0.7, y + (r() - 0.5) * 30, W, y + (r() - 0.5) * 20);
    g.stroke();
  }
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Book cover: oxblood leather with a gold-tooled border and title. */
export function coverTexture() {
  const W = 1024;
  const H = 1418;
  const [c, g] = canvas(W, H);
  const r = rng(4);
  g.fillStyle = '#3b1a16';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16000; i++) {
    g.fillStyle = r() > 0.5 ? `rgba(255,210,190,${r() * 0.035})` : `rgba(0,0,0,${r() * 0.12})`;
    g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3);
  }
  const gold = g.createLinearGradient(0, 0, W, H);
  gold.addColorStop(0, '#e9c77a');
  gold.addColorStop(0.5, '#b48a3e');
  gold.addColorStop(1, '#e2bd6c');
  g.strokeStyle = gold;
  g.lineWidth = 6;
  g.strokeRect(70, 70, W - 140, H - 140);
  g.lineWidth = 2;
  g.strokeRect(92, 92, W - 184, H - 184);
  g.fillStyle = gold;
  g.textAlign = 'center';
  g.font = 'italic 300 150px "Fraunces Variable", Georgia, serif';
  g.fillText('Quills', W / 2, H / 2 - 90);
  g.font = 'italic 300 90px "Fraunces Variable", Georgia, serif';
  g.fillText('‘n’', W / 2, H / 2 + 10);
  g.font = 'italic 300 150px "Fraunces Variable", Georgia, serif';
  g.fillText('Stills', W / 2, H / 2 + 150);
  g.font = '600 30px "Inter Variable", sans-serif';
  g.fillText('I I I T   K O T A   ·   E S T .   2 0 2 0', W / 2, H - 170);
  return toTexture(c);
}

/** Endpapers: deep navy with a fine gold lattice. */
export function endpaperTexture() {
  const [c, g] = canvas(512, 708);
  g.fillStyle = '#121528';
  g.fillRect(0, 0, 512, 708);
  g.strokeStyle = 'rgba(214,180,110,0.35)';
  g.lineWidth = 1;
  for (let i = -708; i < 512 + 708; i += 28) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 708, 708);
    g.stroke();
    g.beginPath();
    g.moveTo(i, 708);
    g.lineTo(i + 708, 0);
    g.stroke();
  }
  return toTexture(c);
}

function paper(g: CanvasRenderingContext2D, W: number, H: number, side: 'left' | 'right', seed: number) {
  const r = rng(seed);
  const grad = g.createLinearGradient(side === 'left' ? W : 0, 0, side === 'left' ? 0 : W, 0);
  grad.addColorStop(0, '#c9bfaa');
  grad.addColorStop(0.12, '#e8e0cd');
  grad.addColorStop(1, '#f1eadb');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = `rgba(120,95,60,${r() * 0.045})`;
    g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
  }
}

/** Left half of the final spread: the title page. Copy comes from site.ts. */
export function titlePageTexture(lines: { eyebrow: string; title: string; sub: string; foot: string }) {
  const W = 1024;
  const H = 1418;
  const [c, g] = canvas(W, H);
  paper(g, W, H, 'left', 8);
  g.fillStyle = '#231d16';
  g.textAlign = 'center';
  const eb = lines.eyebrow.toUpperCase().split('').join(' ');
  let ebs = 26;
  g.font = `600 ${ebs}px "Inter Variable", sans-serif`;
  while (g.measureText(eb).width > W - 200 && ebs > 14) g.font = `600 ${--ebs}px "Inter Variable", sans-serif`;
  g.fillText(eb, W / 2, 300);
  g.font = 'italic 300 132px "Fraunces Variable", Georgia, serif';
  const words = lines.title.split(' ');
  words.forEach((w, i) => g.fillText(w, W / 2, 520 + i * 140));
  g.fillStyle = '#8a6a3a';
  g.fillRect(W / 2 - 60, 520 + words.length * 140 - 40, 120, 3);
  g.fillStyle = '#3b3328';
  g.font = '400 34px "Inter Variable", sans-serif';
  wrap(g, lines.sub, W / 2, 520 + words.length * 140 + 40, 640, 50);
  g.font = 'italic 300 40px "Fraunces Variable", Georgia, serif';
  g.fillText(lines.foot, W / 2, H - 200);
  return toTexture(c);
}

/** Right half of the final spread: mission + team photo (drawn once the image loads). */
export function missionPageTexture(copy: { title: string; quote: string; caption: string }, photoUrl: string) {
  const W = 1024;
  const H = 1418;
  const [c, g] = canvas(W, H);
  const draw = (img?: HTMLImageElement) => {
    paper(g, W, H, 'right', 12);
    const x = 110;
    const y = 150;
    const w = W - 220;
    const h = 520;
    g.fillStyle = '#2b251c';
    g.fillRect(x - 10, y - 10, w + 20, h + 20);
    if (img) {
      const s = Math.max(w / img.width, h / img.height);
      const sw = w / s;
      const sh = h / s;
      g.save();
      g.filter = 'grayscale(1) contrast(1.1) sepia(0.25)';
      g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
      g.restore();
    }
    g.fillStyle = '#5b4f3f';
    g.textAlign = 'left';
    g.font = 'italic 300 28px "Fraunces Variable", Georgia, serif';
    g.fillText(copy.caption, x, y + h + 60);
    g.fillStyle = '#231d16';
    g.font = '600 26px "Inter Variable", sans-serif';
    g.fillText(copy.title.toUpperCase().split('').join(' '), x, y + h + 170);
    g.font = 'italic 300 64px "Fraunces Variable", Georgia, serif';
    wrap(g, copy.quote, x, y + h + 270, w, 78, 'left');
    t.needsUpdate = true;
  };
  const t = toTexture(c);
  draw();
  const img = new Image();
  img.onload = () => draw(img);
  img.src = photoUrl;
  return t;
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number, align: CanvasTextAlign = 'center') {
  g.textAlign = align;
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > max && line) {
      g.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else line = test;
  }
  if (line) g.fillText(line, x, yy);
}
