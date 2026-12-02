# GEMINI.md — ct-website-change (IMPACT 論壇報)

> 本檔案為日常開發與實作規範；Code Review 流程與上線審查標準見 `AGENTS.md`，前後端契約見 `docs/api-contract.md`，資安要求見 `docs/security.md`。

---

## 專案概述與 Tech Stack

IMPACT 論壇報前端 SPA，**沒有 React Router**，路由由 `src/routing.ts` 純函式 + `src/App.tsx` 管理。預設走 mock 資料，透過 `VITE_USE_MOCK_API=false` 切換真實 REST 後端。**`src/api/` 層是刻意對齊真實 REST API 的介面，不要簡化或移除。**

| 層級 | 技術 |
|------|------|
| 框架 | React 19 + TypeScript 5.8 |
| 打包 | Vite 6（`base: './'`，子路徑部署不可改回 `'/'`） |
| 樣式 | **Tailwind CSS v4**（`@tailwindcss/vite`）+ Vanilla CSS (`src/index.css`) |
| 字體 / Icon | Google Fonts（Noto Sans TC / Noto Serif TC / Oswald / Playfair Display）、Font Awesome 6 CDN（`index.html`，含 SRI） |
| 淨化 / 測試 | DOMPurify、Node `tsx --test`（`tests/`）、Playwright（`e2e/`） |

> **Tailwind v4 注意**：沒有 `tailwind.config.js`，自訂 token 寫在 `src/index.css` 的 `@theme {}`；**沒有內建 `xs:` breakpoint**（寫了不報錯但永遠不生效，改用 `sm:` 或在 `@theme` 定義）。

---

## 開發與驗證指令

```bash
npm run dev      # Vite HMR（綁定 127.0.0.1:3000）
npm run lint     # tsc --noEmit && eslint .（含 react-hooks 規則）
npm test         # 單元測試（tests/*.test.ts）
npm run build    # 生產打包（dist/）
npm run preview  # 預覽 dist/
npm run test:e2e # Playwright E2E（首次需 npx playwright install chromium）
```

改動完成後至少執行 `npm run lint` 與 `npm test`；涉及路由、表單、Header、登入、互動或部署設定時加跑 `npm run build` 與 `npm run test:e2e`。

> **預覽網頁偏好**：使用者習慣在 IDE 內預覽畫面。當使用者要求開啟專案網頁時，先背景啟動 `npm run dev`（`http://127.0.0.1:3000/`），並直接提供 IDE 內建 `Simple Browser: Show`（`⌘ + Shift + P`）+ 網址開啟方式，不要只嘗試開外部 Chrome。

---

## 路由與頁面架構

- `src/routing.ts`：`readRoute(search)` / `buildRouteUrl(pathname, route)` 負責 URL ⇄ `AppRoute` 轉換，`createRoute(category, patch?)` 建立其餘欄位清空的 route。
- `src/App.tsx`：所有站內導覽統一呼叫 `navigate(route)`（`pushState` + `setRoute` + `scrollToTop`），並監聽 `popstate`。**禁止在元件裡自己寫 `pushState`。**
- `AppRoute` 欄位：`category`、`articleId`、`tag`、`author`、`planId`、`productId`、`subCategory`、`paymentType`、`paymentReference`。`?payment=...&reference=...` 為互斥模式，出現時清空其他參數並將 `category` 設為 `'付款結果'`。
- 多數頁面採 `lazy()` + `<Suspense fallback={<RouteFallback />}>`。分派優先順序：**文章 (`articleId`) > 作者 (`author`) > 標籤 (`tag`) > 分類 `switch` > `default` (`<NotFoundPage>`)**。
- 無 props 靜態頁集中登記在 `App.tsx` 的 `STATIC_PAGES`（`關於我們`、`新聞連絡`、`我要投稿`、`版權隱私權聲明`、`財務報表`、`客戶服務`、`申請合作`、`論壇Line貼圖`、`祝福卡申辦/捐款`），新增靜態頁只需加一行。
- **元件狀態重設**：`main` 用 `key={`${currentCategory}-${currentArticleId}-${currentTag}-${currentAuthor}`}`、`ProductDetail` 用 `key={currentProductId}`、`LoginPage` 用 `key={loginPageResetKey}`，靠重新掛載重設表單／狀態，**不要用 `useEffect` 監聽 prop 同步 `setState`**。
- **不顯示底部浮動廣告／奉獻鈕的分類**（`BOTTOM_AD_EXCLUDED_CATEGORIES`）：`奉獻`、`信仰好物`、`會員中心`、`會員招募`、`會員專區`、`活動報名`、`全版閱讀`、`關於我們`、`新聞連絡`、`我要投稿`、`申請合作`、`客戶服務`、`論壇Line貼圖`、`祝福卡申辦/捐款`、`版權隱私權聲明`、`財務報表`。

