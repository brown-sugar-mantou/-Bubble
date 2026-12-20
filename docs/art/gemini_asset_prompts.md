# 彈珠台美術重製：素材清單＋Gemini 提示詞

方針：**元件全部關卡共用一套**＋**先做一個地板主題（沙灘海灣）**。
風格目標：微縮模型（diorama）感、低飽和大地色、霧面材質、柔和光影。

---

## 一、生圖流程（照這個順序做）

1. **先做「風格標準圖」**：第一張先生「海濱漁夫小屋」（hole_bottom_basic）。多生幾次，挑一張最滿意的傳給我確認。
2. **之後每一張都附上這張標準圖**，並加一句：
   `Match the exact art style, lighting, palette and camera angle of the attached reference image.`
3. 每張提示詞 = **【共用風格段】＋【該素材的描述段】**。風格段不要改字，才能保持一致。
4. 背景一律用**純色**（預設純綠 `#00FF00`）。物件本身有綠色時，改用純洋紅 `#FF00FF`。去背由我處理。
5. 一張圖只放**一個物件**，物件置中，四周留約 10% 空白，不要畫陰影以外的地面。
6. 不需要你自己縮圖或轉檔。原圖直接傳給我，我會去背、裁切、統一尺寸、轉成 WebP。

> 不要在提示詞裡寫任何其他遊戲的名稱，只用下面這些一般的風格描述。

---

## 二、共用風格段（每張都貼在最前面）

```
Stylized miniature diorama game asset, hand-crafted tabletop model look,
soft matte materials (painted wood, clay, sand, weathered brass),
muted earthy palette with gentle seaside accents (sand beige, driftwood brown,
sea-glass teal, faded coral), soft warm key light from the upper left,
subtle ambient occlusion, gentle soft shadow directly under the object,
clean readable silhouette, no outlines, no text, no logos, no UI,
single object centered, isolated on a perfectly flat solid #00FF00 background,
no gradient, no floor, no scenery.
```

**角度段**（依素材類型附加一段）

- **A｜立牌類**（結算洞建築、中段洞地標、機關）：
  `Three-quarter view seen from slightly above (about 35 degrees), front facing the camera.`
- **B｜俯視小物**（彈珠、釘子）：
  `Viewed from above at about 60 degrees, almost top-down, compact round shape.`
- **C｜地板**：見第五節，另外有完整提示詞。

---

## 三、素材清單（共 25 張）

| # | 檔名 | 中文名 | 類型 | 比例 | 交付尺寸 |
|---|---|---|---|---|---|
| 1 | hole_bottom_basic | 海濱漁夫小屋（**標準圖**） | A | 1:1 | 256² |
| 2 | hole_bottom_basic_alt | 漁夫小屋（變體） | A | 1:1 | 256² |
| 3 | hole_bottom_capacitor | 風車水晶儲能塔 | A | 1:1 | 256² |
| 4 | hole_bottom_fever | 星象觀測狂熱屋 | A | 1:1 | 256² |
| 5 | hole_bottom_gold | 黃金沙堡燈塔 | A | 1:1 | 256² |
| 6 | hole_bottom_bomb_feed | 海盜火藥工坊 | A | 1:1 | 256² |
| 7 | hole_mid_score | 古銅沙灘許願井 | A | 1:1 | 256² |
| 8 | hole_mid_shell_jackpot | 海盜寶箱大獎洞 | A | 1:1 | 256² |
| 9 | hole_mid_ammo | 瓶中信氣泡浮標 | A | 1:1 | 256² |
| 10 | hole_mid_split | 珍珠干貝分流洞 | A | 1:1 | 256² |
| 11 | hole_mid_portal | 潮汐符文傳送井 | A | 1:1 | 256² |
| 12 | hole_mid_cannon | 古銅海盜小砲台 | A | 1:1 | 256² |
| 13 | gadget_crystal_ramp | 古銅木質海堤擋板 | A | 16:9 | 320×142 |
| 14 | gadget_rainbow_arch | 船錨水彩彩虹拱門 | A | 1:1 | 256² |
| 15 | gadget_soda_vortex | 海浪墨線大漩渦 | B | 1:1 | 256² |
| 16 | gadget_coin_wheel | 復古木製古銅水車 | A | 1:1 | 256² |
| 17 | peg_shell | 貝殼釘 | B | 1:1 | 192² |
| 18 | peg_coral | 珊瑚釘 | B | 1:1 | 192² |
| 19 | ball_soda | 海玻璃蘇打珠 | B | 1:1 | 192² |
| 20 | ball_gold | 鍛造古銅金珠 | B | 1:1 | 192² |
| 21 | ball_aqua | 白沫海浪瀑布珠 | B | 1:1 | 192² |
| 22 | ball_bomb | 黑鐵金星爆裂珠 | B | 1:1 | 192² |
| 23 | ball_rainbow | 粉彩稜鏡充能珠 | B | 1:1 | 192² |
| 24 | ball_starfish | 琥珀海星大獎珠 | B | 1:1 | 192² |
| 25 | floor_beach | 地板・沙灘海灣 | C | 9:16 | 1024×1966 |

**建議的生圖順序**
1. 第 1 張（標準圖）
2. 第 25 張（地板）：這兩張一起看，最能判斷整體風格。
3. 第 2–6 張
4. 第 7–12 張
5. 第 13–16 張
6. 第 17–24 張

---

## 四、各素材描述段（接在「共用風格段＋角度段」後面）

