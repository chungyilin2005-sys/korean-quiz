# 說法階梯｜韓文敬語與半語練習

給自學韓文的高中生練習「同一個意思的不同說法」：語體（합쇼체／해요체／반말）、敬語詞、口語縮約。

## 使用方式

直接開啟網站，建議依序：說明 → 語體階梯 → 敬語詞 → 半語與縮約 → 錯題本。每個韓文句子旁的喇叭可播放發音；金色底線是敬語部分。錯題紀錄存在目前這台裝置的瀏覽器裡。

## 上傳到 GitHub Pages

1. 在 GitHub 建立新的儲存庫，名稱建議 `korean-quiz`。
2. 把這個資料夾**裡面的全部檔案與 tools 資料夾**上傳到儲存庫最外層。完成後，儲存庫首頁應該直接看到 `index.html`，而不是再多一層資料夾。
3. Settings → Pages → Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
4. 約一分鐘後開啟 `https://chungyilin2005-sys.github.io/korean-quiz/`。

更新後畫面沒變，請按 Ctrl＋F5。

## 修改題目

題目寫在 `index.html` 的 `LADDER`、`VOCAB`、`BANMAL`、`CONTRACT` 常數中。新增項目請加在陣列最後，改完執行 `node tools/check.mjs` 檢查。詳細規則見 `AGENTS.md`。
