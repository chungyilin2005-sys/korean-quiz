# AGENTS.md｜說法階梯（韓文敬語與半語練習）

給接手修改本專案的 AI agent 閱讀。動手前請讀完「不可破壞的設計決策」和「修改後的檢查」兩節。完整需求與分期規劃見 `SPEC.md`（規格書）。

## 1. 專案概要

- 用途：給自學韓文的高中生練習「同一個意思的不同說法」——語體（합쇼체／해요체／반말／해라체）、敬語詞（尊敬語、謙讓語）、口語縮約。部署在 GitHub Pages。
- 使用者背景：已會韓文字母，韓文主要從韓劇、K-pop 自學。困惑來自劇中大量半語與縮約，和入門教材教的해요체對不上。因此例句與情境題刻意貼近影視對話。
- 建議儲存庫：`chungyilin2005-sys/korean-quiz`，網址 `https://chungyilin2005-sys.github.io/korean-quiz/`。
- 與 `vocab-quiz`（學測英文單字網站）是同一位維護者、同一個 GitHub 帳號，架構風格比照該專案，但為獨立 repo。
- 維護者：Billy，非專業工程師。說明請用**繁體中文、台灣用語**（例如「資料夾」「軟體」「講稿」），並交代前因後果，不要只給條列結論。

## 2. 檔案結構

```
index.html        整個網站（單一檔案：HTML＋CSS＋JS＋題庫資料）
icon-192.png      加到手機主畫面時的捷徑圖示
tools/check.mjs   題庫與出題檢查，node tools/check.mjs
SPEC.md           規格書（需求、功能、資料格式、驗收、分期）
README.md         給人看的使用與上傳說明
AGENTS.md         本檔
CLAUDE.md         只指向本檔
.nojekyll         讓 GitHub Pages 不經 Jekyll 處理
```

第一期題庫直接寫在 `index.html` 的 `<script>` 常數裡，**沒有 Excel 母檔，也沒有 data 資料夾**。改題目就是改這些常數。第二期若外移成 `data/*.json`＋Excel 母檔，屆時以母檔為唯一來源，並更新本檔。

## 3. 程式架構（index.html）

純 HTML＋原生 JavaScript，沒有框架、建置步驟或外部 CDN。`<script>` 依序分成以下區段，**區段標記註解不可刪改**，`tools/check.mjs` 靠它們切出程式：

| 區段標記 | 內容 |
|---|---|
| `/* ========= 資料 ========= */` | `LV`、`LV_RULE`、`SCENES`、`LADDER`、`VOCAB`、`BANMAL`、`CONTRACT`，以及依索引指派 id |
| `/* ========= 工具 ========= */` | `esc`、`markup`、`plain`、`shuffle`（Fisher–Yates）、`pick`、`say`、`ko`、`toast` |
| `/* ========= 發音 ========= */` | Web Speech API，`speak()`，找不到韓語語音時以 toast 提示 |
| `/* ========= 錯題本 ========= */` | `getWrong`、`addWrong`、`removeWrong`、`updateBadge` |
| `/* ========= 學習紀錄 ========= */` | 每日目標、連續天數、掌握進度、週報、備份（見第 5-1 節） |
| `/* ========= 出題 ========= */` | `qLadder`、`qVocab`、`qBanmal`、`qContract`、`makeQuestion`、`buildRound`、`MODULE_KEYS` |
| `/* ========= 測驗介面 ========= */` | `runQuiz(pane, keys, opts)` |
| `/* ========= 瀏覽介面 ========= */` | `browseLadder`、`browseVocab`、`browseBanmal`、`setupModule`、`renderWrong` |
| `/* ========= 路由 ========= */` | 以網址 `#hash` 切換畫面：`home`、`guide`、`ladder`、`vocab`、`banmal`、`wrong` |

- 另有 `#report`（學習週報）、`#backup`（備份／還原）兩個畫面，不在選單上，從首頁的按鈕進入。
- 點擊發音：任何帶 `data-say` 屬性的元素，由 document 層級的監聽器統一處理。
- 題目物件：`{key, prompt, ko?, zh?, choices:[{ko|text, ok}], explain, answerKo}`。`key` 格式為 `模組:id`，模組代號 `ladder`、`vocab`、`bm`（半語轉換）、`ct`（縮約）。
- 每輪 10 題，從模組全部項目洗牌後取前 10 個，每個項目隨機產生一種題型。

## 4. 資料格式

### 敬語標記 `{…}`

韓文字串中用大括號包住「敬語部分」，畫面上顯示為金色底線（`mark.hon`），朗讀與選項文字會用 `plain()` 去掉大括號。

