# 傳統彈珠台風格：Gemini 提示詞（19 張）

台灣夜市老彈珠台：亮光漆木板、圓頭銅釘、紅漆木框、鍍鉻和黃銅。

## 怎麼做

1. **每張都附上參考圖** `retro_reference.png`（我做的預覽圖）。告訴 Gemini 是參考材質和顏色，不要照抄整個畫面。
2. 整段複製貼上，比例照標題選。沒有那個比例就選最接近的。
3. 每張生 3～4 次，挑最好的一張。原圖直接傳給我，**檔名照標題**，可以整批壓成 zip。
4. 去背、裁切、縮小都由我做。背景要是純色，有漸層或影子就重生。
5. **先做第 1 批 4 張**，我放進遊戲給你看，確認後再做其他的。

## 清單

| 批次 | 內容 | 張數 |
|---|---|---|
| 第 1 批 | 外框、桌面、銅釘、100 分洞 | 4 |
| 第 2 批 | 5 種洞口、砲台底座、發射管、泡泡區底圖、鋼珠 | 9 |
| 第 3 批 | 6 種零件 | 6 |

不用重畫：泡泡、Boss、機關、分數牌、金色彈珠、金色洞框。

---

## 第 1 批：定風格（4 張，先做這批）

這 4 張決定整套的木頭、紅漆和金屬質感。你傳來後我先放進遊戲給你看，確認了再做後面的。

### 1. `retro_frame`：紅漆外框

比例 **9:16（直）**｜背景 **綠**

中間的開口會放遊戲畫面。直邊要素面，因為我會依手機長度拉長。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: an empty portrait frame, the front bezel of a vintage tabletop pinball machine. Only the frame itself, with a large empty rectangular opening.

MATERIALS AND DETAILS: four solid wooden rails painted in deep glossy red lacquer, faint wood grain visible under the lacquer, softly worn rounded edges. One thin polished brass strip is inlaid along the middle of each rail. A square brass corner plate with one round chrome screw covers each of the four corners. The inner edge has a slim polished brass lip and then a beveled step down, so the frame clearly looks thick and raised above the board.

COLORS: lacquer red #A5281B, dark red shading #6E160D, brass #C8921F, chrome #DFE3E6.

COMPOSITION: seen exactly from the front, perfectly straight and symmetrical, all edges parallel to the image borders. The frame touches all four image borders. The left and right rails are each about 10% of the image width, the top and bottom rails about 8% of the image height. The long straight parts are plain and even, without ornaments, because they will be stretched.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: the entire inner opening is one perfectly flat, uniform fill of #00FF00 (pure green), no gradient, no shadow, no glass, no reflection. The background color must not tint the lacquer or brass.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 2. `retro_floor`：木板桌面

比例 **9:16（直）**｜背景 **不去背**

只要乾淨的木板。綠色漆面、圓弧線和星星由我用程式畫上去，位置才會跟洞口和砲台完全對準。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: the plain wooden playing board of a vintage tabletop pinball machine, used as a quiet game background.

MATERIALS AND DETAILS: four wide vertical planks of light honey-colored plywood with long fine straight grain running from top to bottom, hair-thin seams between the planks, a smooth coat of glossy clear varnish with a very soft diagonal sheen, a few barely visible tiny scratches from years of play.

COLORS: honey wood #D89C50, light grain #E9BE7C, dark grain #A8692E. Medium-low contrast.

IMPORTANT: game pieces will be drawn on top, so the picture must stay calm and even. No nails, no holes, no screws, no knots, no painted pattern, no dark areas. No single spot may attract the eye.

CAMERA: orthographic view from directly above, no perspective.

COMPOSITION: fills the whole image edge to edge, no border, no vignette. Brightness is the same at the top, bottom, left and right.

LIGHTING: soft, even, warm light from the upper left.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 3. `retro_nail`：圓頭銅釘

