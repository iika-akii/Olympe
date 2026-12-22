/**
 * Kit « Marque de fer » : fer taillé à la main et traits d'encre. Plaques aux bords irréguliers, hachures discrètes,
 * un fil d'énergie rouge réservé à l'identité (heaume, en-tête), à l'action principale et à l'état actif.
 * Aucune animation : le retour d'appui est immédiat. Couleurs et polices : uniquement le thème et la direction.
 * Mêmes propriétés et même accessibilité que les primitives de ui.tsx. Voir docs/propals/marque.md.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useId, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { ClipPath, Defs, G, Path, Polygon } from 'react-native-svg';
import { TOUCH, useDirection, useTheme, type Theme } from '../../theme';
import RUNES from '../runes.json';
import { Glyph, chiselCut, type GlyphName } from '../Sigil';
import type { CardTone, Tone } from '../ui';
import type { Kit } from './index';

const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

// ───────── Dessin : pseudo-hasard stable, trait d'encre, contour taillé.

/** Toujours la même valeur pour le même rang : les bords ne bougent pas d'un rendu à l'autre. */
const noise = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Trait d'encre : un fuseau effilé entre deux points. */
function inkStroke(x1: number, y1: number, x2: number, y2: number, w: number): string {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const mx = x1 + dx * 0.4, my = y1 + dy * 0.4;
  return `M${x1} ${y1}L${mx + (nx * w) / 2} ${my + (ny * w) / 2}L${x2} ${y2}L${mx - (nx * w) / 2} ${my - (ny * w) / 2}Z`;
}

/**
 * Contour d'une plaque taillée : quatre coins abattus inégalement, des arêtes qui rentrent d'un ou deux points.
 * `inset` : marge pour que le filet ne soit pas rogné ; `lean` : bouts en biais (boutons).
 */
function hewn(w: number, h: number, cut: number, inset: number, lean = 0): string {
  const i = inset, c = Math.min(cut, h / 3);
  const pts: [number, number][] = [];
  const edge = (x1: number, y1: number, x2: number, y2: number, nx: number, ny: number, seed: number) => {
    pts.push([x1, y1]);
    const n = Math.floor(Math.hypot(x2 - x1, y2 - y1) / 46);
    for (let k = 1; k <= n; k++) {
      const t = (k - 0.5 + (noise(k, seed) - 0.5) * 0.6) / n;
      const depth = noise(k, seed + 7) * 1.8;
      pts.push([x1 + (x2 - x1) * t + nx * depth, y1 + (y2 - y1) * t + ny * depth]);
    }
    pts.push([x2, y2]);
  };
  edge(i + c * 1.2 + lean, i, w - i - c * 0.5, i, 0, 1, 1);
  edge(w - i, i + c * 0.6, w - i - lean, h - i - c * 1.1, -1, 0, 2);
  edge(w - i - c - lean, h - i, i + c * 0.6, h - i, 0, -1, 3);
  edge(i, h - i - c * 0.7, i + lean, i + c, 1, 0, 4);
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

/** Fond taillé, dessiné derrière le contenu (mesuré au rendu : le contenu décide de la taille). */
function Plate({ children, fill, stroke, strokeWidth = 1.25, cut = 8, lean = 0, decor, style }: {
  children: ReactNode; fill: string; stroke?: string; strokeWidth?: number; cut?: number; lean?: number;
  /** Traits posés sur le fond (liseré, hachures), dans le repère de la plaque. */
  decor?: (w: number, h: number) => ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };
  const { w, h } = size;
  return (
    <View onLayout={onLayout} style={style}>
      {w > 0 && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" {...HIDDEN}>
          <Svg width={w} height={h}>
            <Path d={hewn(w, h, cut, strokeWidth / 2, lean)} fill={fill} stroke={stroke ?? 'none'} strokeWidth={stroke ? strokeWidth : 0} />
            {decor?.(w, h)}
          </Svg>
        </View>
      )}
      {children}
    </View>
  );
}

/** Liseré de lame le long de la tranche gauche : large en haut, effilé en bas. */
const blade = (h: number, width: number) => `M1 9L${width} 5L${width - 1} ${h * 0.62}L1.5 ${h - 8}Z`;

