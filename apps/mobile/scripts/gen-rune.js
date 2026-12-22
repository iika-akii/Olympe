// Rune-logo de KCAL // 0 : monogramme tracé au pinceau. Hampe (K) et ses deux bras, deux entailles (//) en garde,
// un anneau brisé (0) en pommeau : une rune qui se lit aussi comme une épée. Rouge électrique, cœur blanc-chaud.
// Usage : node scripts/gen-rune.js <sortie.svg> [fond] [échelle] — fond absent : transparent ; échelle : taille du tracé (1 = plein cadre).
// Fichier de référence : assets/logos/rune-kcal.svg (transparent, échelle 0,86). Tracés originaux, dessinés pour l'app.
const fs = require('fs');

/** SVG de la rune. `bg` : couleur de fond (absent : transparent) ; `scale` : taille du tracé ; `mono` : une seule teinte, sans lueur. */
function runeSvg({ bg = null, scale = 0.86, mono = null } = {}) {
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const C = { red: '#FF1E2D', deep: '#8A0A12', core: '#FFE6E0', hot: '#FF6A5C' };

// Trait de pinceau le long d'une ligne centrale f(t) : largeur qui enfle puis s'effile, bords irréguliers.
function brush(f, w, { start = 0.25, end = 0.08, rough = 0.12, N = 56, s0 = 1 } = {}) {
  const L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, y] = f(t), [xa, ya] = f(Math.max(0, t - 0.01)), [xb, yb] = f(Math.min(1, t + 0.01));
    const dx = xb - xa, dy = yb - ya, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const prof = t < 0.12 ? start + (1 - start) * (t / 0.12) ** 0.7 : 1 - (1 - end) * ((t - 0.12) / 0.88) ** 2.2;
    const h = (w / 2) * prof;
    const a = 1 + (rnd() - 0.5) * rough * 2 * s0, b = 1 + (rnd() - 0.5) * rough * 2 * s0;
    L.push([x + nx * h * a, y + ny * h * a]); R.push([x - nx * h * b, y - ny * h * b]);
  }
  return 'M' + [...L, ...R.reverse()].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + ' Z';
}
const quad = ([x1, y1], [cx, cy], [x2, y2]) => (t) => { const u = 1 - t; return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2]; };
const ring = (cx, cy, r, a0, a1) => (t) => { const a = a0 + (a1 - a0) * t; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
// Les traits : [ligne centrale, largeur, options].
const lines = [
  [quad([506, 112], [490, 450], [514, 790]), 88, { start: 0.45, end: 0.12 }],          // hampe (K)
  [quad([524, 424], [618, 300], [742, 178]), 68, { start: 0.6, end: 0.06 }],           // bras haut du K
  [quad([532, 462], [640, 560], [744, 676]), 64, { start: 0.6, end: 0.08 }],           // bras bas du K
  [quad([372, 772], [500, 724], [652, 646]), 50, { start: 0.3, end: 0.06 }],           // entaille /
  [quad([386, 846], [514, 798], [664, 720]), 46, { start: 0.3, end: 0.06 }],           // entaille /
  [ring(512, 902, 64, -Math.PI * 0.32, Math.PI * 1.28), 38, { start: 0.5, end: 0.12, N: 64 }],   // anneau 0, ouvert sous la hampe
];
const strokes = lines.map(([f, w, o]) => brush(f, w, o));
const cores = lines.map(([f, w, o]) => brush(f, w * 0.2, { ...o, rough: 0.02 }));
// Arcs électriques : zigzags fins près de la lame.
function zap(x, y, dx, dy, n) {
  let px = x, py = y; const pts = [[px, py]];
  for (let i = 0; i < n; i++) { px += dx + (rnd() - 0.5) * 34; py += dy + (rnd() - 0.5) * 34; pts.push([px, py]); }
  return pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');
}
const zaps = [zap(466, 286, -24, 14, 5), zap(570, 238, 24, -14, 4), zap(468, 566, -26, 12, 5), zap(612, 604, 22, 24, 4), zap(590, 870, 26, 8, 3)];
const body = strokes.map((d) => `<path d="${d}"/>`).join('');
if (mono) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><g transform="translate(512 512) scale(${scale}) translate(-536 -539)" fill="${mono}">${body}</g></svg>`;
}
return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <filter id="g1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="38"/></filter>
    <filter id="g2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>
    <filter id="g3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  ${bg ? `<rect width="1024" height="1024" fill="${bg}"/><radialGradient id="h"><stop offset="0" stop-color="${C.deep}" stop-opacity="0.55"/><stop offset="1" stop-color="${C.deep}" stop-opacity="0"/></radialGradient><circle cx="512" cy="520" r="470" fill="url(#h)"/>` : ''}
  <g transform="translate(512 512) scale(${scale}) translate(-536 -539)">
  <g fill="${C.deep}" filter="url(#g1)" opacity="0.9">${body}</g>
  <g fill="${C.red}" filter="url(#g2)" opacity="0.85">${body}</g>
  <g fill="${C.red}">${body}</g>
  <g fill="${C.hot}" filter="url(#g3)">${cores.map((d) => `<path d="${d}" transform="scale(1)"/>`).join('')}</g>
  <g fill="${C.core}">${cores.map((d) => `<path d="${d}"/>`).join('')}</g>
  <g fill="none" stroke="${C.red}" stroke-width="4" stroke-linejoin="bevel" filter="url(#g3)">${zaps.map((p) => `<polyline points="${p}"/>`).join('')}</g>
  <g fill="none" stroke="${C.core}" stroke-width="1.6" stroke-linejoin="bevel">${zaps.map((p) => `<polyline points="${p}"/>`).join('')}</g>
  </g>
</svg>`;
}

module.exports = { runeSvg };
if (require.main === module) {
  const [out, bg, scaleArg] = process.argv.slice(2);
  fs.writeFileSync(out, runeSvg({ bg: bg || null, scale: Number(scaleArg || 0.86) }));
}
