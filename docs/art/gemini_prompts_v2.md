# 新版美術：Gemini 提示詞（第 3 版，2026-12-22）

共 **63 張**，分 6 批。每一張都是**一整段完整的提示詞，整段複製貼上就能用**，不用再自己拼。

風格：高級手工微縮模型（像模型師做好、用微距鏡頭拍的），暖色海邊，光從左上來。

## 這一版改了什麼

- **每張都寫細**：主體和動作、材質和小細節、色碼、比例構圖、角度、光線、背景、要避開的東西。
- **統一畫風**：現在遊戲裡的彈珠、貝殼、沙灘是 3D 模型感，但泡泡和砲台是水彩描邊，放在一起不搭。這版統一成 3D 模型感，所以泡泡 5 張要重畫，並新增砲台 2 張。
- **洞口角度**：遊戲裡的洞是橢圓形（高度約是寬度的 65%），上一版寫成正圓，已改正。
- **導流板**：上一版寫成彎的，但遊戲裡是直的，已改正。
- **避免染色**：現在的金色彈珠下半部被綠色背景染綠了。這版每張都要求背景色不能反光到物件上，也依物件顏色重新選了背景色。
- **不畫影子**：影子改由程式畫，去背會更乾淨。

## 怎麼做

1. **附參考圖**：每次都附上遊戲現有的 `ball_soda`、`peg_shell`、`floor_beach`。**不要**附舊的泡泡、砲台、寵物圖，它們是舊畫風。第 1 批確認後，改附第 1 批的成品。
2. **複製整段提示詞**貼上，並在 Gemini 選好標示的比例。
3. **每張生 3～4 次**，挑最好的。先縮到很小看一眼，還認得出來才算好。
4. **原圖直接傳給我**，檔名照標題（例如 `boss_crab.png`）。去背、裁切、縮圖、轉檔都由我做。
5. **先做第 1 批 4 張**。我合成一張遊戲畫面給你看，確認風格後再做後面的。

## 清單

| 批次 | 內容 | 張數 | 哪個階段用 |
|---|---|---|---|
| **第 1 批（先做）** | 機台外框、淺水面、100 分洞、寄居蟹 Boss | 4 | 第 2 階段（2.5D） |
| 第 2 批 | 洞口 6 種、零件 6 種 | 12 | 第 2 階段 |
| 第 3 批 | 其他 9 隻 Boss | 9 | 第 2 階段 |
| 第 4 批 | 泡泡 5 種、泡泡機關 8 種、砲台 2 張 | 15 | 第 2 階段 |
| 第 5 批 | 小精靈 2 張、介面圖示 8 個、電腦版背景 1 張 | 11 | 第 2 階段 |
| 第 6 批（選做） | 寵物 4 隻 × 3 個動作 | 12 | 第 3 階段 |

---

## 第 1 批：定風格（4 張，先做這批）

這 4 張分別代表場景、水面、洞口、角色。風格確認後，其他圖都以它們為標準。

### 1. `frame_cabinet`：機台外框

比例 **9:16（直）**｜背景 **綠**

中間的開口會放遊戲畫面。直邊要保持素面，因為我會依手機螢幕長度拉長。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an empty portrait frame, the front bezel of a handcrafted seaside tabletop pinball cabinet. Only the frame itself, with a large empty rectangular opening.

MATERIALS AND DETAILS: four solid rails of honey-colored driftwood with fine natural grain, tiny knots and softly worn rounded edges, sealed with a satin varnish. A thin twisted natural rope is inlaid along the middle of each rail. An antique brass corner bracket wraps each of the four corners, with a hammered texture, two small round rivets and darker patina in the recesses. On each bracket sits one small ornament: a cream scallop shell on the top two, a faded coral starfish on the bottom two. The inner edge has a slim polished brass lip and then a beveled step down, so the frame clearly looks thick and raised above the board.

COLORS: honey wood #C98B3E, dark wood grain #7A5230, antique brass #B08D4C, rope cream #E9DCC0, coral accent #DF947E.

COMPOSITION: seen exactly from the front, perfectly straight and symmetrical, all edges parallel to the image borders. The frame touches all four image borders. The left and right rails are each 4% of the image width, the top rail is 4% and the bottom rail 6% of the image height. All ornaments stay inside the four corners. The long straight parts of the rails are plain and even, without any ornament, because they will be stretched.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. The inner bevel is bright on the bottom and right sides and shaded on the top and left sides.

BACKGROUND: the entire inner opening is one perfectly flat, uniform fill of #00FF00 (pure green), no gradient, no shadow, no glass, no reflection. The background color must not tint the wood or brass.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 2. `top_lagoon`：上方泡泡區的淺水面

比例 **1:1**｜背景 **不去背**

這張是滿版底圖，不用去背。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a calm shallow lagoon meeting a beach, used as a quiet game board background. It continues upward from the sandy beach floor in the attached reference.

MATERIALS AND DETAILS: crystal-clear shallow water like poured tinted resin over fine rippled sand, a delicate net of soft light caustics on the sand bed, barely visible long ripples on the surface. In the lowest 12% of the image the water thins out into damp sand and then dry sand, with one thin lace-like line of white foam running gently from left to right.

COLORS: pale sea-glass aqua #A9D3D0 at the top, slightly lighter #C4E0D8 in the middle, damp sand #CDB48A and dry sand #DCC7A0 at the bottom. Low saturation and low contrast.

IMPORTANT: colorful game bubbles will be drawn on top, so the whole picture must stay calm, even and light. No fish, shells, rocks, plants, boats, large waves or dark areas. No single spot may attract the eye.

CAMERA: orthographic view from directly above, no horizon, no sky, no perspective.

COMPOSITION: fills the whole square edge to edge, no border, no vignette. Brightness is the same on the left and right sides.

LIGHTING: soft, even, warm daylight from the upper left.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 3. `hole_p100`：100 分洞

比例 **1:1**｜背景 **綠**

出現次數最多，所以要最樸素，才襯得出其他洞的特別。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a basic scoring hole for a tabletop pinball board, the simplest and most common one. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, the well falls off to a very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is a smooth ring of pale sandstone with fine grain, tiny pores and softly worn edges, finished with a thin polished brass band along the inner edge. Four very small brass pins are set evenly into the stone.

COLORS: cream sandstone #E9DCC0, stone shading #C4AE86, antique brass #B08D4C, well #24170E.

IMPORTANT: The hole is only a rim and a dark well. No sand around it, no water inside.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 65% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. Keep all decorations low and flat on the rim, nothing tall and nothing rising above the back edge.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 4. `boss_crab`：第 1 章 Boss 寄居蟹

比例 **1:1**｜背景 **綠**

全部 10 隻 Boss 都以這隻的畫風為準。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. A grumpy little hermit crab captain peeking out of a big spiral shell. One claw is oversized and raised like a boxer, the other is tiny and rests on its hip. Slanted eyebrows, a small pout, two short eye stalks.

