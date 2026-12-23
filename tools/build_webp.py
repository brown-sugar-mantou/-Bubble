#!/usr/bin/env python3
"""把 assets/ 裡的 PNG / JPG 美術轉成 WebP（遊戲實際載入的是 .webp）。

美術更新流程：把新的 PNG/JPG 用原本的檔名放進 assets/ 對應資料夾，然後執行
    python3 tools/build_webp.py
會產生同名 .webp 並刪除原檔（KEEP_ORIGINAL 內的檔案除外）。可重複執行。

品質：有透明度的圖 quality=85、alpha_quality=95；背景 JPG quality=85。
放大兩倍比對與原圖看不出差異，檔案約為原本的 1/4。
"""
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")

# 這些檔案除了 .webp 之外還要保留原檔：網頁圖示與 iOS 主畫面圖示必須是 PNG
KEEP_ORIGINAL = {
    "assets/sliced/bubbles/bubble_rainbow.png",
}


def convert(path):
    rel = os.path.relpath(path, ROOT).replace(os.sep, "/")
    out = os.path.splitext(path)[0] + ".webp"
    im = Image.open(path)
    has_alpha = im.mode in ("RGBA", "LA", "P") and (im.mode != "P" or "transparency" in im.info)
    if has_alpha:
        im.convert("RGBA").save(out, "WEBP", quality=85, alpha_quality=95, method=6)
    else:
        im.convert("RGB").save(out, "WEBP", quality=85, method=6)
    before, after = os.path.getsize(path), os.path.getsize(out)
    if rel not in KEEP_ORIGINAL:
        os.remove(path)
    return before, after


def main():
    total_before = total_after = count = 0
    for dirpath, _, names in os.walk(ASSETS):
        for name in sorted(names):
            if not name.lower().endswith((".png", ".jpg", ".jpeg")):
                continue
            path = os.path.join(dirpath, name)
            rel = os.path.relpath(path, ROOT).replace(os.sep, "/")
            webp = os.path.splitext(path)[0] + ".webp"
            # 保留原檔的圖示：.webp 比原檔新就跳過，避免每次重轉
            if rel in KEEP_ORIGINAL and os.path.exists(webp) and os.path.getmtime(webp) >= os.path.getmtime(path):
                continue
            b, a = convert(path)
            total_before += b
            total_after += a
            count += 1
    if count == 0:
        print("沒有需要轉換的圖片。")
        return 0
    print(f"轉換 {count} 張：{total_before / 1048576:.1f}MB → {total_after / 1048576:.1f}MB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
