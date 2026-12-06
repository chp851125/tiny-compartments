# 方寸之間

古風背包整理＋直向守城小遊戲。在行囊裡拼放古代器械與法器，擊鼓迎敵，守住城牆，抵禦妖物來犯。

線上試玩：https://chp851125.github.io/tiny-compartments/

> 玩法參考《勝利女神：妮姬》小遊戲「FIGHT! ARK RANGER!」，背包整理靈感來自《Save Room - Organization Puzzle》。名稱、角色、圖像皆為原創，未使用上述遊戲素材。

## 玩法

- **兵器鋪**：每波結束後開啟，從貨架免費拖入 9×9 行囊；可旋轉、逐出、換一批貨、啟封新格。
- **合成**：同名同階的物品重疊即升一階（凡 → 良 → 珍 → 神），高階解鎖追加技能。
- **戰鬥**：兵器依裝填時間自動攻擊，只有絕招「萬劍齊發」需手動施放；可暫停、倍速。
- **特性**：殺敵得修為，升級三選一，依持有兵器標籤出現專屬特性。
- **模式**：尋常模式（100 波，含菁英與首領）、無限模式。

## 操作

| 方式 | 拖曳放置 | 旋轉 | 其他 |
|---|---|---|---|
| 觸控 | 拖曳 | 選取後再點一下 | — |
| 滑鼠 | 拖曳 | 右鍵 | 按住拖曳可捲動清單 |
| 鍵盤 | — | `R` | `Space` 絕招、`Esc` 詳情（暫停）、`Tab` 倍速、`Enter` 迎敵 |

## 技術

- Vite + React + TypeScript
- 畫面全為 SVG 向量自繪（工筆重彩風格）
- 音樂與音效以 Web Audio 即時合成，不含任何外部音檔
- 不使用 cookie / localStorage / sessionStorage，狀態只存記憶體
- 以 GitHub Actions 自動部署到 GitHub Pages（push 到 `main`）

## 開發

```bash
npm install
npm run dev      # 開發伺服器
npm run build    # 型別檢查並建置
npm run preview  # 預覽建置結果
```

詳細設計規格見 [CLAUDE.md](CLAUDE.md)。
