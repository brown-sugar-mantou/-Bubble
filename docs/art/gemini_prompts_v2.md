# 新版美術：Gemini 提示詞（第 2 版，2026-12-22）

給「泡泡彈珠合體」新版用。風格延續現在已經在遊戲裡的沙灘地板、蘇打彈珠、貝殼釘子：**精緻的手工微縮模型（diorama）、霧面材質、柔和暖光從左上照下來**。新版第 2 階段的 2.5D 畫面也是光從左上來，所以這批圖可以直接用。

第 1 階段（搬程式）不需要新圖，你可以慢慢生，不用趕。

---

## 一、怎麼生（每張都照這個做）

1. **附上參考圖**：每次都附上現在遊戲裡的 `floor_beach`、`ball_soda`、`peg_shell` 這 3 張原圖。你生出第一張滿意的新圖後，也把它一起附上。
2. **提示詞 = 類別共用段 ＋ 物件段**：兩段都是英文，照順序貼在一起。類別共用段不要改字，整批的風格才會一致。
3. **背景用純色**：預設純綠 `#00FF00`。物件本身是綠色或青綠色時，改用純洋紅 `#FF00FF`（每段都有標明）。去背由我處理。
4. **一張只放一個物件**，置中，四周留大約 10% 空白。
5. **圖上不要有任何文字和數字**：分數、倒數、名稱都由程式畫，Gemini 畫的中文字也常常出錯。
6. **每張多生 3～4 次，挑最好的一張**。挑選重點：
   - 輪廓清楚，縮小到手機上也認得出來。
   - 光從左上來，影子在右下。
   - 沒有多出來的地板、場景或文字。
7. **交件**：原圖直接傳給我，檔名用下面表格的檔名（例如 `boss_crab.png`）。我負責去背、裁切、縮圖、轉 WebP，接進遊戲後截圖給你看。
8. 提示詞裡不要寫其他遊戲的名字。

---

## 二、全部清單和順序

| 批次 | 內容 | 張數 | 什麼時候用到 |
|---|---|---|---|
| **第 1 批：定風格** | 機台外框、上方泡泡區水面、100 分洞、寄居蟹 Boss | 4 | 先生這批，我合成一張畫面給你確認風格 |
| 第 2 批 | 其他 6 種洞口、6 種零件 | 12 | 第 2 階段（2.5D） |
| 第 3 批 | 其他 9 隻 Boss | 9 | 第 2 階段 |
| 第 4 批 | 泡泡機關 8 種、泡泡重畫 5 種（選做） | 13 | 第 2 階段 |
| 第 5 批 | 小精靈 2 張、介面圖示 8 個、電腦版背景 1 張 | 11 | 第 2 階段 |
| 第 6 批（選做） | 寵物 4 隻 × 3 個動作 | 12 | 第 3 階段（寵物） |

**一定要先做第 1 批**，確認風格之後再做下一批。

---

## 三、第 1 批：定風格（4 張）

### 1-1　`frame_cabinet`：機台外框（比例 9:16，直的）

整台遊戲機的外框，中間空的地方之後放遊戲畫面。

```
Stylized miniature diorama game asset, hand-crafted tabletop arcade cabinet bezel,
seen perfectly straight from the front, no perspective distortion, portrait 9:16.
A thick decorative frame made of warm honey-colored polished driftwood with
weathered antique brass corner caps and brass rivets, small carved seashell and
starfish ornaments at the four corners, a slim rope trim running along the inner
edge, subtle beveled inner lip so the frame looks about 2 cm thick and slightly
raised, soft warm key light from the upper left (top and left inner edges catch
light, bottom and right inner edges in soft shadow).
The frame is narrow: the border is only about 6% of the width on the left and
right, 5% at the top, 8% at the bottom.
The entire inner opening is a perfectly flat solid #FF00FF fill, no gradient.
Outside the frame is also perfectly flat solid #FF00FF.
Soft matte materials, muted warm palette (honey wood, antique brass, cream, faded coral),
no text, no logos, no UI, no screws in the opening.
```

### 1-2　`top_lagoon`：上方泡泡區的水面（比例 1:1）

