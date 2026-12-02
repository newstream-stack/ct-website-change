---
name: add-page
description: >-
  Standard procedure for adding a new static page, category page, or subcategory
  to the IMPACT 論壇報 SPA (ct-website-change). Use when the user asks to create
  a new page, route, navigation item, or category/subcategory view.
---

# Add Page / Route SOP (ct-website-change)

## 1. 判斷頁面類型

- **無 props 靜態頁**：直接掛進 `src/App.tsx` 的 `STATIC_PAGES`，不需改 `renderPage()` 的 `switch`。
- **需 props 或專屬邏輯頁**（例如接 `navigate`、讀 `subCategory` / `planId` / `productId`）：在 `src/App.tsx` 以 `lazy()` 載入並加入 `renderPage()` 的 `switch`。
- **新增子分類**：若屬 `生活情報`，同步更新 `src/pages/CategoryList.tsx` 的 `LIFE_SUB_CATEGORIES` 與 `src/components/Header.tsx` 的 `CATEGORY_SUBMENUS`；若屬 `基督教論壇報`，更新 `src/data/forumSubCategories.ts`。

## 2. 建立頁面元件（`src/pages/<Name>Page.tsx`）

1. **Top Padding（清除 fixed Header）**：
   - 顯示 category bar 的頁面：`pt-[190px] md:pt-48`（或 `md:pt-52`）
   - 不顯示 category bar 的頁面：`pt-[150px] md:pt-40`
   - 禁止使用 `pt-16` / `pt-24` / `pt-32`。
2. **視覺與語意 Token**：
   - 使用 `bg-theme-bg`、`text-theme-text`、`border-theme-text/10`、`bg-brand-red` / `text-brand-red`。
   - 低裝飾密度：頁面流內元素不用 `shadow-*` / `backdrop-blur` / `hover:scale` / `hover:-translate-y`，圓角用 `rounded-sm`。
   - 同區塊共用單一 `max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20`，不要多層重複加 padding。
3. **資料存取**：
   - 頁面不可直接 import `src/data/*.json`；統一經 `src/api/` + `useAsyncData` + `AsyncPageState`。
   - 不在 `useEffect` 內同步 `setState`。

## 3. 接線路由與導覽

1. **`src/App.tsx`**：
   - 登記到 `STATIC_PAGES` 或 `renderPage()` 的 `switch`。
   - 檢查是否應加入 `BOTTOM_AD_EXCLUDED_CATEGORIES`（若不排除，確認頁面底部留足夠 padding 避開 `FloatingImageAd` 與 `FloatingDonateButton`）。
   - 若涉及新 query param，同步更新 `src/routing.ts` 的 `AppRoute`、`readRoute()`、`buildRouteUrl()` 與對應單元測試。
2. **入口導覽**：
   - 視需求加到 `src/components/Header.tsx` 或 `src/components/Footer.tsx`，一律透過 `navigate(createRoute(...))` 導頁，禁止在元件裡呼叫 `window.history.pushState`。

## 4. 驗證

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

若以瀏覽器截圖檢查 fixed 元件（Header / 底部浮動廣告），使用一般 viewport 截圖 + `scrollTo`，不要依賴 Playwright `fullPage: true`。