/** Quelques coups de plume dans un angle, loin du texte. */
const corner = (w: number) => [0, 1, 2, 3].map((k) => inkStroke(w - 12 - k * 7, 3, w - 24 - k * 7, 13 - k, 2)).join('');

// ───────── Le logo : un heaume cabossé dessiné à l'encre, la rune tiwaz (vieux futhark) gravée au front.
// Mêmes tracés que assets/logos/marque.svg (repère 1024).

const GEO = {
  GORGET: 'M307 794L354 794L407 796L460 795L509 790L565 790L615 794L668 792L719 794L758 826L801 867L836 909L801 969L760 958L720 940L649 978L607 965L563 952L519 965L478 984L431 968L388 950L347 957L302 969L244 946L189 922L226 881L266 834L301 789Z',
  HELM: 'M511 54L555 74L600 97L648 126L688 166L727 214L755 273L771 326L789 383L791 446L795 507L795 566L787 611L776 653L768 701L740 762L712 822L659 849L604 873L556 885L510 892L466 882L420 877L363 849L310 826L280 763L256 705L243 655L240 610L230 564L227 510L227 465L228 427L262 395L299 374L279 339L235 314L251 260L283 214L315 166L353 131L397 98L437 79L475 65L510 54Z',
  LIGHT: 'M440 80C350 108 270 214 238 312L280 338L300 372L228 424C222 456 223 505 231 564L253 702L312 824L418 874L392 736L372 560L368 440C372 300 404 180 476 68Z',
  SHADE: 'M596 90C650 190 668 300 664 420L660 560L640 740L606 874L712 824L771 702L793 564C802 470 792 362 754 270C722 196 662 126 596 90Z',
  DENT: 'M236 316L278 338L300 372L252 404L268 368Z',
  RIM: 'M226 470C228 448 228 436 228 424M236 310C270 214 350 108 440 80C462 72 486 64 506 58',
  HATCH: 'M806 152L764 170L713 215L773 184ZM806 201L762 220L709 266L772 234ZM806 241L754 266L687 321L763 280ZM806 281L754 304L690 360L765 322ZM806 321L736 357L644 430L747 373ZM806 370L747 397L675 459L759 414ZM806 411L747 439L672 501L758 455ZM806 450L748 480L672 540L757 493ZM806 492L746 520L672 583L758 537ZM806 534L748 564L672 625L757 577ZM806 570L753 595L686 651L763 610ZM806 619L736 654L646 727L748 671ZM806 661L740 694L654 764L751 710ZM806 701L759 723L700 772L768 736ZM806 748L743 782L659 847L751 794ZM806 784L745 815L665 879L754 829ZM806 827L736 863L643 937L746 879ZM806 528L772 500L713 470L766 510ZM806 574L773 546L715 516L766 556ZM806 611L772 583L714 553L766 593ZM806 646L778 618L728 588L771 628ZM806 687L773 659L716 629L767 669ZM806 729L773 700L716 671L767 711ZM806 776L777 748L726 718L770 757ZM806 810L780 782L731 752L772 792ZM290 372L322 370L366 352L319 358ZM284 386L307 399L346 402L310 386ZM274 352L296 338L318 306L287 329ZM268 396L274 407L290 408L280 395ZM262 720L290 713L326 690L285 703ZM271 742L301 737L340 716L297 726ZM280 764L311 760L354 742L308 750ZM289 786L322 784L368 768L319 773ZM298 808L333 808L382 794L331 797ZM330 836L314 874L306 936L327 877ZM364 843L348 877L340 933L361 880ZM398 843L382 871L374 919L395 875ZM432 837L416 868L408 918L429 871ZM466 830L450 870L442 933L463 873ZM500 828L484 863L476 920L497 866ZM534 834L518 868L510 923L531 871ZM568 841L552 871L544 921L565 875ZM602 844L586 877L578 930L599 880ZM636 839L620 872L612 926L633 876ZM670 832L654 870L646 931L667 873ZM704 828L688 869L680 933L701 872ZM246 486L269 487L304 481L269 480ZM248 516L270 519L303 516L270 512ZM250 546L281 547L327 540L281 540ZM252 576L278 577L316 570L277 570ZM254 606L282 606L324 598L281 599ZM256 636L279 636L311 629L278 630ZM258 666L284 668L322 663L284 661ZM260 696L277 699L302 695L277 692ZM262 726L287 728L325 722L287 721ZM330 148L346 147L368 138L344 141ZM321 174L338 174L361 165L336 167ZM312 200L329 200L354 192L328 193ZM303 226L321 227L347 219L320 220ZM294 252L313 253L340 246L312 246ZM285 278L305 279L333 273L304 273ZM645 140L664 134L690 118L662 129ZM653 156L670 150L693 135L668 145ZM640 172L664 167L696 152L661 161ZM655 188L674 183L699 169L671 178ZM637 204L664 200L702 186L662 194ZM656 220L677 216L705 203L675 210ZM639 236L667 233L708 220L666 227ZM655 252L678 249L711 237L677 243ZM640 268L670 265L714 254L669 259ZM653 534L679 532L717 521L678 526ZM644 550L675 548L720 538L674 542ZM653 566L681 565L723 555L680 559ZM644 582L677 581L726 572L677 575ZM658 598L687 597L729 589L686 591ZM646 614L681 614L732 606L680 608ZM654 630L687 630L735 623L686 624ZM270 474L263 486L260 507L269 488ZM293 470L286 482L283 503L292 484ZM316 466L309 480L306 502L315 482ZM339 463L332 475L329 497L338 477ZM362 459L355 469L352 487L361 471ZM385 456L378 466L375 484L384 468ZM408 454L401 466L398 487L407 468ZM431 451L424 462L421 481L430 464ZM454 450L447 462L444 482L453 464ZM477 449L470 457L467 473L476 460ZM500 448L493 458L490 476L499 460ZM523 448L516 461L513 482L522 463ZM546 449L539 460L536 480L545 462ZM569 450L562 462L559 484L568 464ZM592 451L585 461L582 479L591 464ZM615 454L608 466L605 487L614 468ZM638 456L631 469L628 489L637 471ZM661 459L654 471L651 492L660 473ZM684 463L677 472L674 489L683 475ZM707 466L700 477L697 496L706 479ZM730 470L723 482L720 503L729 484ZM753 474L746 486L743 506L752 488ZM590 190L629 250L700 330L639 242ZM612 188L632 219L668 262L637 216Z',
  BAND: 'M229 412Q512 370 794 412L797 472Q512 434 228 472Z',
  SLIT: 'M258 502Q512 476 766 502L736 552Q512 530 288 552Z',
  SLIT_LIP: 'M290 560Q512 540 734 560L730 570Q512 552 294 570Z',
  SEAM: 'M262 726Q512 782 762 726L758 742Q512 802 266 742Z',
  GASH: 'M294 586L356 651L468 724L372 631Z',
  GASH_LIGHT: 'M306 606L363 659L456 730L369 652Z',
  CRACK: 'M296 366L342 384L350 408L392 428L368 402L372 382L332 370Z',
  HOLES: 'M578 612a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM626 606a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM676 600a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM602 652a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM650 646a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM698 640a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM578 694a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM626 690a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM672 682a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z',
  RIVETS: 'M252 438a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM340 428a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM432 420a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM560 420a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM652 428a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM740 438a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM280 868a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM720 868a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM222 916a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM778 916a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM496 920a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z',
  GLINTS: 'M257 433a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM345 423a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM437 415a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM565 415a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM657 423a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM745 433a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM285 863a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM725 863a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM227 911a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM783 911a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM501 915a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z',
  THREAD: 'M298 524Q512 500 726 524',
} as const;

