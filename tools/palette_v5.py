#!/usr/bin/env python3
"""把程式碼裡舊的鮮豔色（Tailwind 系）換成 V5 柔和色系。可重複執行，已替換過的不會再變。

用法：python3 tools/palette_v5.py src/game/*.js index.html src/style.css src/pinball/*.js src/data.js
"""
import re,sys,collections
# 舊色 → V5 色。標 * 的為 V5 美術自己用過的同一組替換；其餘取最接近的 V5 色族
MAP = {
 # 黃／金
 'fde047':'ebd18a','fbbf24':'d9a441','f59e0b':'d9a441','d97706':'c98b3e','b45309':'8a5a18',
 'fef9c3':'f6e0a0','fef3c7':'f5dfa0',
 # 天藍／青
 '38bdf8':'75b3b8','0ea5e9':'5b9ea6','0284c7':'5d8d99','22d3ee':'6eb2ba','06b6d4':'6eb2ba',
 '7dd3fc':'b8dbd2','bae6fd':'b8dbd2','93c5fd':'a9cfd2','e0f2fe':'e4efe8','cffafe':'d6ece8',
 # 粉
 'f472b6':'d98ea0','ec4899':'d4736c','db2777':'b85f6b','fce7f3':'f4dfd2','fbcfe8':'f4dfd2',
 # 紅
 'ef4444':'d9736b','f87171':'d9736b','f43f5e':'cf7a7c','fb7185':'c97a74','fca5a5':'e8b0a6','9f1239':'8a3a32',
 # 橙
 'fb923c':'d97a4a','f97316':'d97745','ea580c':'c0643a','ffedd5':'f4dfd2','fff7ed':'fffaf0','8a3d0a':'6e2e1d',
 # 綠
 '34d399':'74a67d','10b981':'74a67d','22c55e':'74a67d','059669':'5e8f68','047857':'4d7a57',
 '6ee7b7':'a8cfa6','bbf7d0':'d3e6c8',
 # 紫／靛
 'a855f7':'9b7eb5','8b5cf6':'9b82b8','6366f1':'8b86b5',
 # 冷灰（slate）→ 暖灰
 '0f172a':'1e273d','0b132b':'1c334a','64748b':'a88751','475569':'6f6351','94a3b8':'b8b3a6',
 '9fb0cc':'b8b3a6','cbd5e1':'e8dcc8','e2e8f0':'f3ead8','f8fafc':'fffaf0',
}
def rgb(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))
RGB = {rgb(k):rgb(v) for k,v in MAP.items()}
files=sys.argv[1:]; stats=collections.Counter()
for f in files:
    s=open(f,encoding='utf8').read(); o=s
    def hx(m):
        k=m.group(1).lower()
        if k in MAP: stats['hex']+=1; v=MAP[k]; return '#'+(v.upper() if m.group(1).isupper() else v)
        return m.group(0)
    s=re.sub(r'#([0-9a-fA-F]{6})\b',hx,s)
    def rg(m):
        t=tuple(int(x) for x in m.group(2,3,4))
        if t in RGB: stats['rgba']+=1; n=RGB[t]; return f'{m.group(1)}({n[0]}, {n[1]}, {n[2]}'
        return m.group(0)
    s=re.sub(r'(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)',rg,s)
    if s!=o: open(f,'w',encoding='utf8').write(s); print('updated',f)
print(dict(stats))