MATERIALS AND DETAILS: The shell has thick sculpted spiral ridges, small chips, a few barnacles and a tiny brass captain's anchor pinned on it. The crab body is smooth painted clay with subtle speckles, the claws have a satin sheen and tiny bumps along the edges. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: shell in cream #F1E4CB with faded coral stripes #DF947E, crab body warm terracotta #E07A5F, brass #B08D4C.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```


---

## 第 2 批：洞口 6 種＋零件 6 種（12 張）

洞口都附上 `hole_p100` 當參考，大小和角度才會一致。

### 5. `hole_p300`：300 分洞

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a precious high-score hole for a tabletop pinball board. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, the well falls off to a very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is solid polished gold shaped like a tightly braided rope, with crisp reflections and slightly darker gold in the grooves. Four round cream pearls are set flush into the rim at the front, back, left and right.

COLORS: rich gold #F2C14E, gold shading #A87420, pearl #F7EEDC, well #24170E.

IMPORTANT: The hole is only a rim and a dark well. No sand around it, no water inside.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 65% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. Keep all decorations low and flat on the rim, nothing tall and nothing rising above the back edge.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 6. `hole_ammo`：加泡泡洞

比例 **1:1**｜背景 **洋紅**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a bubble-refill hole for a tabletop pinball board. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, the well falls off to a very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is a ring of frosted sea glass, softly translucent at the edges but solid enough to hide the background, with many tiny air bubbles trapped inside. Five small round glass beads of different sizes sit on the rim like foam, and a slim silver band lines the inner edge.

COLORS: soft sky blue #9CC5E8, deeper blue #5F93BF, white highlights, silver #C9CED2, well #142330.

IMPORTANT: The hole is only a rim and a dark well. No sand around it, no water inside.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 65% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. Keep all decorations low and flat on the rim, nothing tall and nothing rising above the back edge.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 7. `hole_double`：加倍洞（分數 ×2）

比例 **1:1**｜背景 **洋紅**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a score-doubling hole for a tabletop pinball board. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, the well falls off to a very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is glazed ceramic with a fine crackle glaze and a slim brass inner band. Two identical small golden stars are inlaid side by side at the front center of the rim, showing the idea of double. A faint warm glow comes from deep inside the well.

COLORS: faded teal glaze #7EC4BC, darker teal in the cracks #4B8F88, brass #B08D4C, golden stars #F2C14E, warm glow #FFD98A.

IMPORTANT: The hole is only a rim and a dark well. No sand around it, no water inside.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 65% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. Keep all decorations low and flat on the rim, nothing tall and nothing rising above the back edge.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 8. `hole_bomb`：炸彈洞

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a bomb-loading hole for a tabletop pinball board. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, the well falls off to a very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is forged dark iron with subtle hammer marks and worn brighter edges, divided by six painted coral-red segments with slightly chipped paint and six domed rivets. A short braided fuse lies flat along the front of the rim with a tiny ember at its tip. A faint orange glow comes from deep inside.

COLORS: iron #3E3A38, worn iron edge #7C7570, coral red #E07A5F, ember orange #FF9A3C, well #1C0F0A.

IMPORTANT: The hole is only a rim and a dark well. No sand around it, no water inside.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 65% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. Keep all decorations low and flat on the rim, nothing tall and nothing rising above the back edge.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 9. `hole_dragon`：龍宮寶箱洞

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: the most luxurious treasure hole, a gift from an undersea palace. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, the well falls off to a very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is glossy vermilion lacquer with fine carved wave patterns filled with gold leaf, bordered by two slim gold bands with a small overlapping scale pattern. A lustrous pearl set in a gold clasp sits flat at the front center. The well is lined with gold, and soft golden light rises from the treasure deep inside with a few tiny glints.

COLORS: vermilion lacquer #C23B22, gold #E8B830, deep gold #9A6A14, pearl #F7EEDC, inner glow #FFD84A.

IMPORTANT: The hole is only a rim and a dark well. No sand around it, no water inside.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 65% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. Keep all decorations low and flat on the rim, nothing tall and nothing rising above the back edge.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 10. `hole_goldframe`：金色洞框（珍珠商店的裝飾）

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an elegant prestige version of the basic scoring hole. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, the well falls off to a very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is one smooth band of mirror-polished gold engraved with a delicate repeating scallop shell pattern, with a very thin bead-chain edge on the outside. Refined and simple, no gemstones.

COLORS: bright gold #FFD84A, warm gold #D9A02E, engraved lines #8A5E14, well #24170E.

IMPORTANT: The hole is only a rim and a dark well. No sand around it, no water inside.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 65% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. Keep all decorations low and flat on the rim, nothing tall and nothing rising above the back edge.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 11. `part_bumper`：彈簧墊

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a springy round bumper that bounces marbles away, inspired by a plump sea anemone.

MATERIALS AND DETAILS: A domed cushion of soft silicone rubber with a satin sheen, gently ribbed from the center outward, with a ring of short round stubby tentacle tips around the edge. It sits on a low coiled brass spring and a round brass base plate with four tiny screws. Looks squishy and ready to bounce.

COLORS: coral pink dome #EF8A9A, lighter tips #F9C6C9, antique brass #B08D4C, deep pink shading #B85A6C.

IMPORTANT: Low and wide, height about 75% of the width. Round and symmetrical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, empty margin on all sides, nothing cropped. Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 12. `part_magnet`：磁鐵

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a toy horseshoe magnet that pulls marbles toward it.

MATERIALS AND DETAILS: A thick rounded horseshoe standing upright with both tips pointing up. Enamel paint with tiny chips on the edges, brushed steel tips with clean borders, a copper wire coil wrapped neatly around the bottom of the curve, mounted on a small round driftwood base with visible grain.

COLORS: faded red enamel #C94B4B, brushed steel #C9CED2, copper #B87345, wood #B07A4A.

IMPORTANT: No lightning, no magnetic wave lines.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, empty margin on all sides, nothing cropped. Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 13. `part_gem`：計分寶石

比例 **1:1**｜背景 **洋紅**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a floating-style scoring gem that marbles can pass through.

MATERIALS AND DETAILS: One large brilliant-cut crystal shaped like a tall rhombus with crisp clean facets, a bright inner glow in its core, sharp small reflections on the facet edges, held at the lower tip by a tiny ornate gold claw. The crystal is richly colored and not see-through.

COLORS: aqua crystal #4FB8C4, light facets #BDEBEA, deep facets #2A7D8C, gold claw #E8B830.

IMPORTANT: Taller than wide, width about 75% of the height. Only one gem.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, empty margin on all sides, nothing cropped. Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 14. `part_vortex`：漩渦（珍珠道具）

比例 **1:1**｜背景 **綠**

程式會讓它旋轉，所以要正上方、正圓形。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a magical whirlpool disc that lies flat on the board and spins.