機台上半部（射泡泡的地方）的底圖。下半部已經是沙灘地板，這張要像「同一片海灘往上延伸到淺水區」。

```
Top-down orthographic texture of a miniature diorama shallow lagoon,
viewed perfectly from directly above, no perspective, no horizon, no sky, square 1:1.
Calm crystal-clear shallow sea-glass teal water over fine pale sand,
soft dappled light caustics on the sand bed, very gentle ripples,
the bottom 15% fades smoothly into damp golden beach sand with a thin
soft white foam line, as if the water meets the shore.
The center must stay calm, evenly lit and low contrast because game bubbles
will be drawn on top: no fish, no rocks, no shells, no plants, no objects at all.
Only very faint lighter streaks of light, hand-crafted tabletop model look,
soft matte materials, gentle warm light from the upper left,
no text, no logos, no UI, no border.
```

### 1-3　`hole_p100`：100 分洞（比例 1:1）

最基本的洞，整場會出現很多次。**洞要從正上方看**（因為會放在台面任何位置）。

```
Stylized miniature diorama game asset, top-down view seen from directly above,
a round hole sunk into a sandy game board, like a small cup pressed into the sand.
The rim is a smooth ring of cream sandstone with a thin polished brass inner edge,
the inside is a deep shadowed well that gets darker toward the center,
the inner wall is lit on the bottom-right side and in shadow on the top-left side
because the warm key light comes from the upper left, a soft contact shadow
around the outside of the rim.
Perfectly circular, the dark opening is about 60% of the total width.
Soft matte materials, muted warm palette (cream, sand beige, antique brass),
clean readable silhouette, no text, no numbers, no logos,
single object centered, isolated on a perfectly flat solid #00FF00 background,
no gradient, no surrounding floor.
```

### 1-4　`boss_crab`：第 1 章 Boss 寄居蟹（比例 1:1）

先用這隻定 Boss 的畫風：可愛但有一點點壞，像收藏用的小公仔。

```
Stylized miniature diorama collectible figurine, cute chibi sea creature villain,
three-quarter view seen from slightly above (about 35 degrees), facing the camera.
A grumpy little hermit crab boss with a big chunky spiral seashell on its back
painted in faded coral and cream stripes, one oversized claw raised as a playful
threat, tiny smug eyebrows and round glossy eyes, a little dented bronze
captain's badge stuck on the shell, painted clay and resin material with a soft
satin finish, delicate hand-painted details.
Big head and claws, small body, clear chunky silhouette that still reads when
shown very small on a phone.
Soft warm key light from the upper left, gentle ambient occlusion,
a small soft shadow directly under it.
Muted earthy palette with warm coral accents, no outlines, no text, no logos,
single figure centered, isolated on a perfectly flat solid #00FF00 background,
no gradient, no floor.
```

---

## 四、類別共用段（第 2～6 批用）

每張圖 = **這裡對應的類別段** ＋ **後面的物件段**。

### A｜洞口（從正上方看）

```
Stylized miniature diorama game asset, top-down view seen from directly above,
a round hole sunk into a sandy game board, like a small cup pressed into the sand.
The inside is a deep shadowed well that gets darker toward the center,
the inner wall is lit on the bottom-right side and in shadow on the top-left side
because the warm key light comes from the upper left, a soft contact shadow
around the outside of the rim. Perfectly circular, the dark opening is about
60% of the total width. Match the exact style, lighting and palette of the
attached reference images. Soft matte materials, no text, no numbers, no logos,
single object centered, isolated on a perfectly flat solid #00FF00 background,
no gradient, no surrounding floor.
The rim is:
```

### B｜站立的零件和公仔（斜上方 35 度）

```
Stylized miniature diorama game asset, hand-crafted collectible tabletop piece,
three-quarter view seen from slightly above (about 35 degrees), front facing
the camera. Painted wood, clay, resin and antique brass with a soft satin finish,
delicate hand-painted details, soft warm key light from the upper left,
gentle ambient occlusion, a small soft shadow directly under the object.
Clear chunky silhouette that still reads when shown very small on a phone.
Match the exact style, lighting and palette of the attached reference images.
No outlines, no text, no numbers, no logos, single object centered,
isolated on a perfectly flat solid #00FF00 background, no gradient, no floor.
The object is:
```

