#!/usr/bin/env python3
"""Prépare les démons de la direction artistique Doom (docs/DA_DOOM_RAVEN.md).

Source : les démons ailés gravés par Gustave Doré pour « L'Enfer » de Dante (1861) et « Le Paradis perdu »
de Milton (1866), domaine public (Wikimedia Commons). Le style visé : un démon musclé, ailé, dessiné en clair
sur un fond sombre, le décor effacé.

Chaque démon sort en deux calques « une couleur » (noir + transparence) :
- `<nom>.webp` : le démon. L'opacité suit la clarté de la gravure (un positif : lumières claires, ombres
  transparentes) ; une ellipse isole la figure et efface le décor. Teinté au blanc du texte par l'app ;
- `<nom>-lueur.webp` : un halo autour de la figure, teinté au rouge du thème.

Usage : python3 scripts/prepare-demons.py <dossier_des_originaux>
Dépend de Pillow et numpy.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None

FRAMES = {"large": (1440, 880), "carre": (900, 900)}

# nom, original, cadre, cadrage (x0, y0 en fractions ; la largeur x1 suit la proportion du cadre),
# ellipse qui isole le démon (cx, cy, rx, ry en fractions du cadrage),
# seuil (centile de clarté sous lequel tout s'éteint : plus haut = décor plus sombre).
JOBS = [
    ("lucifer", "lucifer-assis.jpg", "large", (0.17, 0.0, 0.68), (0.50, 0.50, 0.50, 0.62), 15),
    ("calcabrina", "calcabrina.jpg", "large", (0.0, 0.22, 1.0), (0.50, 0.48, 0.46, 0.50), 40),
    ("satan-rocher", "satan-rocher.jpg", "large", (0.0, 0.10, 1.0), (0.45, 0.50, 0.34, 0.55), 40),
    ("alichino", "alichino.jpg", "large", (0.0, 0.0, 1.0), (0.45, 0.45, 0.38, 0.50), 50),
    ("satan-profil", "satan-profil.jpg", "large", (0.0, 0.05, 1.0), (0.50, 0.50, 0.40, 0.55), 28),
    ("lucifer-roi", "lucifer-roi.jpg", "carre", (0.13, 0.10, 0.62), (0.50, 0.52, 0.48, 0.46), 45),
]
CEILING = 0.94  # éclat maximal : le blanc pur éblouirait sur le fond sombre


def blur(x: np.ndarray, r: float) -> np.ndarray:
    return np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255


def crop(im: Image.Image, frame: str, x0: float, y0: float, width: float) -> Image.Image:
    """Cadrage à la proportion du cadre, en partant du coin (x0, y0), sur `width` de la largeur de l'image."""
    fw, fh = FRAMES[frame]
    w, h = im.size
    cw = width * w
    ch = cw * fh / fw
    left, top = x0 * w, y0 * h
    if top + ch > h:  # trop haut pour l'image : on réduit la largeur
        ch = h - top
        cw = ch * fw / fh
    return im.crop((int(left), int(top), int(left + cw), int(top + ch))).resize((fw, fh), Image.LANCZOS)


def light(im: Image.Image, low: float) -> np.ndarray:
    """Clarté de la gravure (0..1). Sous le centile `low`, tout s'éteint : seules les lumières du démon restent."""
    lum = np.asarray(im.convert("L"), dtype=np.float32) / 255
    a, b = np.percentile(lum, low), np.percentile(lum, 99.5)
    return np.clip((lum - a) / max(1e-6, b - a), 0, 1) ** 1.5


def isolate(h: int, w: int, cx: float, cy: float, rx: float, ry: float) -> np.ndarray:
    """Ellipse douce : 1 sur le démon, 0 sur le décor."""
    yy = np.linspace(0, 1, h)[:, None]
    xx = np.linspace(0, 1, w)[None, :]
    r = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    return np.clip((1.05 - r) / 0.3, 0, 1) ** 2


def edges(h: int, w: int) -> np.ndarray:
    """Le bas se fond dans l'écran, les bords s'adoucissent."""
    yy = np.linspace(0, 1, h)[:, None]
    xx = np.linspace(0, 1, w)[None, :]
    ramp = lambda v, e: np.clip(v / e, 0, 1) ** 1.4
    return ramp(1 - yy, 0.25) * ramp(yy, 0.04) * ramp(xx, 0.04) * ramp(1 - xx, 0.04)


def save(alpha: np.ndarray, path: str) -> None:
    rgba = np.zeros(alpha.shape + (4,), dtype=np.uint8)
    rgba[..., 3] = np.round(np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(path, "WEBP", quality=82, method=6)


def main(src: str) -> None:
    here = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.join(here, "..", "assets", "doom")
    os.makedirs(out_dir, exist_ok=True)
    for name, original, frame, box, ellipse, low in JOBS:
        im = crop(Image.open(os.path.join(src, original)).convert("RGB"), frame, *box)
        h, w = im.size[1], im.size[0]
        mask = isolate(h, w, *ellipse) * edges(h, w)
        demon = light(im, low) * mask * CEILING
        # Halo : la masse claire du démon, élargie, éteinte là où le démon est déjà clair.
        mass = blur(demon, 28)
        aura = np.clip(mass / max(1e-6, mass.max()), 0, 1) ** 2 * (1 - demon) * 0.35 * edges(h, w)
        save(demon, os.path.join(out_dir, f"{name}.webp"))
        save(aura, os.path.join(out_dir, f"{name}-lueur.webp"))
        print(f"doom/{name}.webp  {w}×{h}")


if __name__ == "__main__":
    main(sys.argv[1])