MATERIALS AND DETAILS: Glossy resin water frozen in motion: five smooth spiral arms turn clockwise into a small dark center, with thin pearly foam lines along each arm and a few tiny glitter specks. The outer edge is a clean circle with a thin ring of small pearls.

COLORS: violet #7B5CC4, lavender #B9A3E8, deep indigo center #2E1F5C, pearl white #F7F1FF.

IMPORTANT: It is a flat circular disc, not a sphere. The design must look correct when rotated around its center, so keep it evenly balanced.

CAMERA: orthographic view from directly above, zero perspective, zero tilt.

COMPOSITION: one single flat circular disc, exactly centered, diameter about 85% of the frame, a perfect circle, nothing cropped.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 15. `part_flip`：導流板

比例 **16:9（橫）**｜背景 **綠**

要完全筆直，因為遊戲裡的碰撞範圍是直的。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a straight wooden deflector bar that guides marbles to one side.

MATERIALS AND DETAILS: A straight plank with softly rounded ends, fine long wood grain, a lighter worn stripe along the middle where marbles have rolled, a slim brass strip along the upper edge, and one domed brass screw near each end.

COLORS: honey driftwood #B07A4A, light worn wood #E7C99B, dark grain #6B4A30, brass #B08D4C.

IMPORTANT: The bar is perfectly straight and even in thickness, about 6.5 times longer than it is thick. No bend, no curve, no taper.

CAMERA: orthographic view from directly above, zero perspective, zero tilt.

COMPOSITION: one single horizontal bar, exactly centered, perfectly level, filling about 90% of the frame width, nothing cropped.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 16. `part_spinner`：旋轉風車

比例 **16:9（橫）**｜背景 **綠**

程式會繞著正中央旋轉，所以左右要對稱。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a straight spinning paddle bar that flings marbles away.

MATERIALS AND DETAILS: A painted wooden bar with softly rounded ends, slightly worn paint showing wood on the edges, two cream stripes near each end, and a round layered brass hub with a small domed cap exactly in the center.

COLORS: warm yellow paint #E0A03C, cream stripes #F6EBD2, exposed wood #8A5E38, brass hub #B08D4C.

IMPORTANT: The bar is perfectly straight, about 6 times longer than it is thick, identical on the left and right halves. The hub is about 1.6 times as tall as the bar.

CAMERA: orthographic view from directly above, zero perspective, zero tilt.

COMPOSITION: one single horizontal bar, exactly centered, perfectly level, filling about 90% of the frame width, nothing cropped.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```


---

## 第 3 批：其他 9 隻 Boss（9 張）

都附上 `boss_crab` 當參考。越後面的章節越華麗、越有氣勢。

### 17. `boss_octopus`：第 2 章 章魚

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. A sneaky plump octopus with a big round head and six short curled tentacles. It winks with one eye and smirks, one tentacle holds up a small ink bottle like a trophy.

MATERIALS AND DETAILS: Smooth satin clay skin with soft round spots on the head, neat rows of tiny suction cups under the tentacles, a knitted striped sailor scarf with visible yarn, a glass ink bottle with a cork. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: orchid pink #C77DBA, light belly #F0CFE6, plum shading #8A4F80, scarf navy #3D5475 and cream.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 18. `boss_puffer`：第 3 章 河豚

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. A furious pufferfish blown up into an almost perfect ball. Puffed cheeks, tiny pursed mouth, tiny flapping fins and a short tail, wearing a small round brass monocle.

MATERIALS AND DETAILS: Velvety painted skin with freckles on the back, evenly spaced short cone-shaped spikes with rounded safe tips, thin ribbed fins with slightly lighter edges. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: sunny ochre #E8B84A, cream belly #FBF0D4, brown freckles #9A6B2A, brass #B08D4C.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 19. `boss_squid`：第 4 章 魷魚

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. A theatrical squid magician with a tall pointed mantle that looks like a hat. Two long tentacles are spread open in a showman pose, the short arms form a little skirt, one eyebrow is raised.

MATERIALS AND DETAILS: Pearly satin skin with a soft iridescent sheen, delicate speckles toward the tip, two small wing-like fins, a tiny velvet bow tie with a brass button, small round suction pads at the tentacle ends. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: salmon pink #E89A9A, pale pink #F9DAD5, deep rose #B0606A, burgundy velvet #7A2E3A.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 20. `boss_lobster`：第 5 章 龍蝦

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. A proud lobster knight standing upright. Both armored claws are raised in a guard stance, chest pushed out, confident stare, two long antennae sweeping back in elegant curves.

MATERIALS AND DETAILS: Segmented shell plates with a lacquered sheen and fine bumps, lighter edges on every plate, a small hammered brass knight helmet with an open visor and a short coral plume, a fan-shaped tail behind. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: deep coral red #D9553E, light edges #F2A08A, dark red shading #8E2C1E, brass #B08D4C.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 21. `boss_shark`：第 6 章 鯊魚

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. A chubby shark pirate standing on its tail with fins on its hips. A wide cheeky grin with small rounded triangular teeth, one eyebrow lowered, a large dorsal fin visible behind.

MATERIALS AND DETAILS: Smooth matte skin with very fine texture, a clean border between back and belly, three soft gill lines, a small stitched patch on one fin, a knotted fabric bandana with a faded dot pattern and frayed ends. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: slate blue #7A9BB5, cream belly #F3EEE2, dark blue shading #46647D, bandana faded red #C94B4B.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 22. `boss_turtle`：第 7 章 海龜

比例 **1:1**｜背景 **洋紅**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. An ancient sea turtle sage standing upright, leaning on a twisted driftwood staff. Heavy half-closed eyelids, a calm knowing smile and a small mossy beard.

MATERIALS AND DETAILS: A large domed shell with sculpted hexagonal plates, growth rings and carved spiral symbols, patches of soft velvet moss, a few barnacles and one small branching coral growing on top. Wrinkled leathery skin, a tiny shell lantern hangs from the staff. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: sage green #6FAE6A, moss #55803F, shell brown #8A6A42, cream belly #EFE3BF, warm lantern #FFD98A.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 23. `boss_croc`：第 8 章 鱷魚

比例 **1:1**｜背景 **洋紅**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. A stocky crocodile warlord standing with arms crossed. A broad short snout with a crooked smirk, two rounded teeth sticking out, a thick curled tail.

MATERIALS AND DETAILS: Sculpted bumpy scales on the back, smooth segmented belly plates, a wide leather belt with a big brass shell buckle and visible stitching, one brass shoulder guard with dents, a small crown made of white seashells and rope. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: olive green #5F8F4A, light belly #E3DDAE, dark green shading #35562B, leather #7A4A2A, brass #B08D4C.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 24. `boss_whale`：第 9 章 鯨魚

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. A massive round whale admiral, by far the heaviest looking boss. Tiny fins, a small lifted tail, calm confident half-smile, a short fountain of water rising from its blowhole like a feather.

MATERIALS AND DETAILS: Smooth satin skin with subtle star-like speckles, deep parallel grooves on the belly, water made of clear glossy resin with round droplets, a navy admiral hat with gold trim and a gold anchor, tiny gold epaulettes above the fins. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: deep ocean blue #4F7FB8, dark navy #27436B, cream belly #F1EBDC, gold #E8B830, water pale blue #CFE6F2.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 25. `boss_dragon`：第 10 章 海龍王（最終 Boss）

比例 **1:1**｜背景 **洋紅**

細節最多的一隻。縮小後看不清楚的話，請挑輪廓最簡單的那張。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original cute-but-mischievous sea creature boss, a chibi collectible figurine with an oversized head, a small body and stubby limbs. The Sea Dragon King, the final and most majestic boss, an original design. A serpentine dragon coiled into a compact spiral like a throne, chest raised, head held high, one front claw holding a large glowing pearl. Noble, powerful and slightly amused.

MATERIALS AND DETAILS: Hundreds of small overlapping scales with pearly iridescent edges, smooth segmented belly plates, translucent fin-like mane and whiskers flowing backward, branching antlers made of real coral, an ornate gold crown with scallop shells and pearls, thin gold bands on the tail, a short royal cape with embroidered waves. Big glossy resin eyes with one crisp highlight, visible fine brush strokes in the hand-painted finish.

COLORS: jade teal #3F9F8F, deep teal #1F5C58, pearl belly #F5EBD3, coral antlers #E58E73, gold #E8B830, pearl glow #FFF3C9.

IMPORTANT: Keep it charming and family friendly, never scary or gory. One character only, body turned slightly to the right, face looking at the camera.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```


