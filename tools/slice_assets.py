#!/usr/bin/env python3
"""
自動切圖腳本：將 -bubble 專案中的大圖精靈表（Sprite Sheets）
精準切分、去邊、對齊中心／腳底基準線，並輸出 assets/sliced/ 與 manifest.json。
"""
import os
import json
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_ROOT = os.path.join(ROOT, "assets", "sliced")


def ensure_dir(path):
    os.makedirs(path, exist_ok=True)


def trim_rgba(im, alpha_thresh=8, pad=4):
    arr = np.array(im)
    mask = arr[:, :, 3] > alpha_thresh
    if not mask.any():
        return im
    ys, xs = np.where(mask)
    y0, y1 = max(0, int(ys.min()) - pad), min(arr.shape[0], int(ys.max()) + 1 + pad)
    x0, x1 = max(0, int(xs.min()) - pad), min(arr.shape[1], int(xs.max()) + 1 + pad)
    return im.crop((x0, y0, x1, y1))


def place_on_canvas(im, canvas_size, anchor="center", bottom_margin=20, max_fit=None):
    w, h = im.size
    cw, ch = canvas_size
    if max_fit is not None:
        scale = min(max_fit[0] / w, max_fit[1] / h, 1.0)
        if scale < 1.0:
            im = im.resize((max(1, int(round(w * scale))), max(1, int(round(h * scale)))), Image.LANCZOS)
            w, h = im.size
    canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    if anchor == "center":
        px = (cw - w) // 2
        py = (ch - h) // 2
    elif anchor == "bottom":
        px = (cw - w) // 2
        py = ch - bottom_margin - h
    else:
        px, py = 0, 0
    canvas.paste(im, (px, py), im)
    return canvas