### 特殊分類對照

`NEWS_CATEGORIES`：`['最新文章', '基督教論壇報', '人物見證', '專欄', '影響力聯盟', '生活情報']`（未獨立處理者進 `<CategoryList>`）。

- `'首頁'` → `HomeAccordion`｜`'首頁2'` → `HomeNewsGrid`
- `'專欄'` → `ColumnPage`｜`'影響力聯盟'` → `ImpactAlliancePage`
- `'信仰好物'` → `ProductGallery` / `ProductDetail`
- `'奉獻'` → `DonationGallery` / `DonationPlanDetail`
- `'會員中心'` → `LoginPage`｜`'會員招募'` → `MembershipPage`｜`'會員專區'` → `MemberDashboard`（未登入 fallback 回 `LoginPage`）
- `'活動報名'` → `EventRegistrationPage`｜`'全版閱讀'` → `EpaperPage`｜`'付款結果'` → `PaymentResultPage`

> **`生活情報` 子分類**：找工作／找服務／找學習／找活動／論壇消息／桌布。`CategoryList` 的 `LIFE_SUB_CATEGORIES` 與 `Header` 的 `CATEGORY_SUBMENUS` 必須同步，否則點選單會靜默落回「全部」。
>
> **`信仰知識庫`**：不是 Header 分類也沒有獨立頁，只存在於 `SearchModal` 的「信仰知識庫」分頁，收錄 2007–2018 歷史報導，**全部需訂閱才可查看**（未訂閱顯示鎖頭並導向「會員招募」）。相關邏輯集中在 `mocks/knowledgeBase.ts`、`api/knowledgeBase.ts`、`hooks/useKnowledgeBaseAccess.ts`、`utils/knowledgeBaseHref.ts`。

---

## 目錄職責速查

```
src/
├── App.tsx / routing.ts / main.tsx / index.css / types.ts
├── types/        # 各領域型別（news, donation, member, auth, product, event, membership, epaper, payment, knowledgeBase）
├── data/         # 核心內容資料（news/ads/alliance_members/columnists/products/content JSON + forumSubCategories, donationChannels）
├── mocks/        # 頁面專用假資料（accordionPanels, donationPlans, epaper, events, knowledgeBase, member, membershipPlans）
├── api/          # REST 抽象層（client, config, validators, auth, savedArticles, knowledgeBase, news, ads, home, ...）
├── hooks/        # useAuth, useAsyncData, useCarousel, useYouTubePlayer, useMediaQuery, useKnowledgeBaseAccess
├── utils/        # storage, authStorage, authEvents, navigation, date, donationAmount, knowledgeBaseHref, responsiveImage, scroll
├── components/   # Header, Footer, FloatingImageAd, FloatingDonateButton, SplashAd, SearchModal, CartDrawer,
│                 # ProductDetail, DonationPlanDetail, ColumnPage, FeaturedCarousel, PopularArticleList,
│                 # InlineArticleBanner, NativeAdCard, StickySidebarAd, SummitBanner, AsyncPageState, AppErrorBoundary
└── pages/        # HomeAccordion, HomeNewsGrid, CategoryList, ArticleDetail, TagResultsPage, AuthorResultsPage,
                  # ProductGallery, DonationGallery, LoginPage, MembershipPage, MemberDashboard,
                  # EventRegistrationPage, ImpactAlliancePage, EpaperPage, PaymentResultPage, 及各靜態頁
```

---

## API 與資料層慣例