function Logo({ size }: { size: number }) {
  const t = useTheme();
  const id = `heaume${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const rune = (color: string, dx: number, dy: number) => (
    <G transform={`translate(${347 + dx} ${97 + dy}) scale(3.3)`}>
      {(RUNES.tiwaz as number[][]).map((s, i) => <Polygon key={i} points={chiselCut(s, 9.5)} fill={color} />)}
    </G>
  );
  const line = (d: string, color: string, width: number, opacity = 1) => (
    <Path d={d} fill="none" stroke={color} strokeWidth={width} strokeOpacity={opacity} strokeLinejoin="round" strokeLinecap="round" />
  );
  return (
    <View style={{ width: size, height: size }} {...HIDDEN}>
      <Svg width={size} height={size} viewBox="0 0 1024 1024">
        <Defs>
          <ClipPath id={id}>
            <Path d={GEO.HELM} />
            <Path d={GEO.GORGET} />
          </ClipPath>
        </Defs>
        <Path d={GEO.GORGET} fill={t.borderStrong} />
        {line(GEO.GORGET, t.bg, 26)}
        <Path d={GEO.HELM} fill={t.borderStrong} />
        <Path d={GEO.LIGHT} fill={t.muted} />
        <Path d={GEO.SHADE} fill={t.border} />
        <Path d={GEO.DENT} fill={t.border} />
        <G clipPath={`url(#${id})`}><Path d={GEO.HATCH} fill={t.bg} /></G>
        {line(GEO.HELM, t.bg, 24)}
        {line(GEO.RIM, t.text, 8)}
        <Path d={GEO.SEAM} fill={t.bg} />
        <Path d={GEO.BAND} fill={t.borderStrong} />
        {line(GEO.BAND, t.bg, 16)}
        <Path d={GEO.SLIT} fill={t.bg} />
        {line(GEO.SLIT, t.bg, 16)}
        <Path d={GEO.SLIT_LIP} fill={t.text} />
        {/* Le fil d'énergie dans la visière : un halo, puis le trait. */}
        {line(GEO.THREAD, t.accent, 44, 0.28)}
        {line(GEO.THREAD, t.accent, 14)}
        <Path d={GEO.GASH} fill={t.bg} />
        <Path d={GEO.GASH_LIGHT} fill={t.text} />
        <Path d={GEO.CRACK} fill={t.bg} />
        <Path d={GEO.HOLES} fill={t.bg} />
        <Path d={GEO.RIVETS} fill={t.bg} />
        <Path d={GEO.GLINTS} fill={t.text} />
        {rune(t.text, 6, 7)}
        {rune(t.bg, 0, 0)}
      </Svg>
    </View>
  );
}

