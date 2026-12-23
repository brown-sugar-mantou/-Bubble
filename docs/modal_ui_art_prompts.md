# 彈窗 UI 模組化美術生圖規格書（-Bubble）

> **⚠️ 已過時（V5 起）**：`assets/ui/` 的整張原始圖與 `tools/slice_assets.py` 切圖工具已移除。
> 現在的流程：把**切好的成品圖**（PNG／JPG）用原檔名放進 `assets/sliced/` 對應資料夾，
> 再執行 `python3 tools/build_webp.py` 轉成遊戲實際載入的 `.webp`（原檔會被刪除）。
> 新增的檔名需同步登記到 `src/assets.js`。本文的畫風與構圖描述仍可作為生圖參考。

本文件用於為《泡泡連環爆 × 狂熱升級》的 5 個功能彈窗（關卡預覽、成長與流派配置、設定、暫停、過關／失敗結算）以及遊戲內確認彈窗產出統一畫風的**模組化空白 UI 素材**。

所有圖檔完成後請放入 `assets/ui/`，即可搭配 `tools/slice_assets.py` 自動切圖，並以 CSS 9-slice（九宮格）無損套用至所有手機（含 iPhone SE）與桌面寬螢幕。

---

## 一、素材總覽清單

| 狀態 | 優先度 | 輸出檔名（放 `assets/ui/`） | 尺寸 | 排版 | 用途 | 建議參考圖（Reference） |
| :---: | :---: | :--- | :---: | :---: | :--- | :--- |
| `[ ]` | 必做 | `ui_modal_frame_light.png` | `1024×1024` | 單張置中 | 淺色空白九宮格彈窗框 | `assets/ui/ui_panels_light_dark_2x2.png`（淺色） |
| `[ ]` | 必做 | `ui_modal_frame_dark.png` | `1024×1024` | 單張置中 | 深色空白九宮格彈窗框 | `assets/ui/ui_panels_light_dark_2x2.png`（深色） |
| `[ ]` | 必做 | `ui_modal_buttons_sheet.png` | `1024×1024` | 3 列 × 2 欄 | 6 色空白 3D 膠囊按鈕 | `assets/ui/ui_core_kit_light.png` |
| `[ ]` | 必做 | `ui_modal_ribbons_sheet.png` | `1024×1024` | 4 列 × 1 欄 | 4 色空白頂部捲曲緞帶 | `assets/ui/ui_panels_light_dark_2x2.png` |
| `[ ]` | 選配 | `ui_modal_parts_sheet.png` | `1024×1024` | 3 列 × 3 欄 | 關閉鈕、頁籤、插槽、鎖頭 | `assets/ui/ui_panels_light_dark_2x2.png` |

> **免重畫（直接複用現有已切圖素材）**：
> - 4 隻寵物立繪（`01_idle`、`06_victory`、`09_danger`）
> - Boss 史萊姆王（`w1_slime_01_idle`）
> - 12 張天賦徽章（`assets/sliced/ui/badges/badge_*.png`）
> - 星星／金幣／泡泡／頂部圓形按鈕（`icon_star_on/off`、`icon_coin`、`bubble_*`、`btn_*`）

---

## 二、共同出圖規範（必看）

1. **格式**：PNG、RGBA **透明背景**、`1024×1024`。
   - 若生圖系統不支援透明底，請改用**純白 `#FFFFFF` 或純品紅 `#FF00FF`** 單色無漸層背景（後續由腳本統一去背）。
2. **嚴禁內建內容**：不可有任何文字、數字、英文字母、箭頭、金幣、星星、愛心、內部 3×3 凹槽格子線、浮水印。
3. **不要外投影（No outer drop shadow）**：外框立體陰影由 CSS `filter: drop-shadow()` 處理，避免切圖灰邊與九宮格接縫。
4. **元件間距**：精靈表（圖 3、4、5）各元件之間請保留足夠透明留白，彼此完全不碰觸、不重疊。
5. **共用 Negative Prompt（若生圖系統支援反向提示詞）**：

```text
text, letters, numbers, typography, watermark, logo, signature, icons, coins, stars inside panel, arrows, inner grid, 3x3 slots, checkboxes, buttons attached to panel, tabs attached to panel, ribbon attached to panel, outer drop shadow, cast shadow, ground shadow, perspective distortion, 3D tilt, isometric, asymmetric, blurry, lowres, messy lines, realistic photo, noisy background, checkerboard pattern
```

---

## 三、逐張生圖規格與 Prompt