### C｜會旋轉的零件（從正上方看）

遊戲裡會轉動，所以要從正上方看，而且要畫成**水平的長條**。

```
Stylized miniature diorama game asset, seen perfectly from directly above,
no perspective, a horizontal object lying flat on a game board.
Painted wood and antique brass with a soft satin finish, soft warm key light
from the upper left (top edge highlighted, bottom edge slightly shaded),
a thin soft shadow offset slightly to the lower right.
Match the exact style, lighting and palette of the attached reference images.
No text, no logos, single object centered and perfectly horizontal,
isolated on a perfectly flat solid #00FF00 background, no gradient, no floor.
The object is:
```

### D｜泡泡和泡泡機關（從正上方看，圓形）

```
Stylized miniature diorama game asset, seen from directly above,
a perfectly round glossy bubble-like ball filling about 85% of the frame,
soft warm key light from the upper left with one gentle specular highlight
at the upper left, subtle rim light, soft satin finish.
Match the exact style, lighting and palette of the attached reference images.
No text, no numbers, no logos, single object centered,
isolated on a perfectly flat solid #00FF00 background, no gradient, no floor.
The object is:
```

### E｜介面圖示（斜上方 35 度，小物件）

```
Stylized miniature diorama game icon, a small hand-crafted 3D trinket,
three-quarter view seen from slightly above, chunky rounded shape,
soft satin finish, soft warm key light from the upper left,
a tiny soft shadow under it. Must be instantly readable at 32 pixels.
Match the exact style, lighting and palette of the attached reference images.
No text, no numbers, no letters, no logos, single object centered,
isolated on a perfectly flat solid #00FF00 background, no gradient, no floor.
The object is:
```

### F｜角色（小精靈、寵物）

```
Stylized miniature diorama collectible figurine, cute chibi character,
three-quarter view seen from slightly above (about 35 degrees),
painted clay and resin with a soft satin finish, delicate hand-painted details,
big expressive glossy eyes, soft warm key light from the upper left,
gentle ambient occlusion, a small soft shadow directly under it.
Clear chunky silhouette that still reads when shown very small on a phone.
Match the exact style, lighting and palette of the attached reference images.
No outlines, no text, no logos, single character centered,
isolated on a perfectly flat solid #00FF00 background, no gradient, no floor.
The character is:
```

---

## 五、第 2 批：洞口 6 種＋零件 6 種（12 張）

### 洞口（用 A 段，比例 1:1）

| 檔名 | 中文 | 物件段（接在 A 段後面） |
|---|---|---|
| `hole_p300` | 300 分洞 | `a thick ring of polished warm gold with a braided rope pattern and four tiny pearls set at the top, bottom, left and right, richer and more precious than a plain sandstone rim.` |
| `hole_ammo` | 加泡泡洞 | `a ring of frosted pale sky-blue sea glass with small clear bubbles embedded in it and a few tiny bubbles floating up from the opening.` |
| `hole_double` | 加倍洞 | `a ring of faded teal glazed ceramic with two small brass twin-star studs on opposite sides, a faint warm glow rising from the opening.` |
| `hole_bomb` | 炸彈洞 | `a ring of dark weathered iron bands with warm coral-red painted stripes, four small rivets, and a tiny curled fuse lying on the rim, a faint orange glow deep inside.` |
| `hole_dragon` | 龍宮寶箱洞 | `an ornate ring of lacquered vermilion and gold with carved wave patterns, a small golden dragon-scale pattern, and a soft golden light shining up from the opening; the most luxurious of all the holes.` |
| `hole_goldframe` | 金色洞框（珍珠商店） | `the same plain shape as a basic hole, but the rim is solid shining polished gold with a delicate engraved seashell pattern and a few tiny sparkles.` |

### 站立零件（用 B 段，比例 1:1）