---

## 第 4 批：泡泡 5 種＋泡泡機關 8 種＋砲台 2 張（15 張）

泡泡和砲台這次**改成要重畫**：現在的版本是水彩描邊風，跟 3D 感的彈珠、貝殼、沙灘放在一起不搭。先做 `bubble_red`，其他泡泡附上它當參考。

### 26. `bubble_red`：紅泡泡

比例 **1:1**｜背景 **綠**

三種顏色各有自己的圖案，色弱的玩家也分得出來。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a glossy bubble-shooter ball with a soft heart shape glowing inside it.

MATERIALS AND DETAILS: Thick candy-like glass that looks juicy and glossy, with a bright curved window highlight at the upper left, a small round highlight beside it, a soft lighter glow along the lower-right inner edge and three or four tiny air bubbles inside. In the center floats one simple rounded heart shape, slightly lighter than the glass, soft-edged and about 40% of the sphere width.

COLORS: coral red #E8705F, light glow #F9B5A3, deep edge #B5443A.

IMPORTANT: The glass is richly colored and NOT see-through: the background is never visible through it. No outline around the sphere.

CAMERA: orthographic straight-on view of a perfect sphere, so the outline is an exact circle, not an ellipse.

COMPOSITION: one single sphere, exactly centered, diameter about 85% of the frame, nothing cropped. Simple enough to be recognizable at 32 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 27. `bubble_blue`：藍泡泡

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a glossy bubble-shooter ball with a soft water-drop shape glowing inside it.

MATERIALS AND DETAILS: Thick candy-like glass that looks juicy and glossy, with a bright curved window highlight at the upper left, a small round highlight beside it, a soft lighter glow along the lower-right inner edge and three or four tiny air bubbles inside. In the center floats one simple rounded water-drop shape, slightly lighter than the glass, soft-edged and about 40% of the sphere width.

COLORS: ocean blue #4F9FD0, light glow #B5DFF2, deep edge #2A6594. Clearly blue, not green and not teal.

IMPORTANT: The glass is richly colored and NOT see-through: the background is never visible through it. No outline around the sphere.

CAMERA: orthographic straight-on view of a perfect sphere, so the outline is an exact circle, not an ellipse.

COMPOSITION: one single sphere, exactly centered, diameter about 85% of the frame, nothing cropped. Simple enough to be recognizable at 32 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 28. `bubble_yellow`：黃泡泡

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a glossy bubble-shooter ball with a soft star shape glowing inside it.

MATERIALS AND DETAILS: Thick candy-like glass that looks juicy and glossy, with a bright curved window highlight at the upper left, a small round highlight beside it, a soft lighter glow along the lower-right inner edge and three or four tiny air bubbles inside. In the center floats one simple rounded star shape, slightly lighter than the glass, soft-edged and about 40% of the sphere width.

COLORS: sunny yellow #F5BE45, light glow #FFE9A6, deep edge #C4841D.

IMPORTANT: The glass is richly colored and NOT see-through: the background is never visible through it. No outline around the sphere.

CAMERA: orthographic straight-on view of a perfect sphere, so the outline is an exact circle, not an ellipse.

COMPOSITION: one single sphere, exactly centered, diameter about 85% of the frame, nothing cropped. Simple enough to be recognizable at 32 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 29. `bubble_bomb`：炸彈泡泡

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a round cartoon-style bomb the same size as a bubble.

MATERIALS AND DETAILS: A heavy cast iron sphere with a fine sandblasted texture and soft satin reflections, one embossed gold star in the center, a slim brass collar at the top holding a very short curled rope fuse with a tiny bright spark.

COLORS: charcoal iron #3E3A38, soft gray highlights #8B8682, gold star #F2C14E, spark #FFB347.

IMPORTANT: The sphere is the main shape. The fuse is short and stays inside the frame.

CAMERA: orthographic straight-on view of a perfect sphere, so the outline is an exact circle, not an ellipse.

COMPOSITION: one single sphere, exactly centered, diameter about 85% of the frame, nothing cropped. Simple enough to be recognizable at 32 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 30. `bubble_rainbow`：彩虹泡泡

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a magical rainbow bubble that matches every color.

MATERIALS AND DETAILS: A pearly glass sphere with smooth swirling ribbons of color flowing around it like marbled soap film, a bright curved window highlight at the upper left, a soft white glow in the center and three tiny four-pointed sparkles.

COLORS: soft coral #F2A08A, warm yellow #FFDF8A, sky blue #9CC5E8, lavender #C5B0EA, pearl white. No green.

IMPORTANT: The glass is richly colored and NOT see-through: the background is never visible through it. No outline around the sphere.

CAMERA: orthographic straight-on view of a perfect sphere, so the outline is an exact circle, not an ellipse.

COMPOSITION: one single sphere, exactly centered, diameter about 85% of the frame, nothing cropped. Simple enough to be recognizable at 32 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 31. `gim_ice`：冰凍（疊在泡泡上）

比例 **1:1**｜背景 **洋紅**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a crust of ice wrapped around the edge of a bubble.

MATERIALS AND DETAILS: A thick irregular ring of frosted ice along the circle, wider at the upper left and at the bottom, made of chunky translucent-looking but solid ice with sharp small crystal clusters, white frost powder on top, fine cracks and two short icicles at the lower edge.

COLORS: pale ice blue #CFE8F5, white frost, deeper blue in the cracks #7FB2D6.