- 標記單位是**整個詞**（例如 `{주무세요}`、`할머니{께서}`），不是單一音節。
- 在 `LADDER` 中標出所有尊敬語、謙讓語、含 -시- 的詞；在 `VOCAB` 例句中**只標該條要背的那一個詞**，而且必須剛好一個（出題時要挖空它）。

### LADDER（語體階梯）

`{zh, f, p, b, w?, note?, scenes?, trap?}`

- `f` 합쇼체、`p` 해요체、`b` 반말 三者必填；`w` 해라체選填，只在瀏覽模式顯示、不出題。
- `scenes`：`{f, p, b}`，覆寫預設情境。主角是長輩的卡片必須填，因為預設情境（如「新聞主播播報時說」）放在這些句子上不合理。
- `trap`：`{text, why}`，陷阱選項。用於「半語句尾＋該用敬語詞卻沒用」的錯誤，專門測兩個開關分開的觀念。

### VOCAB（敬語詞）

`{plain, hon, kind, zh, ex, exZh, trap, note?}`，`kind` 為 `尊敬`、`謙讓`、`規則`。`trap` 是挖空題中「文法說得通但不夠尊敬」的選項，必須是 `ex` 中 `{…}` 對應位置的非敬語形，且不能等於正解。

### BANMAL（해요체 → 반말）與 CONTRACT（縮約）

- `BANMAL`：`{p, b, zh, traps?, note?}`。`traps` 最多 2 個，是學生常犯的錯誤變化（例如 학생이에요 → 학생이어）。
- `CONTRACT`：`{c, full, ex, exZh, note?}`，`c` 為縮約形、`full` 為完整寫法。

### id 與錯題本

id 由陣列索引自動產生（`L0`、`V3`…）。**在陣列中間插入或刪除項目，後面項目的 id 會全部位移，學生既有錯題紀錄會對錯題目。**新增項目請一律加在陣列最後；要刪除時改成保留位置（例如加上停用旗標）或同時改版錯題本的 localStorage 鍵。

## 5. localStorage

- 鍵：`kq:wrong`，值為 `{ "模組:id": 答錯次數 }`。在錯題練習中答對一次即移除。
- 其他鍵：`kq:log`（每日題數）、`kq:seen`（答對過的項目）、`kq:name`（週報姓名），見 5-1。
- 本站與 `vocab-quiz` 同在 `chungyilin2005-sys.github.io` 網域下，**localStorage 是共用的**。本站一律使用 `kq:` 前綴，不可使用 `vq:`、`gp:`、`study:`（vocab-quiz 使用中）。

## 5-1. 激勵制度（2026-11，比照 vocab-quiz）

- 每日題數：`kq:log`，`{ "YYYY-MM-DD": { 模組代號: [作答題數, 答對題數] } }`，日期用裝置本地時間，模組代號 `ladder`、`vocab`、`bm`、`ct`。`runQuiz` 每答一題由 `logAnswer()` 記一筆，錯題練習也算。
- **不寫進 vocab-quiz 的 `study:log`**：vocab-quiz 首頁會把 `study:log` 裡所有題庫加總，寫進去會灌到英文網站的每日題數與週報。兩站的連續天數各算各的。
- 每日目標 `DAILY_GOAL = 20`（兩輪）。連續天數規則 `streakInfo()` 與 vocab-quiz 相同：每 7 天內可休息 1 天（`REST_GAP`），今天還沒過完不算休息。
- 已掌握：`kq:seen`（`{ "模組:id": 1 }`）中、而且目前不在 `kq:wrong` 裡的項目。因為錯題答對一次就移除，掌握數累積得比 vocab-quiz 快；第二期改錯題規則時會自動變嚴格。顯示在首頁和各單元標題下方（`.mast[data-src]`）。
- 首頁 `#study`：今日題數、連續天數、最近 5 週日曆、四個模組的掌握進度。測驗結果頁顯示 `goalLine()`。
- 週報 `#report`：本週／上週，可複製文字。姓名存在 `kq:name`。
- 備份 `#backup`：`{ app:'說法階梯', type:'kq-backup', v:1, exported, data }`，含 `BACKUP_KEYS`（`kq:log`、`kq:seen`、`kq:name`、`kq:wrong`）。還原一律合併：同一天同一模組取題數較多者，錯題取次數較多者，掌握取聯集，姓名只在本機沒填時帶入。vocab-quiz 的備份檔（`type:'study-backup'`）會被拒絕並提示到英文網站還原。
- 不做積分、排行榜（理由同 vocab-quiz）。

## 6. 不可破壞的設計決策