| 檔名 | 中文 | 物件段（接在 B 段後面） |
|---|---|---|
| `part_bumper` | 彈簧墊 | `a round springy bumper shaped like a plump sea anemone cushion in soft coral pink, a polished brass ring around its base, a slightly squishy rubber top with a tiny highlight, short and wide, about as tall as it is wide.` |
| `part_magnet` | 磁鐵 | `a chunky horseshoe magnet standing upright, painted faded red with polished silver tips, mounted on a small round driftwood base, two tiny curved lines of brass wire around it suggesting pull.` |
| `part_gem` | 計分寶石 | `a faceted sea-glass gem in soft aqua, standing on a tiny brass claw stand, light glowing softly from inside, a few tiny sparkles; elegant and small.` |
| `part_vortex` | 漩渦（珍珠道具，背景用 #FF00FF） | `seen from directly above instead of from the side: a round swirling whirlpool of deep violet and lavender water with white foam lines spiraling into a dark center, flat on the ground, with a thin ring of pearls around the edge.` 這張背景請改成 `#FF00FF`。|

### 旋轉零件（用 C 段，比例 2:1，橫的）

| 檔名 | 中文 | 物件段（接在 C 段後面） |
|---|---|---|
| `part_flip` | 導流板 | `a smooth curved plank of honey-colored driftwood with rounded ends and a brass pivot cap in the exact center, about five times longer than it is wide.` |
| `part_spinner` | 旋轉風車 | `a straight windmill blade bar made of painted warm yellow wood with faded white stripe tips at both ends and a large brass hub in the exact center, about five times longer than it is wide.` |

---

## 六、第 3 批：其他 9 隻 Boss（用 F 段的寫法，但用下面完整版）

每隻都用這個共用段開頭，再接物件段：

```
Stylized miniature diorama collectible figurine, cute chibi sea creature villain,
three-quarter view seen from slightly above (about 35 degrees), facing the camera,
painted clay and resin with a soft satin finish, delicate hand-painted details,
big head and small body, round glossy eyes with a mischievous expression,
clear chunky silhouette that still reads when shown very small on a phone,
soft warm key light from the upper left, gentle ambient occlusion,
a small soft shadow directly under it. Match the exact style, lighting and
palette of the attached reference images (especially the hermit crab boss).
No outlines, no text, no logos, single figure centered,
isolated on a perfectly flat solid #00FF00 background, no gradient, no floor.
The boss is:
```

Boss 一章比一章兇，配件也越來越華麗。

| 檔名 | 章 | 物件段 |
|---|---|---|
| `boss_octopus` | 2 | `a plump lavender-pink octopus with curly tentacles, one tentacle holding a tiny ink bottle, wearing a small striped sailor scarf, playful and sneaky.` |
| `boss_puffer` | 3 | `a round golden-yellow pufferfish puffed up with short soft spikes, cheeks blown out angrily, tiny fins flapping, a little brass monocle.` |
| `boss_squid` | 4 | `a tall soft-pink squid with a pointed hood-like head and two long tentacles curled like a showman, wearing a small bow tie.` |
| `boss_lobster` | 5 | `a proud deep coral-red lobster standing upright with two big armored claws raised, long antennae, a tiny brass knight helmet on its head.` |
| `boss_shark` | 6 | `a chubby slate-blue shark with a toothy but cute grin, a little scar sticker over one eye, wearing a tiny pirate bandana.` |
| `boss_turtle` | 7（背景用 #FF00FF） | `an old wise sea turtle in moss and sage green with a mossy shell covered in tiny barnacles and a small coral growing on top, holding a little wooden staff.` 這張背景請改成 `#FF00FF`。 |
| `boss_croc` | 8（背景用 #FF00FF） | `a stocky olive-green crocodile standing upright with a wide toothy smirk, wearing a small brass-studded leather belt and a tiny crown of seashells.` 這張背景請改成 `#FF00FF`。 |
| `boss_whale` | 9 | `a huge round deep-blue whale with a cream belly, a water spout fountain shooting from its head, wearing a little captain's hat, calm but powerful.` |
| `boss_dragon` | 10（背景用 #FF00FF） | `the Sea Dragon King, an original design: a coiled serpent-like sea dragon in jade teal with pearly cream belly scales, flowing fin-like whiskers, small curved antlers made of coral, holding a glowing pearl in one claw, wearing an ornate golden crown with seashells; the grandest and most majestic boss.` 這張背景請改成 `#FF00FF`。 |

---