### 圖 1：`assets/ui/ui_modal_frame_light.png`（必做｜淺色九宮格底板）

- **色調基準**：蘇打奶油貝殼風（奶油金立體邊框、暖棕描邊、冰藍白平滑純色內底）。
- **結構要求**：
  - 單張**正方形置中**，四周留約 8%～12% 透明邊距。
  - 四條外邊**筆直對稱**，邊框粗細均勻（約佔面板邊長 10%～12%），方便 CSS `border-image` 任意拉高拉寬。
  - 小貝殼／迷你金星裝飾**僅放在四個角落邊框內**。
  - **不要**頂部頁籤、**不要**緞帶、**不要**底部按鈕凸起、**不要**內部格子。
- **後續切圖輸出**：`assets/sliced/ui/modals/frame_light.png`

**English Prompt：**
```text
Single blank square mobile game UI panel frame for 9-slice scaling, centered with generous transparent margin, front orthographic flat view, matching the exact art style of the reference light-theme panel: warm cream-gold beveled rounded border with crisp warm brown outline, soft pale ice-blue smooth completely empty flat interior surface. Tiny subtle decorative cream seashell and mini golden star accents strictly tucked inside the four corner rims only. Perfectly symmetrical, straight horizontal and vertical edges of uniform thickness for 9-slice. NO tabs on top, NO ribbon banner, NO bottom button protrusion, NO inner grid slots, NO boxes, NO icons, NO stars in center, NO text, NO numbers, NO outer drop shadow. Casual cute soda beach bubble shooter game UI, clean vector-like hand-painted illustration, isolated on fully transparent background.
```

**中文 Prompt（備用）：**
```text
單張純空白的正方形手遊 UI 彈窗底板，專供九宮格（9-slice）縮放使用，置中且四周保留充足透明邊距，正面完全平視。風格完全比對參考圖的淺色面板：暖奶油金色立體斜角圓角外框、俐落暖棕色描邊、極淡冰藍白色光滑且完全空白平坦的內部底面。僅在四個角落的邊框上點綴極小的奶油色貝殼與迷你金星裝飾。左右上下完全對稱，四條邊筆直且粗細均勻。嚴禁頂部頁籤、緞帶橫幅、底部凸起按鈕、內部格子凹槽、任何圖示、文字、數字與外投影。可愛清新蘇打海灘泡泡龍手遊 UI，乾淨手繪質感，透明背景去背。
```

---

### 圖 2：`assets/ui/ui_modal_frame_dark.png`（必做｜深色九宮格底板）

- **色調基準**：星夜藍金寶石風（香檳古銅金立體邊框、深靛藍描邊、深藍平滑純色內底、四角微發光冰藍菱鑽）。
- **結構要求**：與圖 1 完全相同（單張正方形置中、四邊筆直對稱、中間完全空白）。
- **後續切圖輸出**：`assets/sliced/ui/modals/frame_dark.png`

**English Prompt：**
```text
Single blank square mobile game UI panel frame for 9-slice scaling, centered with generous transparent margin, front orthographic flat view, matching the exact art style of the reference dark-theme panel: muted champagne-gold and antique brass beveled rounded border with crisp deep navy outline, smooth deep slate-indigo completely empty flat interior surface. Tiny glowing cyan diamond gem accents strictly tucked inside the four corner rims only. Perfectly symmetrical, straight horizontal and vertical edges of uniform thickness for 9-slice. NO tabs on top, NO ribbon banner, NO bottom button protrusion, NO inner grid slots, NO boxes, NO icons, NO stars in center, NO text, NO numbers, NO outer drop shadow. Casual cute starry-night bubble shooter game UI, clean vector-like hand-painted illustration, isolated on fully transparent background.
```

**中文 Prompt（備用）：**
```text
單張純空白的正方形手遊 UI 彈窗底板，專供九宮格（9-slice）縮放使用，置中且四周保留充足透明邊距，正面完全平視。風格完全比對參考圖的深色面板：柔和香檳金與古銅金立體斜角圓角外框、俐落深靛藍描邊、深石板靛藍色光滑且完全空白平坦的內部底面。僅在四個角落的邊框上點綴極小的發光冰藍色菱形寶石。左右上下完全對稱，四條邊筆直且粗細均勻。嚴禁頂部頁籤、緞帶橫幅、底部凸起按鈕、內部格子凹槽、任何圖示、文字、數字與外投影。可愛星夜泡泡龍手遊 UI，乾淨手繪質感，透明背景去背。
```

---

### 圖 3：`assets/ui/ui_modal_buttons_sheet.png`（必做｜6 色空白 3D 膠囊按鈕）