比例 **1:1**｜背景 **綠**

畫面上會同時出現 30 支以上，所以要最簡單、最清楚。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: one single brass pinball nail standing upright, as hammered into a pinball board.

MATERIALS AND DETAILS: a smooth, round, polished dome head like a small brass mushroom cap, a short slim straight chrome shank below it, and a tiny flat brass collar at the foot. One crisp highlight on the dome.

COLORS: brass #D8A03A, brass shading #7A4F12, chrome #DFE3E6.

IMPORTANT: The dome head is the main shape: about 2.5 times as wide as the shank, and about half of the total height. Do not draw the board, any shadow on the ground, or a pointed tip.

CAMERA: seen from the front and from about 45 degrees above, the nail is perfectly vertical and symmetrical, long lens, no perspective distortion.

COMPOSITION: one single nail, centered, filling about 85% of the frame height, nothing cropped. Clear silhouette that is still recognizable at 30 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 4. `retro_hole_p100`：100 分洞

比例 **1:1**｜背景 **綠**

最常見的洞，要最樸素。後面 5 個洞都以它的大小和角度為準。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a basic scoring hole for a vintage pinball board, the simplest and most common one. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, falling off to very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is a slim turned chrome ring with a flat band of cream enamel in the middle, fixed with four very small chrome screws set evenly into the band.

COLORS: chrome #DFE3E6, cream enamel #F5E6C4, well #24170E.

IMPORTANT: The hole is only a metal rim and a dark well. No wood board around it.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 75% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. All decorations are low and flat on the rim, nothing rises above the back edge. The rim color must be recognizable when shrunk to 50 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

---

## 第 2 批：其他洞口、砲台、彈珠（9 張）

洞口請多附一張你生好的 `retro_hole_p100`，大小和角度才會一致。

### 5. `retro_hole_p300`：300 分洞

比例 **1:1**｜背景 **綠**

要比 100 分洞明顯貴重。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a high-value scoring hole for a vintage pinball board. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, falling off to very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is a polished brass ring with a finely ribbed outer edge and a flat band of bright red enamel in the middle, fixed with eight very small brass screws.

COLORS: brass #D8A03A, red enamel #C4261A, well #24170E.

IMPORTANT: The hole is only a metal rim and a dark well. No wood board around it.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 75% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. All decorations are low and flat on the rim, nothing rises above the back edge. The rim color must be recognizable when shrunk to 50 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 6. `retro_hole_ammo`：加泡泡洞

比例 **1:1**｜背景 **洋紅**

藍色代表補充泡泡。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a bonus hole that gives extra bubbles, for a vintage pinball board. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, falling off to very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is a turned chrome ring with a flat band of glossy blue enamel in the middle, and four small round clear glass beads set evenly into the band.

COLORS: chrome #DFE3E6, blue enamel #1F62A8, glass bead #BFE0F2, well #24170E.

IMPORTANT: The hole is only a metal rim and a dark well. No wood board around it.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 75% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. All decorations are low and flat on the rim, nothing rises above the back edge. The rim color must be recognizable when shrunk to 50 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 7. `retro_hole_double`：加倍洞

比例 **1:1**｜背景 **洋紅**

綠色代表分數 ×2。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a score-doubling hole for a vintage pinball board. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, falling off to very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is a polished brass ring with a flat band of glossy emerald enamel in the middle. Two small raised brass stars sit side by side on the front of the band, and two tiny brass screws on the left and right.

COLORS: brass #D8A03A, emerald enamel #1D7A55, well #24170E.

IMPORTANT: The hole is only a metal rim and a dark well. No wood board around it.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 75% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. All decorations are low and flat on the rim, nothing rises above the back edge. The rim color must be recognizable when shrunk to 50 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 8. `retro_hole_bomb`：炸彈洞

比例 **1:1**｜背景 **綠**