## 七、第 4 批：泡泡機關 8 種＋泡泡重畫 5 種（13 張）

### 泡泡機關（用 D 段，比例 1:1）

有些機關要疊在紅、藍、黃任何一色的泡泡上面，所以**中間要留空（填純綠色）**，讓底下的顏色透出來。表格裡有標「疊加」的就是這種。

| 檔名 | 中文 | 類型 | 物件段（接在 D 段後面） |
|---|---|---|---|
| `gim_ice` | 冰凍 | 疊加 | `NOT a full ball: only a thick frosty ice crust ring around the outer edge of the circle, with a few small ice crystals and a crack line on the upper left; the whole center area inside the ring is perfectly flat solid #00FF00 so the bubble color underneath can show through.` |
| `gim_chain` | 鎖鏈 | 疊加 | `NOT a full ball: two crossing dark iron chains forming an X across the circle, with a tiny brass padlock where they cross; everywhere between the chains is perfectly flat solid #00FF00.` |
| `gim_cham` | 變色 | 疊加 | `NOT a full ball: a tiny cute rainbow-scaled chameleon curled along the top edge of the circle, its tail wrapping around the right side; everything else is perfectly flat solid #00FF00.` |
| `gim_grow` | 增生 | 疊加 | `NOT a full ball: small sprouting seaweed buds and tiny coral branches growing from the bottom edge of the circle; everything else is perfectly flat solid #00FF00.` |
| `gim_countdown` | 倒數 | 疊加 | `NOT a full ball: a small round brass timer badge with a blank cream face (no numbers) sitting on the bottom-right edge of the circle, with a tiny lit fuse spark; everything else is perfectly flat solid #00FF00.` |
| `gim_fog` | 霧 | 整顆 | `a fluffy ball of soft white-gray sea mist and cloud, completely opaque, hiding whatever is inside, with gentle swirling wisps.` |
| `gim_crab` | 救援寄居蟹 | 整顆 | `a clear glass bubble with a tiny worried hermit crab trapped inside, pressing its little claws against the glass, a few water droplets.` |
| `bubble_stone` | 石頭泡泡 | 整顆 | `a smooth round sea-worn gray pebble with soft speckles and a faint barnacle on one side.` |

### 泡泡重畫（選做，用 D 段）

如果你覺得現在遊戲裡的泡泡已經夠好，這 5 張可以跳過。三個顏色要一眼分得出來，色盲玩家也分得出來，所以每色都有自己的小圖案。

| 檔名 | 物件段 |
|---|---|
| `bubble_red` | `a glossy translucent coral-red glass bubble with a small embossed heart shape inside, warm and juicy.` |
| `bubble_blue` | `a glossy translucent ocean-blue glass bubble with a small embossed water-drop shape inside, cool and clear.` |
| `bubble_yellow` | `a glossy translucent sunny-yellow glass bubble with a small embossed star shape inside, bright and cheerful.` |
| `bubble_bomb` | `a round black iron bomb ball with a small gold star emblem and a short curled fuse with a tiny spark on top.` |
| `bubble_rainbow` | `a glossy pastel prism glass bubble softly refracting rainbow colors in swirls, with a tiny sparkle.` |

---

## 八、第 5 批：小精靈、介面圖示、電腦版背景（11 張）

### 小精靈（用 F 段，比例 1:1）

新手關帶路的角色。**都要面向右邊**（程式需要時會左右翻轉）。

| 檔名 | 物件段（接在 F 段後面） |
|---|---|
| `fairy_point` | `an original tiny sea-foam fairy girl, about the size of a thumb, with short wavy aqua hair, a little scallop-shell hairpin, translucent iridescent wings shaped like fish fins, a soft cream dress made of petals, floating in the air and pointing forward to the right with one hand, cheerful and helpful, facing right.` |
| `fairy_cheer` | `the same original sea-foam fairy as the reference, floating and cheering with both arms raised, eyes closed in a happy smile, a few tiny sparkles around her, facing right.` |

### 介面圖示（用 E 段，比例 1:1）