IMPORTANT: Do NOT draw the bubble itself. Draw only the decoration. The empty parts inside the circle must be pure background color, because a colored bubble will show through there. The open center is a clean area about 60% of the circle width.

CAMERA: orthographic straight-on view. This is a decoration layer that will be placed on top of a round bubble, so everything follows the outline of one large invisible circle.

COMPOSITION: the invisible circle is exactly centered with a diameter of about 85% of the frame. Every area not covered by the decoration is empty background color.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 32. `gim_chain`：鎖鏈（疊在泡泡上）

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: two chains locked across a bubble.

MATERIALS AND DETAILS: Two chains of chunky rounded links cross in an X from edge to edge of the circle, slightly curved as if wrapped around a ball. Dark iron with worn brighter edges and a little warm patina. A small heart-shaped antique brass padlock with a keyhole sits exactly where they cross.

COLORS: iron #5A5552, worn edges #A39C95, brass #B08D4C, keyhole #2A1C10.

IMPORTANT: Do NOT draw the bubble itself. Draw only the decoration. The empty parts inside the circle must be pure background color, because a colored bubble will show through there.

CAMERA: orthographic straight-on view. This is a decoration layer that will be placed on top of a round bubble, so everything follows the outline of one large invisible circle.

COMPOSITION: the invisible circle is exactly centered with a diameter of about 85% of the frame. Every area not covered by the decoration is empty background color.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 33. `gim_cham`：變色（疊在泡泡上）

比例 **1:1**｜背景 **洋紅**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a tiny baby chameleon hugging the top edge of a bubble, showing that the bubble changes color.

MATERIALS AND DETAILS: The chameleon lies curved along the upper edge of the circle, with a big round turret eye, a happy smile, tiny gripping feet and a tail curled into a neat spiral on the right side. Fine beaded skin texture with a smooth color change along its body.

COLORS: head leaf green #8CC26B, body turning to teal #5DB5A8, tail turning to yellow #F2C14E.

IMPORTANT: Do NOT draw the bubble itself. Draw only the decoration. The empty parts inside the circle must be pure background color, because a colored bubble will show through there. The chameleon covers only the top third of the circle.

CAMERA: orthographic straight-on view. This is a decoration layer that will be placed on top of a round bubble, so everything follows the outline of one large invisible circle.

COMPOSITION: the invisible circle is exactly centered with a diameter of about 85% of the frame. Every area not covered by the decoration is empty background color.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 34. `gim_grow`：增生（疊在泡泡上）

比例 **1:1**｜背景 **洋紅**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: little sea plants sprouting from the bottom edge of a bubble, showing that it will spread.

MATERIALS AND DETAILS: A cluster of five or six rounded seaweed leaves with soft center veins, two tiny coral branches and a few round buds about to open, growing upward and outward along the lower edge of the circle.

COLORS: seaweed green #7FA65A, dark green #4C7038, coral #E58E73, pale buds #F4E6B8.

IMPORTANT: Do NOT draw the bubble itself. Draw only the decoration. The empty parts inside the circle must be pure background color, because a colored bubble will show through there. The plants cover only the bottom third of the circle.

CAMERA: orthographic straight-on view. This is a decoration layer that will be placed on top of a round bubble, so everything follows the outline of one large invisible circle.

COMPOSITION: the invisible circle is exactly centered with a diameter of about 85% of the frame. Every area not covered by the decoration is empty background color.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 35. `gim_countdown`：倒數（疊在泡泡上）

比例 **1:1**｜背景 **綠**

數字由程式畫，所以錶面一定要空白。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a small timer badge attached to a bubble, showing that time is running out.

MATERIALS AND DETAILS: A round pocket-watch style badge with a polished brass case, a crown button on top and a completely blank cream enamel face. A very short burning fuse with a tiny spark curls out of its upper right side.

COLORS: brass #C79A4A, dark brass #7D5A22, cream face #FBF3DF, spark #FF9A3C.

IMPORTANT: Do NOT draw the bubble itself. Draw only the decoration. The empty parts inside the circle must be pure background color, because a colored bubble will show through there. The badge sits at the lower right of the circle and is about 45% of the circle width. The face must be blank: no numbers, no hands, no marks, because the game draws the number there.

CAMERA: orthographic straight-on view. This is a decoration layer that will be placed on top of a round bubble, so everything follows the outline of one large invisible circle.

COMPOSITION: the invisible circle is exactly centered with a diameter of about 85% of the frame. Every area not covered by the decoration is empty background color.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 36. `gim_fog`：霧（整顆）

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a ball of thick sea mist that hides the color of the bubble inside.

MATERIALS AND DETAILS: Dense layered cloud puffs like fine sculpted cotton, wrapped into a compact sphere, with two gentle swirling wisps on the surface and soft depth between the puffs.

COLORS: misty white #F2F2F0, cool gray #B9BEC4, slightly violet shading #8F93A3.

IMPORTANT: Completely solid, the background is never visible through it. No face, no question mark.

CAMERA: orthographic straight-on view of a perfect sphere, so the outline is an exact circle, not an ellipse.

COMPOSITION: one single sphere, exactly centered, diameter about 85% of the frame, nothing cropped. Simple enough to be recognizable at 32 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 37. `gim_crab`：救援寄居蟹（整顆）

比例 **1:1**｜背景 **綠**

要可愛、讓人想救，別跟 Boss 寄居蟹搞混。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a tiny baby hermit crab trapped inside a glass bubble, waiting to be rescued.

MATERIALS AND DETAILS: A thick glass sphere with a bright curved window highlight at the upper left. Inside, a very cute baby hermit crab with a small spiral shell looks up with big watery hopeful eyes and presses two tiny claws against the glass. Inside the glass there is a soft warm glow behind the crab.

COLORS: glass interior warm cream #FFF6E1, amber glass edge #E0A03C, crab coral #E9826A, shell cream #F1E4CB.

IMPORTANT: The interior is filled with solid cream color, not see-through. This is a friendly baby, not the boss: no angry eyebrows, no captain badge.

CAMERA: orthographic straight-on view of a perfect sphere, so the outline is an exact circle, not an ellipse.

COMPOSITION: one single sphere, exactly centered, diameter about 85% of the frame, nothing cropped. Simple enough to be recognizable at 32 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 38. `bubble_stone`：石頭泡泡（整顆）

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an unbreakable round stone ball.

MATERIALS AND DETAILS: A sea-worn stone sphere with natural pores, fine speckles, two shallow cracks, slightly flattened chips and a small cluster of three barnacles at the lower left. Fully matte, no gloss.

COLORS: warm gray #8F877B, light speckles #C9C3B8, dark cracks #5E574D.

IMPORTANT: Clearly heavy and dull, very different from the shiny bubbles.

CAMERA: orthographic straight-on view of a perfect sphere, so the outline is an exact circle, not an ellipse.

