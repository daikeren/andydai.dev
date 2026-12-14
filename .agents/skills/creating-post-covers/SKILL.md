---
name: creating-post-covers
description: "Creates, backfills and verifies editorial cover images for andydai.dev posts. Use for 文章封面、補首圖、幫這篇生圖 or blog cover art. Excludes homepage artwork, inline figures and social OG cards."
argument-hint: "[post path, abbrlink, or missing]"
---

# 文章封面

每篇畫一個只有讀完這篇才會想到的畫面。中英文共用一張無字插畫。統一印刷質感，構圖跟著文章換。

## 找文章

先讀 `PRODUCT.md`。從 repo root 執行 `covers=.agents/skills/creating-post-covers/scripts/covers.mjs`。指定文章就讀該篇的 `abbrlink`（空值才用 Astro 的 `post.id`）。批次補圖先跑 `pnpm build`，再跑 `node "$covers" check`。它從兩個首頁列出缺圖的公開文章，每個 slug 只列一次；缺圖時會回傳非零。草稿只在指定時處理。

`src/components/PostCover.astro` 自動讀取 `src/content/posts/_images/covers/<slug>.webp`。先查這個檔案，已有就沿用，除非作者指定重畫。英文檔名的 `-en` 不屬於共用的 abbrlink。不改 frontmatter、內文或 OG 卡。

## 從文章選畫面

讀主張、案例和結論，找出一個具體物件或動作，想好讀者要看見哪個矛盾。先看資料夾裡兩張相鄰文章的圖，換一種構圖。若把標題換成另一篇 AI 文章也成立，回去找更具體的細節。

- 實作經驗用實物。`coding-agent-personal-software` 畫四排 MIDI pads，完成後還亮著的綠燈就是文章裡的 unread 狀態。
- 流程或系統邊界可用剖面、軌道、工程圖。`after-the-ai-poc` 用缺了一階的樓梯，把 demo 到上線的落差留白。
- 觀念對比可以讓線條、比例、重複中的例外直接說話。`code-is-cheap-main-is-not` 把大量分支收進一條醒目的主線。

用深墨藍 `#112139` 壓住畫面，搭鈷藍 `#164bbd`、暖白 `#fffced`，用朱紅 `#f44a24` 或文中有意義的顏色點出焦點。底色可換。大色塊、俐落輪廓、網點或細紙紋，避免機器人、發光大腦、假 UI、標題、品牌字和浮水印。手機縮圖會把左右各裁掉約 11%，關鍵動作留在中間 1120×800。

## 製圖與交付

每次生成一張不透明橫圖。給生圖工具的 brief 寫清楚「主體正在做什麼、哪個細節出乎意料、視角、畫面中心、油墨配色、無字、比例 1.8:1」。參考圖只借印刷質感。需要精準幾何或生圖服務不可用時，用暫存繪圖程式逐篇作畫，例如用 Cairo 在 2880×1600 畫色版後輸出 PNG。

1. 跑 `node "$covers" finish /tmp/art.png /tmp/<slug>.webp`。平塗原稿在最後加 `--grain` 模擬紙紋，已有質感的圖不要重複加。輸出會置中裁成 1440×800。
2. 看成品全圖，再看 `magick /tmp/<slug>.webp -gravity center -crop 1120x800+0+0 +repage -resize 112x80 /tmp/thumb.png`。縮小後看不出主體就簡化或移動焦點。批次用 `magick montage` 按文章順序排在一起看，避免連續幾張像套版。
3. 只把選定的 WebP 放進 covers 目錄。跑 `pnpm build && node "$covers" check`，確認這次的 slug 在列表和文章頁都有圖。保留 build 更新的 `src/assets/lqip-map.json`。用瀏覽器看首頁與文章頁，附上預覽供作者挑圖。