def find_grid_splits(im, rows, cols, alpha_thresh=10):
    arr = np.array(im)
    H, W = arr.shape[:2]
    alpha = (arr[:, :, 3] > alpha_thresh).astype(np.int32)
    row_proj = alpha.sum(axis=1)
    col_proj = alpha.sum(axis=0)

    y_cuts = [0]
    for r in range(1, rows):
        expected = int(H * r / rows)
        lo, hi = max(0, expected - H // (rows * 4)), min(H, expected + H // (rows * 4))
        window = row_proj[lo:hi]
        idxs = np.where(window == window.min())[0]
        y_cuts.append(lo + int(np.median(idxs)))
    y_cuts.append(H)

    x_cuts = [0]
    for c in range(1, cols):
        expected = int(W * c / cols)
        lo, hi = max(0, expected - W // (cols * 4)), min(W, expected + W // (cols * 4))
        window = col_proj[lo:hi]
        idxs = np.where(window == window.min())[0]
        x_cuts.append(lo + int(np.median(idxs)))
    x_cuts.append(W)
    return x_cuts, y_cuts


def extract_components(im, alpha_thresh=10, dilate_iters=4, min_area=500):
    arr = np.array(im)
    mask = arr[:, :, 3] > alpha_thresh
    mask_d = ndimage.binary_dilation(mask, iterations=dilate_iters) if dilate_iters > 0 else mask
    labeled, _ = ndimage.label(mask_d)
    slices = ndimage.find_objects(labeled)
    comps = []
    for i, sl in enumerate(slices):
        if sl is None:
            continue
        ys, xs = sl
        comp_mask = (labeled[ys, xs] == (i + 1)) & mask[ys, xs]
        area = int(comp_mask.sum())
        if area < min_area:
            continue
        yy, xx = np.where(comp_mask)
        y0, y1 = ys.start + int(yy.min()), ys.start + int(yy.max()) + 1
        x0, x1 = xs.start + int(xx.min()), xs.start + int(xx.max()) + 1
        # Mask out any neighboring pixels inside the rectangular crop
        crop_arr = arr[y0:y1, x0:x1].copy()
        local_keep = (labeled[y0:y1, x0:x1] == (i + 1))
        crop_arr[~local_keep, 3] = 0
        comps.append({
            "box": (x0, y0, x1, y1),
            "w": x1 - x0,
            "h": y1 - y0,
            "area": area,
            "img": Image.fromarray(crop_arr, "RGBA"),
        })
    return comps


def save_png(im, rel_path, manifest_list, meta=None):
    full_path = os.path.join(ROOT, rel_path)
    ensure_dir(os.path.dirname(full_path))
    im.save(full_path, "PNG")
    entry = {
        "path": rel_path.replace("\\", "/"),
        "width": im.size[0],
        "height": im.size[1],
    }
    if meta:
        entry.update(meta)
    manifest_list.append(entry)


def slice_bubbles(manifest):
    src = os.path.join(ROOT, "assets/bubbles/bubbles_jewel_3color_3x3.png")
    im = Image.open(src).convert("RGBA")
    comps = extract_components(im, alpha_thresh=8, dilate_iters=2, min_area=1000)
    comps.sort(key=lambda c: (c["box"][1] // 300, c["box"][0]))
    names = [
        ("bubble_red", "深寶石紅球"),
        ("bubble_yellow", "金琥珀黃球"),
        ("bubble_blue", "深鈷藍球"),
        ("bubble_bomb", "星芒炸彈球"),
        ("bubble_rainbow", "彩虹萬用球"),
        ("bubble_ice", "冰凍雪花球"),
        ("bubble_stone", "岩石阻礙球"),
        ("bubble_rescue_starfish", "救援海星球"),
        ("bubble_dye", "三色染色球"),
    ]
    assert len(comps) == 9, f"Expected 9 bubbles, got {len(comps)}"

    # Reference sphere size from regular bubbles (297px) -> scale to 176px on 256x256 canvas
    # so even the bomb fuse fits cleanly inside 256x256 with the sphere center at exact (128, 128)
    ref_diam = 297.0
    target_diam = 176.0
    scale = target_diam / ref_diam
    canvas_sz = 256

    manifest["bubbles"] = []
    for comp, (key, label) in zip(comps, names):
        c_im = comp["img"]
        nw = max(1, int(round(c_im.size[0] * scale)))
        nh = max(1, int(round(c_im.size[1] * scale)))
        resized = c_im.resize((nw, nh), Image.LANCZOS)
        canvas = Image.new("RGBA", (canvas_sz, canvas_sz), (0, 0, 0, 0))
        if key == "bubble_bomb":
            # Bomb sphere sits at bottom-left of its bounding box; align sphere center to (128, 128)
            sphere_r = int(round(target_diam / 2))
            px = (canvas_sz // 2) - sphere_r
            py = (canvas_sz // 2) + sphere_r - nh
        else:
            px = (canvas_sz - nw) // 2
            py = (canvas_sz - nh) // 2
        canvas.paste(resized, (px, py), resized)
        save_png(
            canvas,
            f"assets/sliced/bubbles/{key}.png",
            manifest["bubbles"],
            {"id": key, "label": label, "anchor": [0.5, 0.5], "sphereDiameter": int(target_diam)},
        )


def slice_characters(manifest):
    poses = [
        ("01_idle", "待機揮手"),
        ("02_aim", "專注瞄準"),
        ("03_shoot", "推球發射"),
        ("04_combo", "連擊歡呼"),
        ("05_fever", "Fever跳舞"),
        ("06_victory", "過關舉星"),
        ("07_run", "小碎步奔跑"),
        ("08_collect", "跑動接金幣"),
        ("09_danger", "危機流汗"),
    ]
    pets = [
        ("cat", "白貓", "assets/characters/cat_9poses.png"),
        ("shiba", "柴犬", "assets/characters/shiba_9poses.png"),
        ("rabbit", "垂耳兔", "assets/characters/rabbit_9poses.png"),
        ("hamster", "倉鼠", "assets/characters/hamster_9poses.png"),
    ]
    manifest["characters"] = {}
    for pet_id, pet_name, rel_src in pets:
        im = Image.open(os.path.join(ROOT, rel_src)).convert("RGBA")
        x_cuts, y_cuts = find_grid_splits(im, 3, 3)
        manifest["characters"][pet_id] = {"name": pet_name, "poses": []}
        idx = 0
        for r in range(3):
            for c in range(3):
                cell = im.crop((x_cuts[c], y_cuts[r], x_cuts[c + 1], y_cuts[r + 1]))
                trimmed = trim_rgba(cell, alpha_thresh=8, pad=4)
                # Bottom-align feet at y = 300 on 320x320 canvas
                canvas = place_on_canvas(trimmed, (320, 320), anchor="bottom", bottom_margin=20, max_fit=(288, 288))
                pose_id, pose_label = poses[idx]
                save_png(
                    canvas,
                    f"assets/sliced/characters/{pet_id}/{pose_id}.png",
                    manifest["characters"][pet_id]["poses"],
                    {"id": pose_id, "label": pose_label, "anchor": [0.5, 300 / 320]},
                )
                idx += 1


def slice_boss(manifest):
    src = os.path.join(ROOT, "assets/bosses/w1_boss_slime_king_2x2.png")
    im = Image.open(src).convert("RGBA")
    x_cuts, y_cuts = find_grid_splits(im, 2, 2)
    states = [
        ("w1_slime_01_idle", "得意待機"),
        ("w1_slime_02_hit", "被砸暈眩"),
        ("w1_slime_03_charge", "蓄力搗蛋"),
        ("w1_slime_04_cry", "破盾大哭"),
    ]
    manifest["bosses"] = []
    idx = 0
    for r in range(2):
        for c in range(2):
            cell = im.crop((x_cuts[c], y_cuts[r], x_cuts[c + 1], y_cuts[r + 1]))
            trimmed = trim_rgba(cell, alpha_thresh=8, pad=6)
            canvas = place_on_canvas(trimmed, (512, 512), anchor="bottom", bottom_margin=28, max_fit=(460, 460))
            sid, slabel = states[idx]
            save_png(
                canvas,
                f"assets/sliced/bosses/{sid}.png",
                manifest["bosses"],
                {"id": sid, "label": slabel, "anchor": [0.5, 484 / 512]},
            )
            idx += 1


def slice_launchers(manifest):
    manifest["launcher"] = {}
    for theme in ["light", "dark"]:
        src = os.path.join(ROOT, f"assets/ui/launcher_parts_{theme}.png")
        im = Image.open(src).convert("RGBA")
        comps = extract_components(im, alpha_thresh=10, dilate_iters=4, min_area=1000)
        comps.sort(key=lambda c: c["box"][0])  # Left = base, Right = barrel
        assert len(comps) == 2, f"Expected 2 launcher parts for {theme}, got {len(comps)}"
        base_img = trim_rgba(comps[0]["img"], pad=6)
        barrel_img = trim_rgba(comps[1]["img"], pad=6)
        items = []
        # Pivot ratios tuned to visual sphere/bracket centers
        base_pivot = [0.5, 0.34] if theme == "light" else [0.5, 0.25]
        barrel_pivot = [0.5, 0.62] if theme == "light" else [0.5, 0.64]
        save_png(base_img, f"assets/sliced/ui/launcher/launcher_base_{theme}.png", items, {"id": "base", "label": "發射台底座", "pivot": base_pivot})
        save_png(barrel_img, f"assets/sliced/ui/launcher/launcher_barrel_{theme}.png", items, {"id": "barrel", "label": "可旋轉砲管", "pivot": barrel_pivot})
        manifest["launcher"][theme] = items


def slice_ui_core(manifest):
    manifest["ui_core"] = {}
    for theme in ["light", "dark"]:
        src = os.path.join(ROOT, f"assets/ui/ui_core_kit_{theme}.png")
        im = Image.open(src).convert("RGBA")
        comps = extract_components(im, alpha_thresh=10, dilate_iters=3, min_area=500)
        assert len(comps) == 12, f"Expected 12 UI components for {theme}, got {len(comps)}"

        # Identify each component reliably by geometry & position
        # 1. Vertical 3-slot next holder: tall & narrow (h > 2 * w)
        next_slot = [c for c in comps if c["h"] > c["w"] * 1.8][0]
        rem = [c for c in comps if c is not next_slot]
        # 2. Top HUD bar: topmost wide bar (smallest y0 among wide bars)
        wide = sorted([c for c in rem if c["w"] > c["h"] * 1.5], key=lambda c: (c["box"][1], c["box"][0]))
        hud_bar = wide[0]
        # 3. Fever frame & fill: remaining 2 wide curved bars
        fever_pair = wide[1:]
        if theme == "light":
            # Left is frame, right is fill
            fever_pair.sort(key=lambda c: c["box"][0])
        else:
            # Top is frame, bottom is fill
            fever_pair.sort(key=lambda c: c["box"][1])
        fever_frame, fever_fill = fever_pair[0], fever_pair[1]

        # 4. Remaining 8 square-ish items: top row = 4 buttons, bottom row = 4 icons
        used = {id(next_slot), id(hud_bar), id(fever_frame), id(fever_fill)}
        squares = [c for c in comps if id(c) not in used]
        squares.sort(key=lambda c: c["box"][1])
        btn_row = sorted(squares[:4], key=lambda c: c["box"][0])
        icon_row = sorted(squares[4:], key=lambda c: c["box"][0])

        ordered = [
            ("hud_bar", "頂部狀態欄", hud_bar),
            ("fever_frame", "Fever 能量外框", fever_frame),
            ("fever_fill", "Fever 彩虹填充條", fever_fill),
            ("next_slot", "待發球槽（3格）", next_slot),
            ("btn_pause", "暫停按鈕", btn_row[0]),
            ("btn_replay", "重玩按鈕", btn_row[1]),
            ("btn_settings", "設定按鈕", btn_row[2]),
            ("btn_theme", "深淺切換鈕", btn_row[3]),
            ("icon_star_on", "亮金星星", icon_row[0]),
            ("icon_star_off", "空星星", icon_row[1]),
            ("icon_coin", "金幣圖示", icon_row[2]),
            ("icon_heart", "愛心圖示", icon_row[3]),
        ]
        manifest["ui_core"][theme] = []
        for cid, clabel, comp in ordered:
            c_im = trim_rgba(comp["img"], pad=4)
            save_png(c_im, f"assets/sliced/ui/core_{theme}/{cid}.png", manifest["ui_core"][theme], {"id": cid, "label": clabel})


def slice_panels(manifest):
    src = os.path.join(ROOT, "assets/ui/ui_panels_light_dark_2x2.png")
    im = Image.open(src).convert("RGBA")
    x_cuts, y_cuts = find_grid_splits(im, 2, 2)
    names = [
        ("panel_clear_light", "過關結算底板（淺色）"),
        ("panel_clear_dark", "過關結算底板（深色）"),
        ("panel_system_light", "天賦／圖鑑視窗（淺色）"),
        ("panel_system_dark", "天賦／圖鑑視窗（深色）"),
    ]
    manifest["panels"] = []
    idx = 0
    for r in range(2):
        for c in range(2):
            cell = im.crop((x_cuts[c], y_cuts[r], x_cuts[c + 1], y_cuts[r + 1]))
            trimmed = trim_rgba(cell, pad=6)
            pid, plabel = names[idx]
            save_png(trimmed, f"assets/sliced/ui/panels/{pid}.png", manifest["panels"], {"id": pid, "label": plabel})
            idx += 1


def slice_badges(manifest):
    src = os.path.join(ROOT, "assets/ui/ui_talent_badges_4x3.png")
    im = Image.open(src).convert("RGBA")
    x_cuts, y_cuts = find_grid_splits(im, 4, 3)
    names = [
        ("badge_bomb_1", "爆破流：炸彈生成"),
        ("badge_bomb_2", "爆破流：連鎖引爆"),
        ("badge_bomb_3", "爆破流：大範圍衝擊"),
        ("badge_laser_1", "雷射流：牆壁反彈"),
        ("badge_laser_2", "雷射流：閃電連鎖"),
        ("badge_laser_3", "雷射流：穿透光束"),
        ("badge_avalanche_1", "雪崩流：雪崩瀑布"),
        ("badge_avalanche_2", "雪崩流：落地衝擊"),
        ("badge_avalanche_3", "雪崩流：掉落變金幣"),
        ("badge_fever_1", "狂熱流：Fever 加速"),
        ("badge_fever_2", "狂熱流：時間延長"),
        ("badge_fever_3", "狂熱流：狂熱炸彈雨"),
    ]
    manifest["badges"] = []
    idx = 0
    for r in range(4):
        for c in range(3):
            cell = im.crop((x_cuts[c], y_cuts[r], x_cuts[c + 1], y_cuts[r + 1]))
            trimmed = trim_rgba(cell, pad=4)
            canvas = place_on_canvas(trimmed, (256, 256), anchor="center", max_fit=(236, 236))
            bid, blabel = names[idx]
            save_png(canvas, f"assets/sliced/ui/badges/{bid}.png", manifest["badges"], {"id": bid, "label": blabel})
            idx += 1


def slice_vfx(manifest):
    src = os.path.join(ROOT, "assets/vfx/vfx_particles_3x3.png")
    im = Image.open(src).convert("RGBA")
    x_cuts, y_cuts = find_grid_splits(im, 3, 3)
    names = [
        ("vfx_pop_splash", "泡泡爆裂水花"),
        ("vfx_bomb_boom", "炸彈爆炸火花"),
        ("vfx_lightning", "電擊閃電光束"),
        ("vfx_star_burst", "金色星星閃光"),
        ("vfx_rainbow_ring", "彩虹擴散光環"),
        ("vfx_confetti", "慶祝彩帶紙花"),
        ("vfx_ice_shatter", "冰晶碎裂特效"),
        ("vfx_coin_trail", "金幣飛行軌跡"),
        ("vfx_combo_hearts", "連擊愛心與音符"),
    ]
    manifest["vfx"] = []
    idx = 0
    for r in range(3):
        for c in range(3):
            cell = im.crop((x_cuts[c], y_cuts[r], x_cuts[c + 1], y_cuts[r + 1]))
            trimmed = trim_rgba(cell, pad=4)
            canvas = place_on_canvas(trimmed, (320, 320), anchor="center", max_fit=(296, 296))
            vid, vlabel = names[idx]
            save_png(canvas, f"assets/sliced/vfx/{vid}.png", manifest["vfx"], {"id": vid, "label": vlabel, "anchor": [0.5, 0.5]})
            idx += 1


def slice_logo(manifest):
    src = os.path.join(ROOT, "assets/ui/game_title_logo.png")
    im = Image.open(src).convert("RGBA")
    trimmed = trim_rgba(im, pad=12)
    manifest["logo"] = []
    save_png(trimmed, "assets/sliced/ui/game_title_logo.png", manifest["logo"], {"id": "game_title_logo", "label": "遊戲標題 Logo"})


def main():
    ensure_dir(OUT_ROOT)
    manifest = {
        "backgrounds": [
            {"id": "w1_light_normal", "label": "蘇打海灘（淺色一般）", "path": "assets/backgrounds/w1_soda_beach_light_normal.jpg"},
            {"id": "w1_light_fever", "label": "蘇打海灘（淺色 Fever）", "path": "assets/backgrounds/w1_soda_beach_light_fever.jpg"},
            {"id": "w1_dark_normal", "label": "星夜海灘（深色一般）", "path": "assets/backgrounds/w1_soda_beach_dark_normal.jpg"},
            {"id": "w1_dark_fever", "label": "極光星夜（深色 Fever）", "path": "assets/backgrounds/w1_soda_beach_dark_fever.jpg"},
        ],
        "maps": [
            {"id": "w1_map_light", "label": "小島地圖（淺色）", "path": "assets/maps/w1_island_map_light.jpg"},
            {"id": "w1_map_dark", "label": "小島地圖（深色）", "path": "assets/maps/w1_island_map_dark.jpg"},
        ],
    }
    slice_bubbles(manifest)
    slice_characters(manifest)
    slice_boss(manifest)
    slice_launchers(manifest)
    slice_ui_core(manifest)
    slice_panels(manifest)
    slice_badges(manifest)
    slice_vfx(manifest)
    slice_logo(manifest)

    manifest_path = os.path.join(OUT_ROOT, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"Done! Manifest written to {manifest_path}")


if __name__ == "__main__":
    main()