- **雙軌模式**：`src/api/config.ts` 讀取 `VITE_USE_MOCK_API`（預設 mock）；`VITE_USE_MOCK_API=false` 時必須提供有效 `VITE_API_BASE_URL`（正式環境須 HTTPS）。頁面**不可直接 import `src/data/*.json`**，一律走 `src/api/`。
- **Runtime 驗證**：真實 REST 分支一律用 `src/api/validators.ts` 的 `assertApiData(data, guard, label)` 驗證 payload，不能只靠 TypeScript 泛型斷言。
- **HTTP Client**：`src/api/client.ts`（`apiGet/apiPost/apiPut/apiDel`）統一處理 Authorization、timeout、204、錯誤解析與 401 `auth:expired`。
- **非同步頁面**：一律使用 `useAsyncData` + `AsyncPageState` 處理 loading、error、retry 與 `AbortSignal`；非關鍵資料失敗不應拖垮整頁。
- **混合模式範例**：個人化非核心功能（如 `api/savedArticles.ts`）採「已登入且非 mock 打 API，其餘 fallback 到 `localStorage`」。
- **Dev 測試帳號**：`src/api/auth.ts` 內建 `test@ct.org.tw` / `impact2024`（mock mode 使用）。
- **`data/` vs `mocks/`**：核心內容模型放 `data/`，單頁專用假資料放 `mocks/`。
- **廣告 slots（`MOCK_ADS`）**：`header` | `infeed` | `inline` | `sidebar` | `accordion` | `floating`（`ArticleDetail` 贊助卡與 `CategoryList` 的 `NativeAdCard` 共用 `infeed`；`FloatingImageAd` 吃 `floating`）。

---

## 認證、儲存與安全不變條件

- **Auth State**：透過 `useAuth()`（底層以 `useSyncExternalStore` 訂閱 `utils/authStorage.ts`）讀取。登入依「記住我」互斥寫入 `localStorage` 或 `sessionStorage`（寫入前清另一邊），跨分頁登出走 `BroadcastChannel`（`utils/authEvents.ts`）。**禁止直接讀寫 `auth_token`/`auth_user`。**
- **Storage 慣例**：前端持久化 key 一律使用 `impact_` 前綴（`impact_cart`、`impact_orders`、`impact_saved_articles`），透過 `utils/storage.ts` 的 `readJsonStorage` / `writeJsonStorage`（帶 type guard）存取，禁止裸用 `JSON.parse(localStorage.getItem(...))`。
- **外部內容與安全**：
  - 外部 HTML 顯示前必須經 DOMPurify 淨化（`ArticleDetail` 在 `useAsyncData` loader 內一次淨化並切段，不在 JSX render 重跑）。
  - 外部導頁一律走 `utils/navigation.ts`（`getSafeExternalUrl` / `redirectToExternalUrl`）。
  - `payment`、`reference` 等回跳參數不可信；付款成功只能依後端查詢確認，不可只憑 query 清空購物車或授與權限。
  - 新增外部字型、圖片、影片、iframe 或 API 網域時，須同步檢查 `index.html` 的 CSP（避免開過寬）。

---

## 主題、RWD 與核心元件規範

### 主題與色彩
- **僅有單一淺色主題（無 dark mode）**，但樣式一律使用語意 token（`bg-theme-bg`、`text-theme-text`、`border-theme-text/10`），不硬寫 `bg-white` / `text-black`。
- CSS 變數在 `src/index.css` `@layer base`：`--bg-base: 253 252 250`（米白）、`--ink-base: 10 10 10`（黑字）。品牌紅 `--color-brand-red: #9C1B23`（`bg-brand-red` / `text-brand-red`）。

### Fixed Header 與 Top Padding（RWD 關鍵）

Header 為 `position: fixed; z-index: 40`，由「頂部廣告條 → Logo/CTA 列 → Category bar（`showCategoryBar`）」組成。直接沿用下表，**禁止自行估算或用 `pt-16` / `pt-24` / `pt-32`**：

| 頁面類型 | Mobile | Desktop |
|----------|--------|---------|
| 有 category bar（`CategoryList`、`ArticleDetail`、`ColumnPage`、`ImpactAlliancePage`、Tag／Author、`HomeNewsGrid`） | `pt-[190px]` | `md:pt-48` / `md:pt-52` |
| 無 category bar（信仰好物、奉獻、會員相關、活動報名、全版閱讀、所有靜態頁、404） | `pt-[150px]` | `md:pt-40` |
| `HomeAccordion` | **動態**（`ResizeObserver` 寫 inline `paddingTop`） | `md:pt-0` |

`RouteFallback` 與 `AsyncPageState` 統一維持 `pt-[190px]`。

