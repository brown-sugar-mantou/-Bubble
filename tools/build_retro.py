#!/usr/bin/env python3
"""傳統彈珠台美術：Gemini 原圖（純色背景）→ 去背、裁切、縮小 → assets/sliced/retro/*.webp，檔名跟海洋版相同。
用法：python3 tools/build_retro.py <原圖資料夾> <算好的 floor_beach.png 和 part_flip.png 所在資料夾>
桌面和導流板由 docs/art/ui3d/render_retro.html 產生（弧線要對準洞口、導流板要跟碰撞形狀一樣寬）。"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage
SRC, GEN = sys.argv[1:3]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets/sliced/retro')
os.makedirs(OUT, exist_ok=True)

def key(name, magenta=False):
    a = np.asarray(Image.open(f'{SRC}/retro_{name}.png').convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = np.minimum(r, b) - g if magenta else g - np.maximum(r, b)
    al = 1 - np.clip((k - 14) / 90, 0, 1)
    if magenta: r2, b2 = np.minimum(r, g + 14), np.minimum(b, np.maximum(g + 14, b - np.maximum(k, 0))); a = np.dstack([np.where(k > 14, r2, r), g, np.where(k > 14, b2, b)])
    else: a = np.dstack([r, np.minimum(g, np.maximum(r, b) + 6), b])
    lab, n = ndimage.label(al > .5)                       # 只留最大的一塊，去掉雜點
    keep = np.argmax(ndimage.sum(al > .5, lab, range(1, n + 1))) + 1
    al = al * ndimage.binary_dilation(lab == keep, iterations=2)
    ys, xs = np.where(al > .5)
    im = Image.fromarray(np.dstack([a, al * 255]).round().astype('uint8'), 'RGBA')
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

def save(im, name, size=None, pad=0):
    if pad:                                               # 置中放進正方形，四周留白
        s = round(max(im.size) * (1 + pad)); c = Image.new('RGBA', (s, s)); c.paste(im, ((s - im.width) // 2, (s - im.height) // 2)); im = c
    if size: im = im.resize(size, Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=88, alpha_quality=95, method=6); print(name, im.size)

for h in ['p100', 'p300', 'ammo', 'double', 'bomb', 'dragon']: save(key('hole_' + h, h in ('ammo', 'double')), 'hole_' + h, (200, 155))
save(key('nail'), 'peg_shell', (256, 256), .04)
save(key('ball'), 'ball_soda', (256, 256), .07)
save(key('launcher_base'), 'launcher_base', (240, 240))
b = key('launcher_barrel'); save(b.crop((0, 0, b.width, round(b.height * .76))), 'launcher_barrel', (120, round(120 * b.height * .76 / b.width)))   # 握把藏在底座下，裁掉
for n, w in [('bumper', 150), ('magnet', 150), ('gem', 100), ('spinner', 240), ('vortex', 140)]:
    p = key(n, n == 'gem'); save(p, 'part_' + n, (w, round(w * p.height / p.width)))
save(Image.open(f'{GEN}/part_flip.png'), 'part_flip', (240, 49))
save(Image.open(f'{GEN}/floor_beach.png').convert('RGB'), 'floor_beach', (1024, 2048))
save(Image.new('RGBA', (8, 8)), 'top_lagoon')             # 綠色漆面已經畫在桌面上，這層留空
# 外框：重排成跟海洋版一樣的切片位置（draw.js 的 F() 座標）
f = Image.open(f'{SRC}/retro_frame.png').convert('RGB'); W, H = f.size; o = Image.new('RGBA', (702, 1247))
put = lambda box, xy, size: o.paste(f.crop(box).resize(size, Image.LANCZOS).convert('RGBA'), xy)
put((14, 200, 135, 1140), (0, 128), (101, 991)); put((W - 135, 200, W - 14, 1140), (601, 128), (101, 991))
put((130, 14, 620, 137), (127, 0), (448, 101)); put((130, H - 137, 620, H - 14), (127, 1146), (448, 101))
for x, y, bx in [(0, 0, (14, 13, 106, 105)), (575, 0, (W - 106, 13, W - 14, 105)), (0, 1119, (14, H - 105, 106, H - 13)), (575, 1119, (W - 106, H - 105, W - 14, H - 13))]: put(bx, (x, y), (127, 128))
save(o, 'frame_cabinet')
