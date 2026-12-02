---
name: backend-cutover-check
description: >-
  Pre-flight checklist and verification procedure before switching
  ct-website-change from mock mode to the real REST backend
  (VITE_USE_MOCK_API=false). Use when the user asks to integrate real APIs,
  audit API readiness, or prepare a production backend deployment.
---

# Backend Cutover Check (Mock → REST)

## 1. 環境變數與設定檢查

- 讀取 `src/api/config.ts`、`.env.production`、`.env.example`：
  - `VITE_USE_MOCK_API=false` 時必須提供合法 `VITE_API_BASE_URL`。
  - 正式環境 `VITE_API_BASE_URL` 必須為 HTTPS。
- 確認 `vite.config.ts` 維持 `base: './'`（子路徑部署不變條件）。

## 2. API 契約與 Runtime Validation

- 對照 `docs/api-contract.md` 檢查 `src/api/*.ts` 每個端點的路徑、method、query 參數與回應形狀。
- 確認所有 `VITE_USE_MOCK_API=false` 分支皆經 `src/api/validators.ts` 的 `assertApiData(data, guard, label)` 驗證，沒有裸用 `apiGet<T>()` 泛型斷言。
- 確認 `src/api/client.ts` 正確處理 `Authorization`、timeout、`204 No Content`、非 JSON 錯誤回應與 `401` 觸發登出／清除 auth storage。
- 確認混合模式模組（如 `src/api/savedArticles.ts`）在已登入且非 mock 時改打真實 API。

## 3. 認證、付款與資安檢查（對照 `docs/security.md`）

- 認證：Refresh token 不得暴露給前端 JS（應由 `Secure` + `HttpOnly` cookie 傳遞）；登入／登出／401 一律走 `src/utils/authStorage.ts`。
- 付款：`PaymentResultPage` 不可只憑 `?payment=&reference=` query 判定成功、清空購物車或授與權限，必須由後端查詢確認。
- XSS / Open Redirect：外部 HTML 進 DOMPurify；外部導頁走 `getSafeExternalUrl` / `redirectToExternalUrl`。
- CSP：檢查 `index.html` 的 `Content-Security-Policy`，確認真實 API 網域、圖片／CDN 網域已列入 `connect-src` / `img-src` 且未過度放寬。

## 4. 建置與自動化驗證

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

回報結果時列出：已通過項目、尚待後端確認的契約缺口（對應 `docs/api-contract.md`），以及任何阻擋上線的 P0/P1 問題。