- **排版（3 列 × 2 欄，大小比例完全一致，彼此留寬透明間距）**：

| | 左欄（Col 1） | 右欄（Col 2） |
| :--- | :--- | :--- |
| **Row 1** | 桃粉紅（主按鈕：出發／下一關／繼續） | 琥珀金橘（購買／重玩） |
| **Row 2** | 翡翠薄荷綠（已裝備／出戰中） | 蘇打天藍（調整徽章／次要行動） |
| **Row 3** | 柔灰藍（回小島／取消） | 珊瑚紅（重置進度／危險確認） |

- **後續切圖輸出**：`assets/sliced/ui/modals/btn_{pink,amber,green,blue,gray,red}.png`

**English Prompt：**
```text
Game UI sprite sheet of 6 blank glossy 3D pill-shaped buttons arranged in a neat 2 columns by 3 rows grid with wide transparent spacing between every button, front flat view, identical size and proportions, matching cute casual bubble shooter UI style with crisp outlines, soft cream-white top specular highlight, and thick 3D bottom beveled rim.
Row 1: vibrant coral-pink glossy button (left), warm golden-amber orange button (right).
Row 2: fresh emerald-mint green button (left), bright soda sky-blue button (right).
Row 3: soft muted slate-blue-gray button (left), bright warm coral-red button (right).
Every button is 100% completely blank inside, NO text, NO letters, NO icons, NO arrows, NO symbols, NO outer drop shadow. Clean hand-painted glossy mobile game UI asset sheet, isolated on fully transparent background.
```

**中文 Prompt（備用）：**
```text
手遊 UI 精靈圖表，包含 6 顆純空白、大小與比例完全一致的果凍光澤 3D 膠囊按鈕，整齊排列為 3 列 × 2 欄，每顆按鈕之間保留寬敞透明間距，正面平視。可愛休閒泡泡龍 UI 畫風，俐落描邊、頂部有柔和乳白橢圓高光、底部有厚實立體斜邊。
第 1 列：活力桃粉紅（左）、溫暖琥珀金橘（右）。
第 2 列：清新翡翠薄荷綠（左）、明亮蘇打天藍（右）。
第 3 列：柔和灰藍（左）、明亮珊瑚紅（右）。
每顆按鈕內部 100% 空白，嚴禁文字、字母、圖示、箭頭、符號與外投影。乾淨手繪光澤質感，透明背景去背。
```

---

### 圖 4：`assets/ui/ui_modal_ribbons_sheet.png`（必做｜4 色空白頂部捲曲緞帶）

- **排版（4 列 × 1 欄，由上到下垂直置中排列，彼此留寬透明間距）**：
  1. `Row 1`：淺色奶油象牙金邊緞帶（一般淺色彈窗）
  2. `Row 2`：深色星夜深藍香檳金邊緞帶（一般深色彈窗）
  3. `Row 3`：華麗亮金桃橘慶祝緞帶（過關結算）
  4. `Row 4`：柔和暮藍紫銀藍邊緞帶（失敗結算）
- **後續切圖輸出**：`assets/sliced/ui/modals/ribbon_{light,dark,victory,defeat}.png`

**English Prompt：**
```text
Game UI sprite sheet of 4 blank curved horizontal title ribbon banners stacked vertically (4 rows, 1 column) with wide transparent spacing between each banner, front flat view, perfectly symmetrical with gently folded swallowtail ends on left and right, matching cute casual bubble shooter UI art style with crisp outlines and soft glossy shading.
Row 1 (top): warm cream-ivory ribbon with golden-beige trim and brown outline.
Row 2: deep starry slate-navy ribbon with muted champagne-gold trim.
Row 3: bright celebratory radiant gold and warm peach-orange ribbon with subtle sparkle sheen.
Row 4 (bottom): soft calm twilight blue-lavender ribbon with silver-blue trim.
Every ribbon is 100% completely blank, NO text, NO icons, NO stars, NO outer drop shadow. Clean hand-painted mobile game UI asset sheet, isolated on fully transparent background.
```

**中文 Prompt（備用）：**
```text
手遊 UI 精靈圖表，包含 4 條純空白的微弧形橫向捲曲標題緞帶，由上到下整齊排列為 4 列 × 1 欄，每條之間保留寬敞透明間距，正面平視。左右完全對稱，兩端為可愛的燕尾折疊造型，搭配俐落描邊與柔和光澤，風格一致於可愛休閒泡泡龍 UI。
第 1 條（最上）：暖奶油象牙白緞帶配淺金邊與暖棕描邊。
第 2 條：深星夜石板藍緞帶配柔和香檳金邊。
第 3 條：歡慶亮金色漸層暖桃橘緞帶，帶細緻微光感。
第 4 條（最下）：柔和沉靜暮藍紫緞帶配銀藍邊。
每條緞帶內部 100% 空白，嚴禁文字、圖示、星星與外投影。乾淨手繪質感，透明背景去背。
```

