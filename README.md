# PixelPalette 使用說明與設計說明

## Webpage Link

[PixelPalette Webpage](https://pixelpalette-linda.web.app)

### Scoring

| **Basic components** | **Score** | **Check** |
| :------------------- | :-------: | :-------: |
| Basic control tools  |    20%    |     Y     |
| Text input           |    10%    |     Y     |
| Cursor icon          |    5%     |     Y     |
| Refresh button       |    5%     |     Y     |

| **Advanced tools**     | **Score** | **Check** |
| :--------------------- | :-------: | :-------: |
| Different brush shapes |    15%    |     Y     |
| Image tool             |    5%     |     Y     |
| Download               |    5%     |     Y     |
| Layer Management       |    10%    |     Y     |

| **Other useful widgets** | **Score** | **Check** |
| :----------------------- | :-------: | :-------: |
| Canvas custom size       |   0~10%   |     Y     |
| Bucket tool              |   0~10%   |     Y     |
| Watercolor brush         |   0~10%   |     Y     |
| Eyedropper               |   0~10%   |     Y     |
| Canvas zoom              |   0~10%   |     Y     |
| Background / transparent eraser |   0~10%   |     Y     |
| Layers background / opacity / movement |   0~10%   |     Y     |

## 一、專案介紹

本專案為一個基於 HTML5 Canvas 開發的網頁繪圖工具，目標是模擬簡化版的繪圖軟體（類似 Photoshop / Procreate）。除了完成課堂要求的基本功能外，也進一步實作多種進階功能（如 Watercolor、Bucket、Layer 系統），提升使用體驗與完整度。在設計上特別強調操作直覺性（UX）與工具整合性，使使用者能在單一頁面完成所有繪圖操作。

## 二、系統架構設計

本系統採用「單頁式應用（SPA）」設計，所有功能集中於同一頁面，透過 JavaScript 控制畫面切換，全網站的內容皆可隨著視窗大小自主適應。

### 1. 首頁

![首頁](pixelpalette_md_assets/media/image1.png)

網頁簡單介紹與漂亮背景，按下 start 可進入畫布大小設定。

### 2. 畫布大小設置（Bonus）

<table>
<tr>
<td><img src="pixelpalette_md_assets/media/image2.png" alt="畫布大小設置-1" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image3.png" alt="畫布大小設置-2" width="100%"></td>
</tr>
</table>

提供預設 4:5（400px × 500px）、16:9（1600px × 900px）、Custom（自主輸入畫布大小），滑鼠移到選項上方會有 hover 效果。

### 3. 繪圖主畫面

Canvas 部分採用「多 Layer 架構」，每個 Layer 由兩個 canvas 組成：

- `rasterCanvas`：負責實際像素繪圖（筆刷、橡皮擦、填色）
- `objectsCanvas`：負責可編輯物件（文字、圖片、形狀）

這樣設計的原因是：

- 將「不可逆繪圖」與「可編輯物件」分離
- 避免重繪整個畫布，提高效能
- 方便實作 Undo / Redo 與物件操作

![繪圖主畫面](pixelpalette_md_assets/media/image4.png)

## 三、功能說明（Features）

### Basic Tools

#### 1. Brush & Color Selector

![Brush & Color Selector](pixelpalette_md_assets/media/image5.png)

- 筆刷功能：點擊筆的圖案，在畫布上長按即可直接畫上去。
- 選色盤功能：點選可切換筆的顏色（被選中的顏色會被框起來：UX），滑桿可調整筆刷粗細。

#### 2. Eraser

![Eraser](pixelpalette_md_assets/media/image6.png)

點擊橡皮擦的圖案，在畫布上長按即可擦除，分成擦掉後會變成透明（直接看到下面一層），與擦掉後不會影響底色的選項（Bonus），滑桿可調整橡皮擦大小。

#### 3. Undo / Redo / Clean（Refresh Button）

<table>
<tr>
<td><img src="pixelpalette_md_assets/media/image7.png" alt="Undo" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image8.png" alt="Redo" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image9.png" alt="Clean" width="100%"></td>
</tr>
</table>

點按 undo：回到上一步；redo：下一步；clean：清理畫布。

#### 4. Text Tool

<table>
<tr>
<td><img src="pixelpalette_md_assets/media/image10.png" alt="Text Tool-1" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image11.png" alt="Text Tool-2" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image12.png" alt="Text Tool-3" width="100%"></td>
</tr>
</table>

點擊工具列的 T 開啟文字模式，選擇字形大小與字體（有四種字體可選擇），在提示框內輸入文字後，可以調整文字位置與旋轉，點擊任意地方就可以完成輸入。

#### 5. Cursor Icon

![Cursor Icon](pixelpalette_md_assets/media/image13.png)

共有 11 種功能可選擇（滑鼠、筆、水彩、填滿、橡皮擦、文字、三種形狀、下載、插入圖片），按照目前滑鼠功能在背後有灰色圈圈（UX 設計）。

### Advanced Tools

#### 1. Different Shape Tools（Rectangle / Circle / Triangle）

<table>
<tr>
<td><img src="pixelpalette_md_assets/media/image14.png" alt="Shape Tool-1" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image15.png" alt="Shape Tool-2" width="100%"></td>
</tr>
</table>

點取工具列的三角形、圓形或正方形，即可在畫布上拖曳出不同大小的形狀，可以自選顏色、填滿或空心和線條粗細（Bonus），貼上後畫筆可以畫在上面，橡皮擦也可以擦掉。

#### 2. Image Tools

<table>
<tr>
<td><img src="pixelpalette_md_assets/media/image16.png" alt="Image Tool-1" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image17.png" alt="Image Tool-2" width="100%"></td>
</tr>
<tr>
<td><img src="pixelpalette_md_assets/media/image18.png" alt="Image Tool-3" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image19.png" alt="Image Tool-4" width="100%"></td>
</tr>
</table>

點取工具列的照片圖示，可以選取本機圖片貼上，或是貼上剪貼簿內容（Ctrl + V）（Bonus），可以旋轉、調整大小，貼上後畫筆、橡皮擦都可以對圖片使用。

#### 3. Download

![Download](pixelpalette_md_assets/media/image20.png)

點選底下的儲存圖示，可以將所有 layer 的背景色、透明度、先後顯示順序合成一張 PNG 下載。

#### 4. Layer Management（可向左收起，Bonus）

<table>
<tr>
<td><img src="pixelpalette_md_assets/media/image21.png" alt="Layer Management-1" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image22.png" alt="Layer Management-2" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image23.png" alt="Layer Management-3" width="100%"></td>
</tr>
</table>

按加號可以無限制加圖層，眼睛控制此圖層是否可視，點按切換成不可視，該圖層會暗掉。白色框起來的是目前所在圖層。圖層可選擇底色（底色可選擇吸取頁面上任意像素的顏色，Bonus）和透明度（Bonus），適當調整透明度可讓下方圖層的顏色顯現。圖層可交換前後次序（Bonus），點選後拖曳即可，在即將插入的位置有白線提示（UX）。

## 四、加分功能（Bonus Features）

### 1. Canvas Custom：控制畫布大小

<table>
<tr>
<td><img src="pixelpalette_md_assets/media/image24.png" alt="Canvas Custom-1" width="100%"></td>
<td><img src="pixelpalette_md_assets/media/image25.png" alt="Canvas Custom-2" width="100%"></td>
</tr>
</table>

### 2. Bucket Tool

![Bucket Tool](pixelpalette_md_assets/media/image26.png)

可將封閉範圍填滿同一顏色，使用 flood fill 演算法，並加入 tolerance 控制填色範圍。

### 3. Watercolor Brush：模擬水彩效果（flow / wetness / opacity）

![Watercolor Brush](pixelpalette_md_assets/media/image27.png)

### 4. Eyedropper：吸取畫面顏色

![Eyedropper](pixelpalette_md_assets/media/image28.png)

### 5. Canvas Zoom：可放大縮小畫布，超出介面會用滾輪顯示

![Canvas Zoom](pixelpalette_md_assets/media/image29.png)

### 6. Background / Transparent Eraser

如前面所述。

### 7. Layers’ Background, Opacity, Movement

如前面所述。

## 五、實作難點與解決方式

### 1. Layer 系統設計

- 困難點：需要同時管理多個 canvas 並維持順序與同步。
- 解法：使用陣列管理 layers，並透過 DOM 順序控制顯示層級。

### 2. Undo / Redo

- 困難點：需要保存整個畫布狀態。
- 解法：建立 snapshot（包含 `imageData + objects`），並用 stack 管理歷史紀錄。

### 3. Bucket Fill（填色）

- 困難點：需自行實作 flood fill 並避免無限迴圈。
- 解法：使用 stack-based flood fill 並加入 tolerance 判斷。

### 4. Watercolor 效果

- 困難點：Canvas 本身不支援水彩。
- 解法：用多個 radial gradient 疊加模擬暈染效果。

### 5. 物件變形（scale / rotate）

- 困難點：需要處理座標轉換。
- 解法：使用 world / local 座標轉換來計算旋轉與縮放。

## 六、設計理念

本專案不只是完成作業要求，而是以「實際產品」為目標設計。

- 透過模組化架構（tool state / layer state / history system）提升可維護性。
- UI 採用極簡黑色風格，強調工具可視性與一致性。
- 在功能上盡量模擬真實繪圖軟體，以提升完整度與使用體驗。