COMPOSITION: one single sphere, exactly centered, diameter about 85% of the frame, nothing cropped. Simple enough to be recognizable at 32 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 39. `launcher_base`：砲台底座

比例 **1:1**｜背景 **綠**

重畫：跟新的外框用同一種木頭和黃銅。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: the round base of a bubble cannon, a fixed turntable.

MATERIALS AND DETAILS: A thick circular disc of oiled dark driftwood planks with fine grain, an outer ring of antique brass with eight evenly spaced riveted clamps, a twisted rope inlay, and a raised brass swivel ring in the center with a shallow dark socket where the barrel sits.

COLORS: wood #8A5E38, light wood grain #B98A58, antique brass #B08D4C, rope #D9C39A, socket #2A1C10.

IMPORTANT: It is a flat circular disc seen from above, not a sphere. Do not draw the cannon barrel.

CAMERA: orthographic view from directly above, zero perspective, zero tilt.

COMPOSITION: one single flat circular disc, exactly centered, diameter about 85% of the frame, a perfect circle, nothing cropped.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 40. `launcher_barrel`：砲台砲管

比例 **9:16（直）**｜背景 **綠**

程式會旋轉它來瞄準，所以要完全垂直、左右對稱。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: the barrel of a bubble cannon, pointing straight up.

MATERIALS AND DETAILS: A short chunky barrel with a wide flared mouth. Fitted wooden staves with fine grain, three antique brass hoops with small rivets, a thick polished rolled brass lip around the dark opening at the top, a small carved scallop shell on the front, two short brass pivot pins on the left and right sides near the bottom, a rounded brass cap at the lower end.

COLORS: wood #8A5E38, light wood grain #B98A58, antique brass #B08D4C, inside of the mouth #2A1C10.

IMPORTANT: The barrel is perfectly vertical and symmetrical left to right, with the opening at the top. The dark opening appears as a narrow ellipse. No base, no wheels, no cannonball.

CAMERA: orthographic view of the object lying flat with its long axis exactly vertical, zero rotation, only a very slight tilt so the opening at the top can be seen.

COMPOSITION: one single object, centered, filling about 80% of the frame, empty margin on all sides, nothing cropped. Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```


---

## 第 5 批：小精靈 2 張＋介面圖示 8 個＋電腦版背景 1 張（11 張）

### 41. `fairy_point`：小精靈：指路

比例 **1:1**｜背景 **洋紅**

一定要面向右邊，程式需要時會左右翻轉。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original character: a thumb-sized sea-foam fairy girl, chibi proportions with a big head. She floats in the air, leaning slightly forward, with one arm fully stretched and one finger pointing to the right. The other hand is on her hip. A bright encouraging smile.

MATERIALS AND DETAILS: Wavy shoulder-length hair with a glossy sculpted surface and small foam-like curls at the tips, a cream scallop shell hairpin with one pearl, a layered petal dress with fine soft fabric folds and a tiny pearl belt, small bare feet, two pairs of rounded wings shaped like delicate fish fins with thin veins and a pearly sheen. Big sparkling eyes, rosy cheeks.

COLORS: hair aqua #8FD0CC, dress cream #FBF0DA with coral trim #E9A08C, wings pale aqua #D5EFEC, pearl #F7EEDC.

IMPORTANT: The wings are pale and solid enough that the background is never visible through them. The whole character faces right.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 42. `fairy_cheer`：小精靈：慶祝

比例 **1:1**｜背景 **洋紅**

附上 `fairy_point` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original character: a thumb-sized sea-foam fairy girl, chibi proportions with a big head. The same character as in the attached reference image. She jumps in the air with both arms raised high and one knee bent, eyes closed in a big happy smile, with three tiny gold sparkles next to her hands.

MATERIALS AND DETAILS: Wavy shoulder-length hair with a glossy sculpted surface and small foam-like curls at the tips, a cream scallop shell hairpin with one pearl, a layered petal dress with fine soft fabric folds and a tiny pearl belt, small bare feet, two pairs of rounded wings shaped like delicate fish fins with thin veins and a pearly sheen. Big sparkling eyes, rosy cheeks.

COLORS: hair aqua #8FD0CC, dress cream #FBF0DA with coral trim #E9A08C, wings pale aqua #D5EFEC, pearl #F7EEDC.

IMPORTANT: The wings are pale and solid enough that the background is never visible through them. The whole character faces right. Keep hair, dress, hairpin and wings identical to the reference.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 43. `icon_coin`：金幣

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a single thick gold coin, turned slightly to the side so its thickness is visible.

MATERIALS AND DETAILS: Polished gold with a rounded raised border, one large embossed scallop shell in the center, slightly darker gold in the recesses, a crisp highlight on the upper-left edge.

COLORS: gold #F2C14E, light gold #FFE59A, dark gold #A87420.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, nothing cropped. Very simple bold silhouette, only two or three large details, instantly readable at 24 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 44. `icon_pearl`：珍珠

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: one large pearl resting in a small open clam shell.

MATERIALS AND DETAILS: The pearl is perfectly round with deep luster and a soft pink and cream sheen. The shell has broad simple ribs and a smooth shiny inside.

COLORS: pearl #FBF1EA with pink sheen #F3CFD3, shell cream #EADBC0, shell outside coral #DF947E.

IMPORTANT: The pearl takes about half of the icon width.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, nothing cropped. Very simple bold silhouette, only two or three large details, instantly readable at 24 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 45. `icon_star_on`：星星（已拿到）

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: one puffy five-pointed star with very rounded tips, facing the camera straight on.

MATERIALS AND DETAILS: Glossy enamel over metal, softly inflated like a pillow, one large curved highlight at the upper left, slightly deeper color along the lower edge.

COLORS: bright golden yellow #FFC93C, highlight #FFF0B0, deep edge #D18A1A.

IMPORTANT: Perfectly upright and symmetrical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, nothing cropped. Very simple bold silhouette, only two or three large details, instantly readable at 24 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 46. `icon_star_off`：星星（還沒拿到）

比例 **1:1**｜背景 **綠**

附上 `icon_star_on` 當參考，兩張的形狀大小要一樣。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: one empty star slot: a five-pointed star with very rounded tips, facing the camera straight on.

MATERIALS AND DETAILS: Unglazed matte clay with a shallow pressed-in center, soft fine grain, no gloss at all.

COLORS: dull sand #CDBB9B, shading #A5916F.

IMPORTANT: Exactly the same shape, size and position as the golden star in the reference. Looks clearly empty.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, nothing cropped. Very simple bold silhouette, only two or three large details, instantly readable at 24 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 47. `icon_star_gold`：金色星（困難模式）

比例 **1:1**｜背景 **綠**

附上 `icon_star_on` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: one luxurious five-pointed star with very rounded tips, facing the camera straight on.

MATERIALS AND DETAILS: Mirror-polished rose gold with crisp faceted ridges from the center to each tip, a small round pearl set in the middle and a very thin beaded gold border.

COLORS: rose gold #E8A07A, light #FFD9C2, deep #A85F40, pearl #F7EEDC.

IMPORTANT: Same outline and size as the golden star in the reference, but clearly more precious.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, nothing cropped. Very simple bold silhouette, only two or three large details, instantly readable at 24 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 48. `icon_lock`：鎖

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: one chunky closed padlock.

MATERIALS AND DETAILS: A rounded body of antique brass with a satin finish, a thick steel shackle, a simple large keyhole with a shell-shaped plate around it.

COLORS: brass #C79A4A, dark brass #7D5A22, steel #B9BEC4, keyhole #2A1C10.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, nothing cropped. Very simple bold silhouette, only two or three large details, instantly readable at 24 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 49. `icon_shots`：剩下的泡泡數

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: three glossy bubbles huddled together in a triangle, one on top and two below.

MATERIALS AND DETAILS: Candy-like glass spheres, each with one bright curved highlight at the upper left.

COLORS: coral red #E8705F, ocean blue #4F9FD0, sunny yellow #F5BE45.

IMPORTANT: The bubbles are solid, not see-through, with no shapes inside.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, nothing cropped. Very simple bold silhouette, only two or three large details, instantly readable at 24 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 50. `icon_settings`：設定

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: one small ship's steering wheel, facing the camera straight on.

MATERIALS AND DETAILS: Six short chunky rounded wooden handles, a thick wooden ring, a round brass hub with a domed cap and simple thick spokes.

COLORS: wood #A8703F, light wood #D4A06A, brass #C79A4A.

IMPORTANT: The gaps between the spokes show pure background color.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single object, centered, filling about 80% of the frame, nothing cropped. Very simple bold silhouette, only two or three large details, instantly readable at 24 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 51. `bg_desktop`：電腦版背景

比例 **16:9（橫）**｜背景 **不去背**

滿版背景，不用去背。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: a cozy miniature seaside cove at golden hour, used as the backdrop behind a tall game machine on a computer screen.

MATERIALS AND DETAILS: on the far left a small weathered wooden pier with a rope railing, two glowing lanterns, a little rowing boat and a stack of crates. On the far right a tiny thatched beach hut with warm lit windows, two leaning palm trees, a surfboard and a string of paper lanterns. Between them, a calm bay made of glossy resin water with soft foam lines, smooth sand with gentle ripples, layered distant hills and sculpted cotton clouds.

COLORS: peach sky #F7D9B5 fading to pale blue #BFDDE0, honey sand #DCC7A0, sea-glass teal #8FC4BE, driftwood brown #9A6F47, coral accents #DF947E.

COMPOSITION: wide establishing shot at eye level. All interesting details stay in the outer left 30% and outer right 30%. The middle 40% is only calm sky, water and sand, because the game machine covers it. Balanced weight on both sides, horizon at about 45% of the height, no border.

CAMERA: gentle tilt-shift macro look, details slightly soft so the picture stays in the background.

LIGHTING: warm late-afternoon sun from the upper left, long soft shadows, gentle glow around the lanterns.

AVOID: people, animals, text, letters, numbers, logos, watermark, user interface, harsh contrast, neon colors.
```