// ───────── En-tête d'onglet : titre gothique, heaume ou rune, arête taillée traversée par le fil rouge.

function Hero({ glyph, title, kicker }: { glyph: GlyphName; title: string; kicker?: string }) {
  const t = useTheme();
  const d = useDirection();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const H = 140;
  // Lavis de hachures dans l'angle du dessin : serré à droite, il se perd vers le titre.
  const wash = Array.from({ length: 22 }, (_, i) => {
    const x = width + 30 - i * 11;
    const y = noise(i, 11) * 26;
    const len = (1 - i / 26) * (70 + noise(i, 12) * 60);
    return inkStroke(x, y, x - len * 0.62, y + len, 3.5 - i * 0.11);
  }).join('');
  // Arête martelée : une ligne brisée sur toute la largeur.
  const edge = Array.from({ length: Math.ceil(width / 22) + 1 }, (_, i) => `${Math.min(width, i * 22)} ${(4 + (noise(i, 13) - 0.5) * 3.6).toFixed(1)}`).join('L');
  return (
    <View style={{ backgroundColor: t.bg, paddingTop: insets.top }}>
      <View style={styles.hero}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none" {...HIDDEN}>
          <Svg width={width} height={H}>
            <Path d={wash} fill={t.border} />
          </Svg>
        </View>
        <View style={styles.heroText}>
          {kicker ? <Text style={[d.type.heroKicker, { color: t.muted }]}>{kicker}</Text> : null}
          <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={[d.type.heroTitle, { color: t.text }]}>{title}</Text>
        </View>
        {/* Le heaume a de l'air sur ses côtés (repère 1024) : on le rend au titre. */}
        {glyph === 'sceau' ? <View style={{ marginHorizontal: -18 }}><Logo size={132} /></View> : <Glyph name={glyph} size={96} color={t.text} dim={t.faint} />}
      </View>
      <View {...HIDDEN}>
        <Svg width={width} height={10}>
          <Path d={`M${edge}`} fill="none" stroke={t.borderStrong} strokeWidth={1} />
          <Path d={inkStroke(12, 5, 150, 4, 9)} fill={t.accent} fillOpacity={0.25} />
          <Path d={inkStroke(16, 5, 132, 4, 3.5)} fill={t.accent} />
        </Svg>
      </View>
    </View>
  );
}

