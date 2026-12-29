# 會員入口網站設計規格書、架構簡報與安全強化重製版

本專案收錄《會員入口網站設計》文件的強化版技術規格書、架構介紹簡報（PPTX），以及針對測試站台 `http://tenghy.tryasp.net/Views/Login` 的資安評比與重製強化版入口網站。

## 內容檔案

- [`portal-design-and-security-report.html`](portal-design-and-security-report.html)：完整單頁式 HTML 規格書與評比報告（v3.0 實作強化版），包含：
  1. 資安與技術成熟度評比總覽
  2. 實際站台被動式檢視結果
  3. 強化版 6 階段開發計畫
  4. 三層式系統架構設計（含安全邊界）
  5. 會員註冊、登入與忘記密碼核心流程
  6. `web.config`、CSRF 與現代化技術棧建議
  7. SQL Server 資料庫設計規格（DDL）
  8. 前後端安全程式實作範本（PBKDF2、參數化查詢、HTML5 + SRI）
  9. 上線前資安驗收檢查表（Pre-Launch Checklist）
- [`member-portal-architecture.pptx`](member-portal-architecture.pptx)：8 頁式架構介紹簡報（封面、現況評比、三層式安全架構、核心流程、SQL Schema、程式層強化、重製亮點、P0–P2 演進路線圖）。
- [`portal/`](portal/)：安全強化重製版入口網站前端展示（無外部無 SRI CDN 依賴、無 inline JS、支援 CSP）：
  - [`portal/login.html`](portal/login.html)：會員登入頁（`required` / `autocomplete`、密碼顯示切換、Canvas 動態驗證碼、5 次失敗鎖定示範）
  - [`portal/register.html`](portal/register.html)：會員註冊頁（即時密碼強度檢核條、前後端雙重驗證流程提示）
  - [`portal/forgot-password.html`](portal/forgot-password.html)：忘記密碼頁（補齊原站台缺口、防帳號枚舉提示）
  - [`portal/styles.css`](portal/styles.css) / [`portal/app.js`](portal/app.js)：共用樣式與前端互動邏輯
- [`index.html`](index.html)：入口導向頁，方便直接透過 GitHub Pages 瀏覽報告。