---

## 第 6 批（選做）：寵物 4 隻 × 3 個動作（12 張）

第 3 階段才會用到。repo 裡已經有舊的貓、柴犬、兔子、倉鼠（描邊插畫風），喜歡的話可以沿用；想跟新畫風一致就重畫。

每隻先做 `_idle`，再附上它當參考做另外兩張。

### 52. `pet_cat_idle`：貓：待機

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a chubby cream kitten with soft gray tabby stripes on the head and tail, wearing a sailor hat and a navy sailor collar with a small knot. It sits upright with its tail curled around its feet, one paw waving hello, curious bright smile.

MATERIALS AND DETAILS: Short plush fur sculpted in soft tufts, pink nose and paw pads, stitched cotton collar with a white stripe, tiny brass anchor pin. Big glossy eyes with one crisp highlight.

COLORS: cream fur #F8F0E0, gray stripes #B9AFA3, navy #3D5475, pink #EFA7A0.

IMPORTANT: Body turned slightly to the right.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 53. `pet_cat_cast`：貓：放大招

比例 **1:1**｜背景 **綠**

附上 `pet_cat_idle` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a chubby cream kitten with soft gray tabby stripes on the head and tail, wearing a sailor hat and a navy sailor collar with a small knot. It swipes one paw forward in a big energetic arc with a determined face, one simple curved golden slash trail follows the paw.

MATERIALS AND DETAILS: Short plush fur sculpted in soft tufts, pink nose and paw pads, stitched cotton collar with a white stripe, tiny brass anchor pin. Big glossy eyes with one crisp highlight.

COLORS: cream fur #F8F0E0, gray stripes #B9AFA3, navy #3D5475, pink #EFA7A0.

IMPORTANT: Body turned slightly to the right. The same character as in the attached reference image: keep face, fur pattern, clothes and proportions identical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 54. `pet_cat_cheer`：貓：過關

比例 **1:1**｜背景 **綠**

附上 `pet_cat_idle` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a chubby cream kitten with soft gray tabby stripes on the head and tail, wearing a sailor hat and a navy sailor collar with a small knot. It leaps into the air with both front paws up, eyes closed with joy.

MATERIALS AND DETAILS: Short plush fur sculpted in soft tufts, pink nose and paw pads, stitched cotton collar with a white stripe, tiny brass anchor pin. Big glossy eyes with one crisp highlight.

COLORS: cream fur #F8F0E0, gray stripes #B9AFA3, navy #3D5475, pink #EFA7A0.

IMPORTANT: Body turned slightly to the right. The same character as in the attached reference image: keep face, fur pattern, clothes and proportions identical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 55. `pet_shiba_idle`：柴犬：待機

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a fluffy shiba puppy with a round face and a tightly curled tail, wearing a red knitted scarf. It sits proudly with chest out, ears up and a cheerful open-mouth smile.

MATERIALS AND DETAILS: Dense soft fur with a clean border between tan and cream, glossy black nose, chunky visible knit on the scarf, small brass bell. Big glossy eyes with one crisp highlight.

COLORS: tan fur #D9985B, cream #FBF1DF, scarf red #C94B4B, brass #C79A4A.

IMPORTANT: Body turned slightly to the right.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 56. `pet_shiba_cast`：柴犬：放大招

比例 **1:1**｜背景 **綠**

附上 `pet_shiba_idle` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a fluffy shiba puppy with a round face and a tightly curled tail, wearing a red knitted scarf. It stands with front legs wide and barks, throwing a small round black bomb with a short sparking fuse forward from its mouth.

MATERIALS AND DETAILS: Dense soft fur with a clean border between tan and cream, glossy black nose, chunky visible knit on the scarf, small brass bell. Big glossy eyes with one crisp highlight.

COLORS: tan fur #D9985B, cream #FBF1DF, scarf red #C94B4B, brass #C79A4A.

