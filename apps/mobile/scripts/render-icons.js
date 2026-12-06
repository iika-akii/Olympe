/**
 * Icône, icône adaptative Android, écran de lancement et favicon : le sceau (rune liée de l'app) dans son cadran,
 * mêmes tracés que l'app (src/components/runes.json, src/components/Sigil.tsx).
 * Usage : node scripts/render-icons.js   (Playwright et Chromium doivent être installés)
 */
const path = require('path');
const { chromium } = require('playwright');
const RUNES = require('../src/components/runes.json');

const out = path.join(__dirname, '..', 'assets');
const OR = '#FF6B1A', DIM = '#7A706A', BG = '#0C0B0B';

/** Trait gravé : losange étiré aux bouts pointus (même calcul que chiselCut dans Sigil.tsx). */
function chiselCut([x1, y1, x2, y2], w) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, h = w / 2, t = Math.min(w * 0.9, L / 3);
  return [[x1, y1], [x1 + ux * t + nx * h, y1 + uy * t + ny * h], [x2 - ux * t + nx * h, y2 - uy * t + ny * h], [x2, y2], [x2 - ux * t - nx * h, y2 - uy * t - ny * h], [x1 + ux * t - nx * h, y1 + uy * t - ny * h]]
    .map((p) => p.map((v) => v.toFixed(2)).join(',')).join(' ');
}
const rune = (color, w, glow) => RUNES.sceau.map((s) => chiselCut(s, w)).map((pts) =>
  (glow ? `<polygon points="${pts}" fill="${color}" opacity="0.4" filter="url(#halo)"/>` : '') + `<polygon points="${pts}" fill="${color}"/>`).join('');
const ring = (color, dim) => `
  <path d="M 50 4 A 46 46 0 0 1 89.8 27" fill="none" stroke="${color}" stroke-width="2.6"/>
  <path d="M 93 58 A 46 46 0 0 1 58 95.3" fill="none" stroke="${color}" stroke-width="2.6"/>
  <path d="M 34 93 A 46 46 0 0 1 8 32" fill="none" stroke="${color}" stroke-width="2.6"/>
  ${Array.from({ length: 24 }, (_, i) => `<line x1="50" y1="9" x2="50" y2="${i % 6 === 0 ? 15 : 12}" stroke="${dim}" stroke-width="${i % 6 === 0 ? 2 : 1}" transform="rotate(${i * 15} 50 50)"/>`).join('')}`;
const page = ({ size, glyph, bg, color, dim, heat, glow, withRing = true }) => `<html><body style="margin:0;background:${bg ?? 'transparent'}">
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g"><stop offset="0" stop-color="${OR}" stop-opacity="0.22"/><stop offset="1" stop-color="${OR}" stop-opacity="0"/></radialGradient>
    <filter id="halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
  </defs>
  ${bg ? `<rect width="${size}" height="${size}" fill="${bg}"/>` : ''}
  ${heat ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.48}" fill="url(#g)"/>` : ''}
  ${glyph > 0 ? `<g transform="translate(${(size - glyph) / 2},${(size - glyph) / 2}) scale(${glyph / 100})">${withRing ? ring(color, dim) : ''}${rune(color, withRing ? 6.5 : 8, glow)}</g>` : ''}
</svg></body></html>`;

(async () => {
  const b = await chromium.launch();
  const jobs = [
    ['icon.png', { size: 1024, glyph: 720, bg: BG, color: OR, dim: DIM, heat: true, glow: true }, false],
    ['android-icon-foreground.png', { size: 512, glyph: 290, color: OR, dim: DIM, glow: true }, true],
    ['android-icon-background.png', { size: 512, glyph: 0, bg: BG, heat: true }, false],
    // Icône à thème d'Android : une seule teinte, la rune seule (le cadran se brouille à cette taille).
    ['android-icon-monochrome.png', { size: 432, glyph: 250, color: '#FFFFFF', dim: '#FFFFFF', withRing: false }, true],
    ['splash-icon.png', { size: 1024, glyph: 760, color: OR, dim: DIM, glow: true }, true],
    ['favicon.png', { size: 48, glyph: 46, bg: BG, color: OR, dim: OR, withRing: false }, false],
  ];
  for (const [name, opts, transparent] of jobs) {
    const p = await b.newPage({ viewport: { width: opts.size, height: opts.size } });
    await p.setContent(page(opts));
    await p.screenshot({ path: path.join(out, name), omitBackground: transparent });
    await p.close();
  }
  await b.close();
  console.log('Icônes écrites dans', out);
})();
