# 改外觀：由低到高五級

要改某個地方長怎樣，從第 1 級開始試，做得到就停，不要跳級。每一級都**不覆寫元件 class**。

1. **元件參數**：`variant`、`size`、`tone` 等（`npx amoebic explain <元件>` 看有哪些）。例：按鈕改小 → `size="sm"`。
2. **積木參數**：排列與間距用 `data-gap`、`data-cols`、`data-align`；卡片用 `.ly-panel`。例：卡片間距鬆一點 → `data-gap="5"`。
3. **局部 token**：在元件外層設 token，只影響裡面。例：這一區的欄位矮一點 → 專案樣式寫 `.compact { --control-height-md: var(--control-height-sm); }`，外層加 `class="compact"`。狀態色用 `--state-*`、尺寸用 `--control-*`，值也用 token。
4. **全站 token**：在 `:root` 改，所有元件一起變；或到元件牆調好外觀再下載（產生 `appearance.json`）。
5. **以上都做不到**：結構、狀態、行為要變，表示套件少了這個用法 → 照 [missing-component.md](missing-component.md) 寫草稿、回報使用者，不要自己改套件或覆寫 class。

## 鎖定的外觀
`node_modules/@wucarson/amoebic-styles/appearance.json` 寫 `locked: true` 時，第 3、4 級也不能用：不要改 token、`data-ui`、套件樣式檔；要換外觀回元件牆調好再下載。

## 顏色的用途
- 介面本身（底色、框線、文字）：用 `--color-*`，不要自己挑色。
- 狀態（成功、警告、錯誤）：用元件的 `tone`，並一定附文字，不能只靠顏色。
- 資料本身的顏色（使用者自選的標籤色）：可以寫死，但要加例外註解寫原因。
