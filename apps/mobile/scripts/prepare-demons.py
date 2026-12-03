#!/usr/bin/env python3
"""Prépare les démons de la direction artistique Doom (docs/DA_DOOM_RAVEN.md).

Source : les gravures de Louis Le Breton pour le « Dictionnaire infernal » de Collin de Plancy (1863),
domaine public (Wikimedia Commons). Chaque démon sort en deux calques « une couleur » (noir + transparence) :

- `<nom>.webp` : l'ossature. Le trait est aminci puis passé en négatif : sur le fond acier, teinté au blanc
  du texte, il ressort comme un squelette sur une radiographie ;
- `<nom>-lueur.webp` : la lueur. Un halo autour de la silhouette et des yeux braqués, teintés au rouge du thème.

Le démon est posé à droite d'un cadre large (le titre de l'écran occupe la gauche), ou au centre d'un carré.

Usage : python3 scripts/prepare-demons.py <dossier_des_originaux>
Dépend de Pillow et numpy.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None

# nom, original, cadrage (x0, y0, x1, y1 en fractions), cadre ("large" 1440 × 880 ou "carre" 900 × 900),
# amincissement du trait (0 = aucun, 3 = un pixel : pour les bois très noirs),
# yeux (x, y en fractions du cadrage, rayon en fraction de la hauteur du démon).
JOBS = [
    ("bael", "bael.png", (0.0, 0.0, 1.0, 0.95), "large", 3, [(0.144, 0.385, 0.012), (0.45, 0.395, 0.010), (0.58, 0.395, 0.010), (0.80, 0.29, 0.016)]),
    ("abigor", "abigor.png", (0.0, 0.0, 1.0, 0.93), "large", 0, [(0.49, 0.195, 0.006), (0.525, 0.195, 0.006), (0.725, 0.415, 0.009)]),
    ("xaphan", "xaphan.png", (0.0, 0.0, 1.0, 0.95), "large", 0, [(0.535, 0.105, 0.011)]),
    ("ukobach", "ukobach.png", (0.0, 0.0, 1.0, 0.95), "large", 0, [(0.535, 0.16, 0.012)]),
    ("belzebuth", "belzebuth.jpg", (0.0, 0.0, 1.0, 0.90), "large", 0, [(0.82, 0.517, 0.03), (0.935, 0.49, 0.018)]),
    ("asmodee", "asmodee.png", (0.0, 0.0, 1.0, 0.92), "carre", 3, [(0.26, 0.19, 0.009), (0.43, 0.207, 0.008), (0.51, 0.207, 0.008), (0.68, 0.185, 0.008), (0.80, 0.592, 0.01)]),
]
FRAMES = {"large": (1440, 880), "carre": (900, 900)}


def blur(x: np.ndarray, r: float) -> np.ndarray:
    return np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255


def ink_of(im: Image.Image, thin: int) -> np.ndarray:
    """Quantité d'encre (0..1). `thin` amincit le trait pour alléger les aplats noirs."""
    if im.mode in ("RGBA", "LA", "P"):
        # Certains fichiers ont un fond transparent : on les pose sur du papier blanc.
        im = im.convert("RGBA")
        paper = Image.new("RGBA", im.size, (255, 255, 255, 255))
        im = Image.alpha_composite(paper, im)
    grey = im.convert("L")
    if thin:
        grey = grey.filter(ImageFilter.MaxFilter(thin))
    lum = np.asarray(grey, dtype=np.float32) / 255
    a, b = np.percentile(lum, 4), np.percentile(lum, 96)
    return 1 - np.clip((lum - a) / max(1e-6, b - a), 0, 1)


def fade(h: int, w: int, frame: str) -> np.ndarray:
    """Bords fondus : le démon sort de la nuit."""
    yy = np.linspace(0, 1, h)[:, None]
    xx = np.linspace(0, 1, w)[None, :]
    ramp = lambda v, e: np.clip(v / e, 0, 1) ** 1.4
    if frame == "carre":
        r = np.sqrt((xx - 0.5) ** 2 + (yy - 0.5) ** 2) / 0.5
        return np.clip((1 - r) / 0.3, 0, 1) ** 1.4
    return ramp(1 - yy, 0.28) * ramp(yy, 0.06) * ramp(xx, 0.22) * ramp(1 - xx, 0.04)


def place(layer: np.ndarray, frame: str) -> np.ndarray:
    """Pose le calque (hauteur = celle du cadre) à droite du cadre large, au centre du carré."""
    fw, fh = FRAMES[frame]
    out = np.zeros((fh, fw), dtype=np.float32)
    h, w = layer.shape
    x0 = fw - w if frame == "large" else (fw - w) // 2
    x0 = max(0, x0)
    out[:, x0:x0 + min(w, fw)] = layer[:, :min(w, fw)]
    return out


def save(alpha: np.ndarray, path: str) -> None:
    rgba = np.zeros(alpha.shape + (4,), dtype=np.uint8)
    rgba[..., 3] = np.round(np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(path, "WEBP", quality=82, method=6)


def main(src: str) -> None:
    here = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.join(here, "..", "assets", "doom")
    os.makedirs(out_dir, exist_ok=True)
    for name, original, box, frame, thin, eyes in JOBS:
        im = Image.open(os.path.join(src, original))
        w, h = im.size
        im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
        fh = FRAMES[frame][1]
        im = im.resize((round(im.width * fh / im.height), fh), Image.LANCZOS)
        ink = ink_of(im, thin)
        f = fade(*ink.shape, frame)
        # Exposant > 1 : les hachures fines du fond s'effacent, les traits francs restent.
        bone = ink ** 1.15 * f
        # Halo autour de la silhouette, pas dessous : il s'éteint là où le trait est dense.
        mass = blur(ink, 26)
        aura = np.clip(mass / max(1e-6, mass.max()) * 1.2, 0, 1) ** 1.6 * (1 - blur(ink, 2) * 0.9) * 0.55
        if eyes:
            m = Image.new("L", (ink.shape[1], ink.shape[0]), 0)
            d = ImageDraw.Draw(m)
            for ex, ey, er in eyes:
                cx, cy, r = ex * ink.shape[1], ey * ink.shape[0], er * ink.shape[0]
                d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
            core = np.asarray(m, dtype=np.float32) / 255
            aura = np.maximum(aura, np.maximum(core, blur(core, 10) * 1.6))
        aura = aura * f
        save(place(bone, frame), os.path.join(out_dir, f"{name}.webp"))
        save(place(np.clip(aura, 0, 1), frame), os.path.join(out_dir, f"{name}-lueur.webp"))
        print(f"doom/{name}.webp  {FRAMES[frame][0]}×{FRAMES[frame][1]}")


if __name__ == "__main__":
    main(sys.argv[1])
