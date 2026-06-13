# Tetris - Neon Edition

經典俄羅斯方塊遊戲，以 Svelte 5 + Canvas 打造的霓虹風格現代化版本。

## 遊戲特色

- 霓虹賽博朋克視覺主題
- 即時方塊預覽
- 等級系統（每消 10 行升級，速度加快）
- 硬降（Hard Drop）功能
- 暫停 / 恢復
- 流暢的 Canvas 渲染

## 操作方式

| 按鍵 | 功能 |
|------|------|
| ← → | 移動 |
| ↑ | 旋轉 |
| ↓ | 軟降（加速下落） |
| Space | 硬降（直接落底） |
| P / Esc | 暫停 |
| Enter | 遊戲結束後重新開始 |

## 本地開發

```bash
npm install
npm run dev
```

瀏覽器開啟 `http://localhost:5173`

## 建構 & 部署到 GitHub Pages

### 1. 建構

```bash
npm run build
```

產出 `dist/` 目錄。

### 2. 部署（GitHub Actions 自動化）

本專案已包含 `.github/workflows/deploy.yml`。推送到 `main` 分支後會自動部署。

**設定步驟：**

1. 將專案推送到 GitHub repo
2. 進入 repo → **Settings** → **Pages**
3. **Source** 選擇 **GitHub Actions**
4. 每次 push 到 `main` 分支會自動建構並部署

### 3. 手動部署（備用）

```bash
npm run build
npx gh-pages -d dist
```

## 技術棧

- [Svelte 5](https://svelte.dev/) — UI 框架
- [Vite 8](https://vite.dev/) — 建構工具
- HTML5 Canvas — 遊戲渲染