黑配橘紅，一眼看出危險。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a bomb bonus hole for a vintage pinball board. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, falling off to very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is a dark gunmetal ring. Its flat enamel band has eight alternating blocks of black and orange-red like a warning stripe, fixed with four small chrome screws. A faint warm orange glow rises from deep inside the well.

COLORS: gunmetal #3A3B3F, black #1B1A1C, orange-red #D9481C, well #24170E.

IMPORTANT: The hole is only a metal rim and a dark well. No wood board around it.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 75% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. All decorations are low and flat on the rim, nothing rises above the back edge. The rim color must be recognizable when shrunk to 50 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 9. `retro_hole_dragon`：龍宮寶箱洞

比例 **1:1**｜背景 **綠**

最高級的洞，1000 分。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: the most precious jackpot hole for a vintage pinball board. Inside the rim is a deep smooth well: the far inner wall is visible and softly lit, falling off to very dark warm brown at the bottom, giving a strong feeling of depth.

MATERIALS AND DETAILS: The rim is a wide polished gold ring engraved with a low relief dragon that curls once around the ring, with four small round red gems set evenly. Everything stays low and flat on the rim. A soft golden glow rises from deep inside the well.

COLORS: gold #E8B830, gold shading #8A5F10, red gem #C4261A, well #24170E.

IMPORTANT: The hole is only a metal rim and a dark well. No wood board around it.

CAMERA: looking down at the board at a tilt, so the round opening appears as a horizontal ellipse whose height is about 75% of its width. Perfectly symmetrical left to right, not rotated, long lens, no perspective distortion.

COMPOSITION: one single hole with its rim, centered, about 85% of the frame width. The dark opening takes about 70% of the total width, the rim is a slim even band around it. All decorations are low and flat on the rim, nothing rises above the back edge. The rim color must be recognizable when shrunk to 50 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 10. `retro_launcher_base`：砲台底座

比例 **1:1**｜背景 **綠**

泡泡會疊在正中央。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: the round base of a bubble launcher on a vintage pinball machine, a fixed turntable.

MATERIALS AND DETAILS: a thick circular disc, slightly domed, in glossy red lacquer, with a polished chrome outer ring, eight small brass round-head screws set evenly near the edge, and a thin raised brass ring around a shallow dark socket in the center.

COLORS: lacquer red #B81D12, chrome #DFE3E6, brass #D8A03A, socket #2A1C10.

IMPORTANT: It is a circular disc seen from above, not a sphere. Do not draw the barrel.

CAMERA: orthographic view from directly above, zero perspective, zero tilt.

COMPOSITION: one single disc, exactly centered, diameter about 85% of the frame, a perfect circle, nothing cropped.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 11. `retro_launcher_barrel`：彈簧發射管

比例 **9:16（直）**｜背景 **綠**

程式會旋轉它來瞄準，所以要完全垂直、左右對稱。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: the spring-loaded launcher tube of a vintage pinball machine, pointing straight up.

MATERIALS AND DETAILS: a short chunky polished chrome tube with a thick rolled lip around the dark opening at the top. The middle section shows a thick exposed chrome coil spring with six clear turns. The lower end is a rounded handle in glossy red lacquer with one brass band.

COLORS: chrome #DFE3E6, chrome shading #6A7076, lacquer red #B81D12, brass #D8A03A, inside of the mouth #120A05.

IMPORTANT: Perfectly vertical and symmetrical left to right, with the opening at the top. The dark opening appears as a narrow ellipse. No base, no wheels, no ball.

CAMERA: orthographic view of the object lying flat with its long axis exactly vertical, zero rotation, only a very slight tilt so the opening at the top can be seen.

COMPOSITION: one single object, centered, width about 60% of its height, filling about 80% of the frame height, nothing cropped. Clear silhouette that is still recognizable at 48 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 12. `retro_top`：墨綠放射漆面（泡泡區底）

比例 **1:1**｜背景 **不去背**