// ───────── Carte : plaque de fer taillée ; une catégorie se lit au filet et à la lame de gauche.

function toneColor(t: Theme, tone: CardTone): string {
  switch (tone) {
    case 'accent': return t.accent;
    case 'partner': return t.partner;
    case 'info': return t.info;
    case 'success': return t.success;
    case 'warn': return t.warn;
    case 'danger': return t.danger;
  }
}

function Card({ children, style, onPress, tone }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: CardTone }) {
  const t = useTheme();
  const color = tone ? toneColor(t, tone) : null;
  const plate = (pressed: boolean) => (
    <Plate
      cut={10}
      fill={pressed ? t.raised : t.card}
      stroke={color && tone !== 'info' ? color : t.border}
      decor={(w, h) => (
        <>
          <Path d={corner(w)} fill={t.borderStrong} fillOpacity={0.4} />
          {color && <Path d={blade(h, 6)} fill={color} />}
        </>
      )}
      style={[styles.card, color ? styles.cardToned : null, style]}
    >
      {children}
    </Plate>
  );
  if (!onPress) return plate(false);
  return <Pressable onPress={onPress}>{({ pressed }) => plate(pressed)}</Pressable>;
}

// ───────── Bouton : une barre de fer aux bouts coupés en biais ; l'action principale est d'un rouge sang séché.

function Button({ label, onPress, variant, icon, disabled }: Parameters<NonNullable<Kit['Button']>>[0]) {
  const t = useTheme();
  const d = useDirection();
  const primary = variant === 'primary';
  const danger = variant === 'danger';
  const fg = primary ? t.onInk : danger ? t.danger : t.text;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={disabled ? styles.disabled : undefined}>
      {({ pressed }) => (
        <Plate
          cut={6}
          lean={5}
          fill={primary ? t.ink : danger ? t.dangerSoft : pressed ? t.raised : t.card}
          stroke={primary ? (pressed ? t.onInk : t.accent) : danger ? t.danger : t.borderStrong}
          decor={(w, h) => (
            <>
              {/* Hachures aux deux bouts : le métal travaillé, hors du libellé. Les boutons étroits restent nus. */}
              {w >= 280 && <Path
                d={[0, 1].map((k) => inkStroke(w - 10 - k * 6, 6, w - 20 - k * 6, h - 7, 3 - k) + inkStroke(20 + k * 6, 6, 10 + k * 6, h - 7, 3 - k)).join('')}
                fill={primary ? t.bg : t.borderStrong}
                fillOpacity={primary ? 0.45 : 0.35}
              />}
              {pressed && <Path d={hewn(w, h, 6, 0, 5)} fill={t.bg} fillOpacity={0.22} />}
            </>
          )}
          style={[styles.button, pressed && styles.struck]}
        >
          {icon && <Ionicons name={icon} size={18} color={fg} />}
          <Text style={[d.type.button, styles.buttonText, { color: fg }]}>{label}</Text>
        </Plate>
      )}
    </Pressable>
  );
}

// ───────── Puce : petite plaque ; cochée, elle prend le filet rouge et un trait de plume sous le libellé.