---

### 圖 5：`assets/ui/ui_modal_parts_sheet.png`（選配加分｜9 個模組化小零件）

- **排版（3 列 × 3 欄，彼此留寬透明間距）**：

| | 左欄（Col 1） | 中欄（Col 2） | 右欄（Col 3） |
| :--- | :--- | :--- | :--- |
| **Row 1（淺色）** | 圓形 `✕` 關閉鈕（暖棕 `✕`） | 選中書籤頁籤（亮冰藍白） | 未選中書籤頁籤（暖奶油棕） |
| **Row 2（深色）** | 圓形 `✕` 關閉鈕（淺金 `✕`） | 選中書籤頁籤（亮石板藍） | 未選中書籤頁籤（暗深靛藍） |
| **Row 3（通用）** | 淺色圓形空白徽章插槽 | 深色圓形空白徽章插槽 | 可愛金色小鎖頭（上鎖狀態） |

- **後續切圖輸出**：
  - `btn_close_light.png` / `btn_close_dark.png`
  - `tab_active_light.png` / `tab_inactive_light.png`
  - `tab_active_dark.png` / `tab_inactive_dark.png`
  - `socket_light.png` / `socket_dark.png`
  - `icon_lock.png`

**English Prompt：**
```text
Game UI sprite sheet of 9 small modular UI parts arranged in a neat 3 columns by 3 rows grid with wide transparent spacing between items, front flat view, matching the reference light cream-gold and dark starry-navy-gold bubble shooter UI panels, crisp outlines, hand-painted glossy style, NO outer drop shadow, NO text.
Row 1 (light cream-gold theme): circular close button with crisp brown X mark (left), single blank active folder tab in bright pale ice-blue with cream-gold top and side border (center), single blank inactive folder tab in warm muted tan-cream (right).
Row 2 (dark starry-navy-gold theme): circular close button with crisp pale-gold X mark (left), single blank active folder tab in luminous slate-blue with champagne-gold top and side border (center), single blank inactive folder tab in darker muted navy (right).
Row 3 (shared icons): blank circular recessed badge socket in light pale-blue with cream-gold rim (left), blank circular recessed badge socket in dark navy with champagne-gold rim (center), cute small glossy golden padlock icon closed (right).
Isolated on fully transparent background.
```

**中文 Prompt（備用）：**
```text
手遊 UI 精靈圖表，包含 9 個模組化小零件，整齊排列為 3 列 × 3 欄，每個零件之間保留寬敞透明間距，正面平視。風格完全比對參考圖的淺色奶油金與深色星夜藍金泡泡龍 UI，俐落描邊、手繪光澤質感，嚴禁外投影與文字。
第 1 列（淺色）：圓形關閉鈕附暖棕色 X（左）、空白選中狀態書籤頁籤為亮冰藍白配奶油金邊框（中）、空白未選中書籤頁籤為暖奶茶奶油色（右）。
第 2 列（深色）：圓形關閉鈕附淺金色 X（左）、空白選中狀態書籤頁籤為亮石板藍配香檳金邊框（中）、空白未選中書籤頁籤為暗深靛藍色（右）。
第 3 列（通用）：淺色圓形內凹空白徽章插槽配奶油金邊（左）、深色圓形內凹空白徽章插槽配香檳金邊（中）、可愛小巧亮金色閉合鎖頭圖示（右）。
透明背景去背。
```

---

## 四、產圖後交付流程

1. 優先產出 **圖 1～圖 4**（**圖 5** 可一起或後續補做）。
2. 將 PNG 放入 `assets/ui/`（或直接上傳到對話中）。
3. 確認對稱度、去背品質與無多餘文字後：
   - 擴充 `tools/slice_assets.py` 切圖並更新 `src/assets.js` 預載清單。
   - 以 9-slice 與立體元件重繪 5 個彈窗（含品字形 3 星彈跳動畫、寵物／Boss 立繪、3 格徽章插槽、天賦 5 格等級燈號、暫停快捷音訊鈕、Toast 與遊戲內確認彈窗）。
   - 於桌面與 iPhone 尺寸實測後推送至 `main`。