IMPORTANT: Body turned slightly to the right. The same character as in the attached reference image: keep face, fur pattern, clothes and proportions identical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 57. `pet_shiba_cheer`：柴犬：過關

比例 **1:1**｜背景 **綠**

附上 `pet_shiba_idle` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a fluffy shiba puppy with a round face and a tightly curled tail, wearing a red knitted scarf. It rolls happily with its tongue out and tail wagging, paws in the air.

MATERIALS AND DETAILS: Dense soft fur with a clean border between tan and cream, glossy black nose, chunky visible knit on the scarf, small brass bell. Big glossy eyes with one crisp highlight.

COLORS: tan fur #D9985B, cream #FBF1DF, scarf red #C94B4B, brass #C79A4A.

IMPORTANT: Body turned slightly to the right. The same character as in the attached reference image: keep face, fur pattern, clothes and proportions identical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 58. `pet_rabbit_idle`：兔子：待機

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a small round white bunny painter with long soft ears, one ear folded, wearing a tiny canvas apron and a beret. It stands holding the paintbrush upright like a staff, head slightly tilted, gentle smile.

MATERIALS AND DETAILS: Velvety short fur, pink inner ears, an apron with colorful paint spots and visible stitching, a wooden paintbrush with a thick round tip. Big glossy eyes with one crisp highlight.

COLORS: white fur #FBF7F0, pink #F3B9B5, apron beige #DCC7A0, beret coral #DF947E.

IMPORTANT: Body turned slightly to the right.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 59. `pet_rabbit_cast`：兔子：放大招

比例 **1:1**｜背景 **綠**

附上 `pet_rabbit_idle` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a small round white bunny painter with long soft ears, one ear folded, wearing a tiny canvas apron and a beret. It swings the paintbrush in a wide arc, leaving one thick glossy ribbon of coral, blue and yellow paint.

MATERIALS AND DETAILS: Velvety short fur, pink inner ears, an apron with colorful paint spots and visible stitching, a wooden paintbrush with a thick round tip. Big glossy eyes with one crisp highlight.

COLORS: white fur #FBF7F0, pink #F3B9B5, apron beige #DCC7A0, beret coral #DF947E.

IMPORTANT: Body turned slightly to the right. The same character as in the attached reference image: keep face, fur pattern, clothes and proportions identical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 60. `pet_rabbit_cheer`：兔子：過關

比例 **1:1**｜背景 **綠**

附上 `pet_rabbit_idle` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a small round white bunny painter with long soft ears, one ear folded, wearing a tiny canvas apron and a beret. It hops high with ears flying up, both arms open, laughing.

MATERIALS AND DETAILS: Velvety short fur, pink inner ears, an apron with colorful paint spots and visible stitching, a wooden paintbrush with a thick round tip. Big glossy eyes with one crisp highlight.

COLORS: white fur #FBF7F0, pink #F3B9B5, apron beige #DCC7A0, beret coral #DF947E.

IMPORTANT: Body turned slightly to the right. The same character as in the attached reference image: keep face, fur pattern, clothes and proportions identical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 61. `pet_hamster_idle`：倉鼠：待機

比例 **1:1**｜背景 **綠**

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a very round golden hamster treasure hunter with huge cheeks, wearing a tiny leather backpack and round goggles on its forehead. It sits holding a sunflower seed with both hands, cheeks full, looking up happily.

MATERIALS AND DETAILS: Fluffy plush fur, small pink hands, a stitched leather backpack with a brass buckle, polished goggle lenses. Big glossy eyes with one crisp highlight.

COLORS: golden fur #E8B26A, cream belly #FCF1DC, leather #8A5530, brass #C79A4A, pink #EFA7A0.

IMPORTANT: Body turned slightly to the right.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 62. `pet_hamster_cast`：倉鼠：放大招

比例 **1:1**｜背景 **綠**

附上 `pet_hamster_idle` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a very round golden hamster treasure hunter with huge cheeks, wearing a tiny leather backpack and round goggles on its forehead. It holds one big shining gold marble above its head with both hands, proud expression, a few tiny sparkles around the marble.

MATERIALS AND DETAILS: Fluffy plush fur, small pink hands, a stitched leather backpack with a brass buckle, polished goggle lenses. Big glossy eyes with one crisp highlight.

COLORS: golden fur #E8B26A, cream belly #FCF1DC, leather #8A5530, brass #C79A4A, pink #EFA7A0.

IMPORTANT: Body turned slightly to the right. The same character as in the attached reference image: keep face, fur pattern, clothes and proportions identical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 63. `pet_hamster_cheer`：倉鼠：過關

比例 **1:1**｜背景 **綠**

附上 `pet_hamster_idle` 當參考。

```text
STYLE: premium 3D-rendered miniature diorama asset for a polished mobile game, as if a master model maker built it by hand and photographed it in a studio with a macro lens. Rich, believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm storybook seaside mood. No drawn outlines, no ink lines, no watercolor, no flat cartoon shading. Match the rendering style, material quality and warmth of the attached reference images.

SUBJECT: an original chibi collectible pet figurine with a big head and a tiny body: a very round golden hamster treasure hunter with huge cheeks, wearing a tiny leather backpack and round goggles on its forehead. It jumps with both fists raised and eyes squeezed shut in delight.

MATERIALS AND DETAILS: Fluffy plush fur, small pink hands, a stitched leather backpack with a brass buckle, polished goggle lenses. Big glossy eyes with one crisp highlight.

COLORS: golden fur #E8B26A, cream belly #FCF1DC, leather #8A5530, brass #C79A4A, pink #EFA7A0.

IMPORTANT: Body turned slightly to the right. The same character as in the attached reference image: keep face, fur pattern, clothes and proportions identical.

CAMERA: three-quarter front view from slightly above (about 35 degrees), long lens, almost no perspective distortion. The whole object is visible.

COMPOSITION: one single full-body character, centered, filling about 80% of the frame, nothing cropped (check ears, claws, tails and fins). Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow on the background. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

---

## 生出來不對時，在最後補一句

| 狀況 | 補這句 |
|---|---|
| 背景不是純色 | `The background must be one single flat solid color, like a chroma key screen.` |
| 多畫了地板或影子 | `The object floats on the flat color. No ground, no table, no shadow.` |
| 出現文字或數字 | `Absolutely no letters, numbers or symbols anywhere.` |
| 太像真實照片 | `Make it cuter and more stylized, like a handmade collectible toy.` |
| 太像平面卡通、有黑色描邊 | `Fully 3D rendered with real materials and light, no outlines at all.` |
| 物件被背景色染到 | `Neutral studio reflections only. No green or magenta tint on the object.` |
| 細節太多太亂 | `Simplify: fewer small details, bigger shapes, cleaner silhouette.` |
| 洞口角度不對 | `The opening is a horizontal ellipse, its height is 65% of its width.` |
| 同一角色長得不一樣 | `Use exactly the same character as the attached image. Only the pose changes.` |