| 檔名 | 中文 | 物件段 |
|---|---|---|
| `icon_coin` | 金幣 | `a thick round antique gold coin with a seashell embossed on its face, slightly tilted.` |
| `icon_pearl` | 珍珠 | `a single big lustrous pearl with soft pink-white iridescence resting in a tiny open clam shell.` |
| `icon_star_on` | 星星（拿到） | `a chunky puffy five-pointed star in warm golden yellow with rounded tips, glossy.` |
| `icon_star_off` | 星星（沒拿到） | `a chunky puffy five-pointed star with rounded tips in faded sandy beige matte clay, dull and empty-looking.` |
| `icon_star_gold` | 金色星（困難模式） | `a chunky puffy five-pointed star with rounded tips in polished rose-gold metal with a sparkle and a thin ring of tiny pearls around it, more precious than a normal star.` |
| `icon_lock` | 鎖 | `a small chunky antique brass padlock with a rounded body and a tiny keyhole.` |
| `icon_shots` | 剩下泡泡數 | `a small cluster of three glossy bubbles in coral red, ocean blue and sunny yellow huddled together.` |
| `icon_settings` | 設定 | `a small brass ship's wheel with rounded handles.` |

### 電腦版背景（比例 16:9，橫的）

電腦寬螢幕時放在機台左右兩邊的背景，主選單也會用。

```
A cozy miniature diorama seaside scene, wide 16:9, soft and slightly out of focus
like a shallow depth-of-field photo of a tabletop model, so it stays in the
background: a sunny beach cove with gentle turquoise waves, a small wooden pier,
a few palm trees and beach huts at the far left and far right edges,
soft fluffy clouds, warm late-afternoon light from the upper left.
The center third is calm empty sand and sea with nothing important,
because a game machine will be placed on top of it.
Muted warm palette (sand beige, honey, sea-glass teal, faded coral),
hand-crafted tabletop model look, no people, no text, no logos, no UI.
```

---

## 九、第 6 批（選做）：寵物 4 隻 × 3 個動作（12 張）

第 3 階段才會用到。repo 裡已經有舊的貓、柴犬、兔子、倉鼠圖，如果你喜歡舊圖可以不用重畫。要重畫的話用 F 段，比例 1:1，**同一隻的三張要附上第一張當參考**。

| 寵物 | 角色描述（三張都要放） | 動作 `_idle` | 動作 `_cast`（放大招） | 動作 `_cheer`（過關） |
|---|---|---|---|---|
| `pet_cat` 貓 | `a chubby cream-and-orange tabby kitten wearing a tiny sailor collar` | `sitting and looking up curiously` | `swiping a paw forward with a small arc of sparkles, determined face` | `jumping with both paws up, eyes closed, happy` |
| `pet_shiba` 柴犬 | `a fluffy tan-and-cream shiba puppy with a little red scarf` | `sitting proudly with tail curled` | `barking with a tiny black bomb with a lit fuse floating in front of it` | `spinning happily with tongue out` |
| `pet_rabbit` 兔子 | `a soft white bunny with pink inner ears holding a tiny paintbrush` | `standing and holding the paintbrush` | `splashing a swirl of coral, blue and yellow paint from the brush` | `hopping with ears flopping, smiling` |
| `pet_hamster` 倉鼠 | `a round golden hamster with big cheeks and a tiny backpack` | `sitting and nibbling a sunflower seed` | `holding up a shining gold marble above its head` | `rolling on its back laughing` |

完整提示詞 = F 段 + 角色描述 + `, ` + 動作。例如：
`…The character is: a chubby cream-and-orange tabby kitten wearing a tiny sailor collar, sitting and looking up curiously.`

---

## 十、常見問題

- **背景不是純色或有漸層**：在最後加一句 `The background must be one perfectly flat solid color with no shadow, no gradient and no texture.`
- **畫了地板或場景**：加一句 `Do not draw any ground, table, sand or scenery around the object.`
- **出現文字或數字**：加一句 `Absolutely no letters, numbers or writing anywhere in the image.`
- **風格跑掉**（太寫實或太卡通）：確認有附參考圖，並加一句 `Keep it a cute hand-painted miniature figurine, not realistic and not flat cartoon.`
- **洞口變成斜的**：加一句 `Camera looks straight down, the hole is a perfect circle, not an ellipse.`