滿版底圖。紅、藍、黃泡泡會疊在上面，所以要暗、要安靜。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a hand-painted sunburst panel on a wooden pinball board, used as a quiet background behind colorful game bubbles.

MATERIALS AND DETAILS: smooth satin enamel paint on wood, very faint vertical wood grain showing through. Wide straight rays in two close shades of bottle green spread upward and outward from a point at the exact bottom center of the image.

COLORS: bottle green #17503F and #22664F, slightly lighter and warmer #4F8568 near the bottom center. Low contrast between the rays.

IMPORTANT: The picture must stay dark, calm and even. No sun disc, no border, no stars, no ornaments, no yellow, red or blue areas.

CAMERA: orthographic view from directly above, no perspective.

COMPOSITION: fills the whole square edge to edge, exactly symmetrical left to right, no frame.

LIGHTING: soft, even, warm light from the upper left, no glare.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 13. `retro_ball`：鋼珠

比例 **1:1**｜背景 **綠**

傳統彈珠台的鋼珠，取代現在的藍色玻璃珠。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: one single polished steel pinball.

MATERIALS AND DETAILS: a perfect mirror-polished steel sphere with one crisp soft window highlight at the upper left, a smooth warm honey-wood colored reflection in the lower half, a thin darker band around the middle, and a few hair-fine scratches.

COLORS: steel #D5DADF, steel shading #4E555C, warm reflection #C99A5E.

IMPORTANT: It must look bright and stand out clearly on a honey-colored wooden board. No recognizable room, window frame, person or camera in the reflection.

CAMERA: orthographic, straight on.

COMPOSITION: one perfect circle, exactly centered, diameter about 85% of the frame, nothing cropped. Still readable at 22 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

---

## 第 3 批：零件（6 張）

形狀維持跟現在一樣，玩家才認得出功能，只換成老彈珠台的材質。每張多附現有的同名零件圖（`part_…`）當形狀參考。

### 14. `retro_bumper`：彈簧墊

比例 **1:1**｜背景 **綠**

大力彈開彈珠。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a round mushroom bumper of a vintage pinball machine.

MATERIALS AND DETAILS: a wide domed cap in glossy red enamel with a cream ring near its edge, a polished chrome skirt below it, a short thick coil spring visible under the cap, and a flat round brass foot.

COLORS: red #C4261A, cream #F5E6C4, chrome #DFE3E6, brass #D8A03A.

IMPORTANT: No star, number or symbol on the cap. Do not draw the board.

CAMERA: seen from the front and from about 45 degrees above, upright, symmetrical, long lens, no perspective distortion.

COMPOSITION: one single object, centered, almost as tall as wide, filling about 85% of the frame. Recognizable at 36 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 15. `retro_magnet`：磁鐵

比例 **3:4（直）**｜背景 **綠**

把彈珠吸過來。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a classic horseshoe magnet, both ends pointing up.

MATERIALS AND DETAILS: thick glossy red enamel body with softly rounded edges, two polished steel tips, mounted on a small round brass foot with one screw.

COLORS: red #C4261A, steel #DFE3E6, brass #D8A03A.

IMPORTANT: Must read as a U shape immediately. No lightning, no lines, no particles.

CAMERA: seen from the front and from about 45 degrees above, upright, symmetrical, long lens, no perspective distortion.

COMPOSITION: one single object, centered, about 1.5 times as tall as wide, filling about 85% of the frame height. Recognizable at 25 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 16. `retro_gem`：計分寶石

比例 **3:4（直）**｜背景 **洋紅**

彈珠穿過就加分。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a faceted glass jewel lamp of a vintage pinball machine.

MATERIALS AND DETAILS: an upright elongated faceted turquoise glass jewel with a soft inner glow, held at the bottom by a small polished brass cup with a ribbed edge.

COLORS: turquoise #2FB3B8, light facets #BDF0EC, brass #D8A03A.