| 決策 | 理由 |
|---|---|
| 不使用外部套件、CDN 或網路字型 | 學校網路常擋 CDN，比照 vocab-quiz。韓文字型體積太大不內嵌，改用系統字型（Apple SD Gothic Neo、Malgun Gothic、Noto Sans KR） |
| 「對聽者的語體」與「對主角的尊敬」分開教、分開標示 | 這是本站的核心教學概念。語體用顏色（藍＝합쇼체、綠＝해요체、粉紅＝반말、紫＝해라체），敬語用金色底線，兩者不可混用 |
| 情境題的情境貼近韓劇、K-pop | 使用者從影視自學，情境要能和看劇經驗對應 |
| 避免「兩種說法都對」的題目 | 沒有老師可以解釋爭議。有疑義的題目寧可刪除，不要保留 |
| 陷阱選項以 `trap`／`traps` 明確寫在資料裡 | 隨機從其他題目抽的誘答太容易；真正有教學價值的錯誤要人工設計 |
| 作答後自動朗讀正確答案 | 敬語句尾聽到才記得住 |
| 洗牌用 Fisher–Yates | `sort(() => Math.random() - 0.5)` 分布不均 |
| 配色全部用 CSS 變數，含深色模式 | 新增元素沿用 `--f`、`--p`、`--b`、`--w`、`--gold` 等變數，不要寫死顏色 |
| 激勵紀錄用 `kq:log`，不共用 `study:log` | 共用會讓韓文題數灌進英文網站的每日目標與週報 |
| 해라체只瀏覽、不出題 | 第一期聚焦口語三語體；해라체規則不同，第三期再處理 |

## 7. 修改後的檢查

1. 程式語法：把 `index.html` 的 `<script>` 內容存成 .js，跑 `node --check`。
2. 題庫：`node tools/check.mjs`，必須顯示「通過」。它會檢查每題剛好一個正解、選項不重複、選項 3–4 個、`{…}` 成對、敬語詞例句剛好一個標記、陷阱不等於正解。
3. 韓文內容：新增或修改的句子，請在回報時列出，提醒 Billy 抽查（可用 Naver 韓語辭典查例句）。AI 產生的敬語搭配偶有錯誤。
4. 實際操作：三個單元各跑一輪測驗、故意答錯幾題，確認錯題本徽章數字增加、錯題練習答對後會移除；回首頁確認今日題數、日曆、掌握進度有更新，週報數字正確，備份後清空再還原一次。
5. 版面：手機寬度（約 390px）和桌機各看一次，含深色模式；確認韓文字型正常顯示（不是方塊或替代字）。

## 8. 部署注意

- 上傳時拖曳**整個資料夾的內容結構**要正確：最外層必須直接看到 `index.html`。Billy 曾在 vocab-quiz 發生檔案層級放錯導致 404。
- 開啟 GitHub Pages：Settings → Pages → Branch 選 `main`、資料夾選 `/ (root)`。
- 更新後若畫面沒變，請使用者按 Ctrl＋F5。
- Billy 通常用 Claude Code 推送，本機路徑比照 vocab-quiz，建議為 `C:\cowork\korean-quiz`。

## 9. 已知問題與待辦

- 韓文內容尚未經母語者校對。
- 發音依賴裝置內建語音；部分 Windows 電腦未安裝韓語語音。
- 錯題「答對一次即移除」，比 vocab-quiz 的連續答對 3 次寬鬆，第二期評估是否改成一致。
- 待辦項目與第二、三期規劃見 `SPEC.md` 第 9 節。

## NoUploadWeb 共用頁尾（2026-12-20）

網站現在的網址是 https://nouploadweb.com/korean-quiz/（帳號主站掛了自訂網域，舊的 github.io 網址會自動轉過來）。`</body>` 前有 `#nuw-footer` 和 `<script src="/shared/nuw.js" defer>`，會從同網域讀 `/tools.json` 畫出「你可能也會用」。這兩個檔案在 `chungyilin2005-sys.github.io` repo，讀不到時只留一行回首頁連結，不影響本工具。`<head>` 裡另有搜尋與分享用的 description、canonical、og 標記。不要刪掉這些。


## 使用說明與常見問題（2026-12-20）

頁面上的「怎麼用」和「常見問題」是寫死在 HTML 裡的文字（比照購物清單，Google 也讀得到）。改了按鈕名稱、功能或資料存放方式時，記得一起改這段說明，不然說明會和畫面對不上。


## 離線功能（2026-12-20）

加了 `manifest.webmanifest`、`sw.js` 和 `icon-512.png`，做法和購物清單一樣（混合型）：開頁面先連網拿最新版，沒網路才用快取；只存本工具自己的檔案，`/shared/nuw.js`、`/tools.json`、Google 字型和外部網址都不攔截。**改了 index.html 或圖示後，把 sw.js 的 VERSION 加一**，手機才會換成新版。安裝按鈕只在頁尾說明區（`#installBtn`），不主動跳安裝提示。