function Chip({ label, selected, onPress, disabled, grow }: Parameters<NonNullable<Kit['Chip']>>[0]) {
  const t = useTheme();
  const d = useDirection();
  const on = selected && !disabled;
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: selected, disabled: !!disabled }} disabled={disabled} onPress={onPress} style={grow ? { flex: 1 } : undefined}>
      {({ pressed }) => (
        <Plate
          cut={6}
          fill={on ? t.accentSoft : pressed ? t.raised : t.card}
          stroke={on ? t.accent : disabled ? t.border : t.borderStrong}
          strokeWidth={on ? 1.75 : 1}
          decor={on ? (w, h) => <Path d={inkStroke(9, h - 8, w - 9, h - 9, 4)} fill={t.accent} /> : undefined}
          style={[styles.chip, pressed && styles.struck]}
        >
          <Text style={[d.type.chip, { color: disabled ? t.faint : on ? t.accentDeep : t.muted }]}>{label}</Text>
        </Plate>
      )}
    </Pressable>
  );
}

// ───────── Titre de section : deux entailles de burin, puis une arête qui s'effile.

function SectionTitle({ children }: { children: ReactNode }) {
  const t = useTheme();
  const d = useDirection();
  return (
    <View style={styles.section}>
      <View {...HIDDEN}>
        <Svg width={14} height={14}>
          <Path d={inkStroke(9, 0, 2, 14, 4.5) + inkStroke(14, 3, 9, 12, 3)} fill={t.borderStrong} />
        </Svg>
      </View>
      <Text accessibilityRole="header" style={[d.type.section, styles.sectionText, { color: t.text }]}>{children}</Text>
      <View style={styles.sectionLine} {...HIDDEN}>
        <Svg width="100%" height={6} viewBox="0 0 100 6" preserveAspectRatio="none">
          <Path d="M0 2L38 2.6L100 3L42 3.8L0 4Z" fill={t.borderStrong} />
        </Svg>
      </View>
    </View>
  );
}

// ───────── Bannière : le message en clair sur un fond teinté ; la catégorie se lit à la lame et à l'icône.

function bannerColors(t: Theme, tone: Tone) {
  switch (tone) {
    case 'accent': return { line: t.accent, bg: t.accentSoft };
    case 'partner': return { line: t.partner, bg: t.partnerSoft };
    case 'warn': return { line: t.warn, bg: t.warnSoft };
    case 'danger': return { line: t.danger, bg: t.dangerSoft };
    case 'success': return { line: t.success, bg: t.successSoft };
    case 'info': return { line: t.info, bg: t.infoSoft };
    case 'muted': return { line: t.muted, bg: t.raised };
  }
}

function Banner({ children, tone, icon }: Parameters<NonNullable<Kit['Banner']>>[0]) {
  const t = useTheme();
  const d = useDirection();
  const c = bannerColors(t, tone);
  return (
    <Plate
      cut={6}
      fill={c.bg}
      decor={(w, h) => (
        <>
          <Path d={blade(h, 7)} fill={c.line} />
          <Path d={corner(w)} fill={c.line} fillOpacity={0.3} />
        </>
      )}
      style={styles.banner}
    >
      <Ionicons name={icon} size={18} color={c.line} style={{ marginTop: 2 }} />
      <Text style={[d.type.banner, styles.bannerText, { color: t.text }]}>{children}</Text>
    </Plate>
  );
}

export const marqueKit: Kit = { Hero, Logo, Card, Button, Chip, SectionTitle, Banner };

const styles = StyleSheet.create({
  hero: { height: 140, flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingLeft: 16, paddingRight: 18, paddingBottom: 6 },
  heroText: { flex: 1, gap: 2, paddingBottom: 6 },
  card: { padding: 14, gap: 10 },
  cardToned: { paddingLeft: 18 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 18, minHeight: TOUCH },
  buttonText: { flexShrink: 1 },
  struck: { transform: [{ translateY: 1 }] },
  disabled: { opacity: 0.4 },
  chip: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, minHeight: TOUCH, minWidth: TOUCH, alignItems: 'center', justifyContent: 'center' },
  section: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  sectionText: { flexShrink: 1 },
  sectionLine: { flex: 1, height: 6, minWidth: 16 },
  banner: { flexDirection: 'row', gap: 10, paddingVertical: 12, paddingRight: 12, paddingLeft: 16, alignItems: 'flex-start' },
  bannerText: { flex: 1 },
});