IMPORTANT: Only one jewel. No rays, sparkles or light beams.

CAMERA: seen from the front and from about 45 degrees above, upright, symmetrical, long lens, no perspective distortion.

COMPOSITION: one single object, centered, about 1.5 times as tall as wide, filling about 85% of the frame height. Recognizable at 22 pixels.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #FF00FF (pure magenta), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 17. `retro_flip`：導流板

比例 **16:9（橫）**｜背景 **綠**

長條，程式會旋轉它。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a straight guide rail bar of a vintage pinball board, lying exactly horizontal.

MATERIALS AND DETAILS: a slim bar with fully rounded ends: cream enamel body, a red rubber band stretched around the whole edge, and one small round brass screw near each end.

COLORS: cream #F5E6C4, rubber red #B81D12, brass #D8A03A.

IMPORTANT: Both ends are identical, symmetrical left to right. No arrow. Exactly horizontal, no rotation.

CAMERA: orthographic view from directly above, zero perspective, zero tilt.

COMPOSITION: one single bar, centered, about 7.5 times as long as high, filling about 90% of the frame width, nothing cropped.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 18. `retro_spinner`：旋轉風車

比例 **16:9（橫）**｜背景 **綠**

長條，會一直轉。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a spinning two-bladed bar of a vintage pinball board, lying exactly horizontal.

MATERIALS AND DETAILS: a slim polished chrome bar with rounded ends, each half carrying two short painted red stripes, and a round domed brass hub with a single screw in the exact center.

COLORS: chrome #DFE3E6, red #C4261A, brass #D8A03A.

IMPORTANT: Symmetrical left to right, the hub in the exact center. Only one bar, not a cross. No motion blur.

CAMERA: orthographic view from directly above, zero perspective, zero tilt.

COMPOSITION: one single bar, centered, about 6 times as long as the hub is high, filling about 90% of the frame width, nothing cropped.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```

### 19. `retro_vortex`：漩渦

比例 **1:1**｜背景 **綠**

把彈珠推向最近的洞，會一直轉。

```text
STYLE: premium 3D-rendered asset for a polished mobile game, photographed like a lovingly restored vintage tabletop pinball machine from a 1960s Taiwanese night market: varnished wood board, hand-hammered brass nails, glossy red lacquer, chrome and brass metal, enamel paint. Realistic believable materials with fine surface detail, softly rounded chunky forms, elegant craftsmanship, warm nostalgic mood, clean and well kept, not dirty or broken. No drawn outlines, no flat cartoon shading, no watercolor. Match the materials, colors and warmth of the attached reference image.

SUBJECT: a round spinning disc set into a vintage pinball board.

MATERIALS AND DETAILS: a flat glossy enamel disc with four curved spiral arms, alternating deep purple and cream, a slim polished brass outer ring and a small brass dome in the exact center.

COLORS: purple #5B3C9C, cream #F5E6C4, brass #D8A03A.

IMPORTANT: The spiral is regular and clean like hand-painted enamel, not smoke or water.

CAMERA: orthographic view from directly above, zero perspective, zero tilt.

COMPOSITION: one perfect circle, exactly centered, diameter about 88% of the frame, nothing cropped.

LIGHTING: one large warm softbox from the upper left (about 45 degrees), a faint cool fill from the lower right, delicate rim light, soft ambient occlusion in the crevices. Highlights sit on the upper-left surfaces, gentle shading on the lower-right surfaces. Metal reflects only a neutral warm studio, never the background color.

BACKGROUND: one perfectly flat, uniform fill of #00FF00 (pure green), edge to edge, no gradient, no texture, no floor, no cast shadow. The background color must not reflect on, tint or shine through the object. Do not use this color anywhere on the object. Crisp clean edges.

AVOID: text, letters, numbers, logos, watermark, user interface, extra objects, scenery, blur, noise, cropped parts, duplicate objects.
```
