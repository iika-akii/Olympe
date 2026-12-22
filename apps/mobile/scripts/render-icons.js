/**
 * Icône, icône adaptative Android, icône à thème, écran de lancement et favicon : la rune-logo de KCAL // 0
 * (monogramme K, entailles //, anneau 0 ; rouge électrique), tracée par scripts/gen-rune.js.
 * Usage : node scripts/render-icons.js   (Playwright et Chromium doivent être installés)
 */
const path = require('path');
const { chromium } = require('playwright');
const { runeSvg } = require('./gen-rune');

const out = path.join(__dirname, '..', 'assets');
const BG = '#0A090B';

(async () => {
  const b = await chromium.launch();
  // [fichier, taille, options du tracé, fond transparent]
  const jobs = [
    ['icon.png', 1024, { bg: BG, scale: 0.84 }, false],
    // Zone sûre de l'icône adaptative : 66 % du cadre ; le tracé y tient avec sa lueur.
    ['android-icon-foreground.png', 512, { scale: 0.6 }, true],
    ['android-icon-background.png', 512, { bg: BG, scale: 0.0001 }, false],
    ['android-icon-monochrome.png', 432, { mono: '#FFFFFF', scale: 0.58 }, true],
    ['splash-icon.png', 1024, { scale: 0.9 }, true],
    ['favicon.png', 48, { bg: BG, scale: 0.98 }, false],
  ];
  for (const [name, size, opts, transparent] of jobs) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    const svg = runeSvg(opts).replace('<svg ', `<svg width="${size}" height="${size}" `).replace(/width="1024" height="1024" /, '');
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await p.screenshot({ path: path.join(out, name), omitBackground: transparent, clip: { x: 0, y: 0, width: size, height: size } });
    await p.close();
  }
  // Rune pour l'app (en-tête d'Aujourd'hui, écran d'attente) : fond transparent, lueur comprise.
  const p = await b.newPage({ viewport: { width: 512, height: 512 } });
  await p.setContent(`<html><body style="margin:0;background:transparent">${runeSvg({ scale: 0.92 }).replace('<svg ', '<svg width="512" height="512" ').replace(/width="1024" height="1024" /, '')}</body></html>`);
  await p.screenshot({ path: path.join(out, 'logos', 'rune-kcal.png'), omitBackground: true, clip: { x: 0, y: 0, width: 512, height: 512 } });
  await b.close();
  console.log('Icônes écrites dans', out);
})();
