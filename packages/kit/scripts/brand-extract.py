#!/usr/bin/env python
"""Reproducible logo extraction (TASK-016). Source: public/brand/source/UncodeDev.png (never modified).
Outputs in public/brand/: mark.png, mark-noring.png, wordmark.png, lockup.png (transparent, glow kept).
Also writes .cache/brand-check.png (contact sheet; not in git).   python packages/kit/scripts/brand-extract.py
Method: "unscreen" â€” alpha = max channel (after a small black floor), colour = rgb / alpha (un-premultiplied), so the glow
fades out smoothly with no hard colour-key edge and no dark halo when composited on any background."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
BRAND = os.path.normpath(os.path.join(HERE, '..', 'public', 'brand'))
REPO = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
SRC = os.path.join(BRAND, 'source', 'UncodeDev.png')

img = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float64) / 255.0
H, W, _ = img.shape
bg = np.median(np.concatenate([img[:20, :20].reshape(-1, 3), img[-20:, -20:].reshape(-1, 3)]), axis=0)  # â‰ˆ #000007

# subtract the flat background, keep what is brighter than it
FLOOR = 0.012
sub = np.clip(img - bg, 0, 1)
a = sub.max(axis=2)
a = np.clip((a - FLOOR) / (1 - FLOOR), 0, 1)
# solids (a high) become fully opaque so the U / letters do not look see-through on light backgrounds; the faint glow (a < 0.2) is
# untouched. a' >= a keeps rgb' = sub / a' <= 1, and over black the result is still exactly the source.
_s = np.clip((a - 0.2) / 0.4, 0, 1); _s = _s * _s * (3 - 2 * _s)
a_raw = a
a = a + (1 - a) * _s
# un-premultiply: colour that, composited at alpha a over black, reproduces the source
rgb = np.where(a[..., None] > 1e-4, sub / np.maximum(a[..., None], 1e-4), 0)
# (sub is relative to the flat background, so rgb' = sub / a')
rgb = np.clip(rgb, 0, 1)
# alpha boost for very faint glow so the ring keeps its soft light on a dark bg but vanishes on light ones smoothly
rgba = np.dstack([rgb, a])
full = Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA')

def bbox(mask):
    ys, xs = np.where(mask)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def square_crop(box, pad_frac):
    x0, y0, x1, y1 = box
    s = max(x1 - x0, y1 - y0)
    s = int(round(s * (1 + 2 * pad_frac)))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    l, t = int(round(cx - s / 2)), int(round(cy - s / 2))
    out = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    out.paste(full.crop((max(l, 0), max(t, 0), min(l + s, W), min(t + s, H))), (max(-l, 0), max(-t, 0)))
    return out

# regions: wordmark is the band below the mark (rows > ~820); the mark is everything above
SPLIT_Y = 826
A = a
mark_mask = A[:SPLIT_Y] > 0.03
word_mask = A[SPLIT_Y:] > 0.10
mx0, my0, mx1, my1 = bbox(mark_mask)
wx0, wy0, wx1, wy1 = bbox(word_mask)
wy0 += SPLIT_Y; wy1 += SPLIT_Y

full_all = full
full = Image.fromarray(np.where((np.arange(H) < SPLIT_Y)[:, None, None], np.asarray(full_all), 0).astype(np.uint8), 'RGBA')
mark = square_crop((mx0, my0, mx1, my1), 0.06)
full = full_all
mark.save(os.path.join(BRAND, 'mark.png'))

# no-ring: keep the U + </> only. The ring is thin (alpha low, far from the U); isolate by the largest bright component.
from collections import deque
def components_bright(thr):
    m = (A[:SPLIT_Y] > thr)
    lab = np.zeros(m.shape, np.int32); n = 0; sizes = {}
    for y, x in zip(*np.where(m)):
        if lab[y, x]: continue
        n += 1; q = deque([(y, x)]); lab[y, x] = n; c = 0
        while q:
            cy, cx = q.popleft(); c += 1
            for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < m.shape[0] and 0 <= nx < m.shape[1] and m[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = n; q.append((ny, nx))
        sizes[n] = c
    return lab, sizes
# the solid glyph: pixels above a high alpha threshold, biggest blob (the ring's hairline is < 0.45 alpha)
lab, sizes = components_bright(0.45)
big = max(sizes, key=sizes.get)
glyph = lab == big
# also the </> (separate blobs inside the U): blobs of reasonable size whose centre lies inside the glyph's bbox
gx0, gy0, gx1, gy1 = bbox(glyph)
code = np.zeros_like(glyph)
for k, sz in sizes.items():
    if k == big or sz < 150: continue
    ys, xs = np.where(lab == k)
    if gx0 < xs.mean() < gx1 and gy0 < ys.mean() < gy1: code |= lab == k
from PIL import ImageFilter
def soft(mask, grow, blur, gain):
    m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(grow)).filter(ImageFilter.GaussianBlur(blur))
    return np.clip(np.asarray(m).astype(np.float64) / 255.0 * gain, 0, 1)
def pad_full(m):
    out = np.zeros((H, W)); out[:m.shape[0]] = m; return out
kU = pad_full(soft(glyph, 31, 10, 1.6))
kC = pad_full(soft(code, 15, 5, 1.6))
kfull = np.clip(kU + kC, 0, 1)
kmask = kfull[:SPLIT_Y]
a2 = np.zeros((H, W)); a2[:SPLIT_Y] = A[:SPLIT_Y] * kmask
nr = Image.fromarray((np.dstack([rgb, a2]) * 255 + 0.5).astype(np.uint8), 'RGBA')
full_backup = full
full = nr
nx0, ny0, nx1, ny1 = bbox(a2 > 0.03)
mark_noring = square_crop((nx0, ny0, nx1, ny1), 0.06)
mark_noring.save(os.path.join(BRAND, 'mark-noring.png'))

# ring / u / code: the same canvas as mark.png, split by the masks — the intro sting draws the ring, fades in the U, then pops the </>
def layer(alpha_arr):
    full_l = Image.fromarray((np.dstack([rgb, alpha_arr]) * 255 + 0.5).astype(np.uint8), 'RGBA')
    full_l = Image.fromarray(np.where((np.arange(H) < SPLIT_Y)[:, None, None], np.asarray(full_l), 0).astype(np.uint8), 'RGBA')
    return full_l
layers = {'ring': a * (1 - kfull), 'u': a * np.clip(kfull - kC, 0, 1), 'code': a * kC}
extra = {}
for name, arr in layers.items():
    full = layer(arr); extra[name] = square_crop((mx0, my0, mx1, my1), 0.06); extra[name].save(os.path.join(BRAND, f'{name}.png'))
full = full_backup

pad = 14
word = full.crop((wx0 - pad, wy0 - pad, wx1 + pad, wy1 + pad))
word.save(os.path.join(BRAND, 'wordmark.png'))

# lockup: mark (with ring) above the wordmark, as in the source â€” tight crop of the whole logo
lock = full.crop((min(mx0, wx0) - pad, my0 - pad, max(mx1, wx1) + pad, wy1 + pad))
lock.save(os.path.join(BRAND, 'lockup.png'))

for n, im in (('mark', mark), ('ring', extra['ring']), ('u', extra['u']), ('code', extra['code']), ('mark-noring', mark_noring), ('wordmark', word), ('lockup', lock)):
    print(f'{n}.png {im.size[0]}x{im.size[1]}')

# â”€â”€ contact sheet â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
cache = os.path.join(REPO, '.cache'); os.makedirs(cache, exist_ok=True)
files = [('mark', mark), ('mark-noring', mark_noring), ('wordmark', word), ('lockup', lock)]
backs = [('#000000', (0, 0, 0)), ('abyss #071a1e', (7, 26, 30)), ('grey #808080', (128, 128, 128)), ('light #e6e6e6', (230, 230, 230))]
cell = 300
sheet = Image.new('RGB', (cell * len(files) + 150, cell * len(backs) + 30), (40, 40, 40))
d = ImageDraw.Draw(sheet)
for j, (bn, bc) in enumerate(backs):
    d.text((6, 30 + j * cell + cell // 2), bn, fill=(255, 255, 255))
    for i, (fn, im) in enumerate(files):
        tile = Image.new('RGB', (cell, cell), bc)
        t = im.copy(); t.thumbnail((cell - 20, cell - 20), Image.LANCZOS)
        tile.paste(t, ((cell - t.width) // 2, (cell - t.height) // 2), t)
        sheet.paste(tile, (150 + i * cell, 30 + j * cell))
        if j == 0: d.text((150 + i * cell + 6, 8), fn, fill=(255, 255, 255))
sheet.save(os.path.join(cache, 'brand-check.png'))
print('contact sheet -> .cache/brand-check.png')