### HomeAccordion
- 面板由 `getNewsByCategory` 依 `HOME_ACCORDION_CATEGORIES` 動態組裝（第 4 欄後插入「影片專區」與 `getAccordionAd`）。
- 手機版 header 清除採 `useLayoutEffect` + `ResizeObserver` 寫入 inline `paddingTop`，**不要再加 Tailwind `pt-*`**。
- 展開／收合與桌機 hover **純 CSS `flex` transition**（active `flex: 7`、inactive `flex: 1`），**禁止改用 `width` transition 或加 JS `onMouseEnter`/`onMouseLeave` state**。
- Inactive 面板遮罩用 `bg-black/50 sm:bg-black/35 md:bg-black/25`（不用 `bg-theme-bg/85`，會洗白圖片）；手機 CSS override 只設 `filter: none !important`，**不可加 `opacity: 1 !important`**。
- Title（`min-h-[5.5rem] md:min-h-[8.5rem] lg:min-h-[10rem]`）與 Excerpt（`h-10 md:h-12`）採固定高度防止切換抖動。

### ArticleDetail
- 由上到下固定順序（廣告不可插到主圖／標題前）：
  1. 主圖（`aspect-[832/470]`、`object-cover`、邊框 + 圓角，非滿版）
  2. 分類標籤 + `h1` + 作者／日期 meta
  3. 雙欄左：贊助卡（`getAd('infeed')`）→ Share／收藏列 → 內文（中段插播 `randomAd`）
  4. 雙欄右：「熱門文章」（`PopularArticleList` + `getRecommended(id, 5)`）+ `getAd('sidebar')`
  5. 「推薦文章 / UP NEXT」grid（4 筆）→「Back to Index」黑底 CTA
- 主圖、標題、廣告共用同一層 `max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20`，不要拆多層重複宣告 padding。
- 收藏走 `api/savedArticles.ts`，與分享共用 `toastMessage`，狀態由 `data.saved` 與本地 toggle 推導。

### 底部浮動元件
- `FloatingImageAd`（340×194px）與 `FloatingDonateButton`（64px）皆 `fixed bottom-0`，未排除頁面須留足夠 bottom padding。
- **Playwright 截圖注意**：`fullPage: true` 會把 `position: fixed` 元素畫在錯誤位置疊到內文（工具限制，非真 bug）；驗證 fixed 元件一律用一般 viewport 截圖 + `scrollTo`。

---

## 設計原則

- **Mobile First**，JS 端判斷斷點一律用 `hooks/useMediaQuery.ts`（`useSyncExternalStore` + `matchMedia`），不要直接讀 `window.innerWidth`。
- 字體：標題 `font-serif`（Noto Serif TC）、UI label `font-display`（Oswald）、內文 `font-sans`（Noto Sans TC）。
- 圖片預設 `grayscale opacity-70`，hover / active 轉全彩。
- **低裝飾密度**：頁面流內元素不用 `shadow-*` / `backdrop-blur` / `hover:scale` / `hover:-translate-y`，圓角一律 `rounded-sm`，hover 只換色；陰影與大圓角只留給 modal、fixed 浮動元件與真圓形元素。層級靠字級落差（H1 `text-4xl md:text-6xl tracking-tight`，卡片標題 `font-bold`）。
- 廣告／贊助統一採用「Premium Sponsorship」樣式（`bg-theme-text` 深底 + brand-red 直條 + serif 粗體標題 + 紅色 CTA），不各自發明新樣式。

---

## 常見地雷（紅線）

1. **不可在 `@layer base` 使用 Tailwind 命名空間變數**（`--text-*` / `--font-*` / `--color-*` / `--spacing-*`），先前 `--text-base` 曾蓋掉 Tailwind v4 的 `text-base` 字級；文字色變數已改名 `--ink-base`。
2. **不可在 `useEffect` 同步 `setState`**（ESLint `react-hooks/set-state-in-effect` 會擋）：prop 變更重設靠父層 `key` 或 render 內比對前值；可推導值直接計算；非同步載入用 `useAsyncData`。
3. **無效 CSS 計算**：`h-[calc(1.2em*3*2rem)]`（`em × rem` 非法）會被瀏覽器靜默忽略，改用 `min-h-[Nrem]`。
4. **不要繞過 `utils/authStorage.ts` 或 `api/savedArticles.ts`** 直接碰 `localStorage`。
5. **不要用 `pt-16/24/32` 清除手機 Header**，也不要在 `HomeAccordion` 疊加 Tailwind `pt-*`。
6. **不要替 `HomeAccordion` 加 JS hover state 或改 `width` transition**。
7. **不要對同一區塊拆多層重複 `px-*` / `max-w-*` 容器**。
8. **不要用 Playwright `fullPage` 截圖判斷 fixed 元件是否跑版**。