> 重要：洞口本身是遊戲用 3D 挖出來的，**圖上不要畫洞**。結算洞建築要畫出「正面有開口、球可以滾進去的入口」。中段洞則畫成「站在洞邊後方的小地標」。

### 結算洞建築（1–6）
每張都加這句：
`A small building whose front has a wide open arched entrance at ground level, as if a ball could roll inside.`

1. **hole_bottom_basic**
   `A cozy fisherman's hut made of weathered driftwood planks, a small tiled roof, a coil of rope and a tiny fishing net hanging by the door, a lantern by the entrance.`
2. **hole_bottom_basic_alt**
   `The same fisherman's hut as the reference, but a variant: different roof color (faded teal), a small wooden crate and a fishing rod leaning on the wall.`
3. **hole_bottom_capacitor**
   `A small stone tower with a wooden windmill on top, a glowing pale-cyan crystal embedded in the front wall, brass fittings.`
4. **hole_bottom_fever**
   `A round stargazing observatory hut with a brass telescope poking out of a domed roof, a few painted star symbols on the walls, warm lamplight.`
5. **hole_bottom_gold**
   `A sandcastle with a small lighthouse tower, decorated with seashells and a little golden flag, sand texture, a golden lamp on top.`
6. **hole_bottom_bomb_feed**
   `A pirate gunpowder workshop: a small timber shed with stacked barrels, a black iron cannonball pile beside it, a skull-free simple pirate flag.`

### 中段洞地標（7–12）
每張都加這句：
`A small landmark that stands at the back edge of a round hole; the object is wide and low, open at the bottom front where the hole would be; do not draw the hole itself.`

7. **hole_mid_score**: `A tiny brass-rimmed wishing well frame with a little wooden roof and a bucket, sand around its base.`
8. **hole_mid_shell_jackpot**: `An open pirate treasure chest overflowing with a few gold coins and pearls, weathered wood with brass bands.`
9. **hole_mid_ammo**: `A message-in-a-bottle half buried in sand next to a small floating buoy, with a few bubbles.`
10. **hole_mid_split**: `A large open scallop shell with a glowing pearl, pastel pink-cream shell.`
11. **hole_mid_portal**: `A ring of carved stone slabs with glowing teal tide runes, a swirl of water motif.`
12. **hole_mid_cannon**: `A small brass pirate cannon on a wooden carriage, pointing upward and forward.`

### 機關（13–16）
13. **gadget_crystal_ramp**（**比例 16:9，橫長**）
    `A long low seawall barrier made of wooden planks with brass caps, seen from the side at a three-quarter angle, horizontal and straight, about five times wider than tall.`
14. **gadget_rainbow_arch**
    `A small arch shaped like a ship anchor with a soft watercolor-style pastel rainbow band across it, standing upright.`
15. **gadget_soda_vortex**（角度用 B）
    `A circular swirling water vortex in sea-glass teal with white foam lines spiraling into the center, flat on the ground, seen from above.`
16. **gadget_coin_wheel**
    `A vintage wooden water wheel with brass hub and small paddles, standing upright, a few water droplets.`

### 釘子（17–18，角度用 B）
17. **peg_shell**: `A single small spiral seashell, cream and coral colored, compact and round.`
18. **peg_coral**: `A small rounded coral knob, faded coral pink, compact and round.`

### 彈珠（19–24，角度用 B）
每張都加這句：
`A single small glossy marble ball, perfectly round, filling about 80% of the frame, with a soft highlight at upper left.`

19. **ball_soda**: `Translucent sea-glass blue with tiny fizzy bubbles inside.`
20. **ball_gold**: `Forged antique brass-gold metal with subtle hammered texture.`
21. **ball_aqua**: `Deep aqua with swirling white sea-foam patterns.`
22. **ball_bomb**: `Black iron sphere with a small gold star emblem and a short fuse on top.`
23. **ball_rainbow**: `Pastel prism glass refracting soft rainbow colors.`
24. **ball_starfish**: `Warm amber glass with a small starfish embedded inside.`

---

## 五、地板（第 25 張）：完整提示詞

地板的規則跟其他素材不同：
- 洞口和機關都能自由擺放，所以**中間 80% 的面積只能是平坦紋理**（沙、細碎石、淺淺的潮痕），不能畫石頭、水池、建築或植物。
- 地形起伏、植物、岩石只能出現在**左右兩側的窄邊**。
- 底部的「漏球溝」由程式畫，圖上不用畫。

```
Top-down orthographic texture of a miniature diorama beach terrain,
viewed perfectly from directly above, no perspective, no horizon, no sky,
portrait aspect ratio 9:16.
The central 80% is a calm, flat, evenly lit surface of fine warm sand
with very subtle ripples and faint damp tide marks, low contrast,
no objects, no rocks, no plants, no water pools, no buildings in the center.
Only along the far left and right edges: thin strips of low-poly faceted rocks,
small tufts of muted grass and a few pebbles.
Muted earthy palette (sand beige, soft ochre, hints of sea-glass teal at the edges),
soft matte materials, gentle even lighting from the upper left,
hand-crafted tabletop model look, no text, no logos, no UI.
```

如果生出來中間還是有東西，可以補一句：
`Keep the middle completely empty and uniform, like a blank game board surface.`

---

## 六、交件方式

- 直接把 Gemini 生出來的原圖傳給我，檔名用上表的檔名（例如 `hole_bottom_basic.png`）。
- 一次傳一批就好，例如「標準圖＋地板」。我接進遊戲後截圖給你，確認沒問題再生下一批。
