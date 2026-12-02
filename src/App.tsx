import { lazy, Suspense, useCallback, useEffect, useState, type LazyExoticComponent, type ComponentType } from 'react';
import { useAuth } from './hooks/useAuth';
import { NEWS_CATEGORIES } from './data/index';
import Header from './components/Header';
import HomeNewsGrid from './pages/HomeNewsGrid';
import { CartItem, Product } from './types';
import FloatingImageAd from './components/FloatingImageAd';
import FloatingDonateButton from './components/FloatingDonateButton';
import Footer from './components/Footer';
import { buildRouteUrl, createRoute, readRoute, type AppRoute } from './routing';
import { backfillLegacyProductStock, readJsonStorage, writeJsonStorage } from './utils/storage';
import { scrollToTop } from './utils/scroll';

const ProductGallery = lazy(() => import('./pages/ProductGallery'));
const CategoryList = lazy(() => import('./pages/CategoryList'));
const ArticleDetail = lazy(() => import('./pages/ArticleDetail'));
const CartDrawer = lazy(() => import('./components/CartDrawer'));
const SearchModal = lazy(() => import('./components/SearchModal'));
const ProductDetail = lazy(() => import('./components/ProductDetail'));
const DonationGallery = lazy(() => import('./pages/DonationGallery'));
const DonationPlanDetail = lazy(() => import('./components/DonationPlanDetail'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const MembershipPage = lazy(() => import('./pages/MembershipPage'));
const MemberDashboard = lazy(() => import('./pages/MemberDashboard'));
const EventRegistrationPage = lazy(() => import('./pages/EventRegistrationPage'));
const ColumnPage = lazy(() => import('./components/ColumnPage'));
const ImpactAlliancePage = lazy(() => import('./pages/ImpactAlliancePage'));
const TagResultsPage = lazy(() => import('./pages/TagResultsPage'));
const AuthorResultsPage = lazy(() => import('./pages/AuthorResultsPage'));
const PaymentResultPage = lazy(() => import('./pages/PaymentResultPage'));
const EpaperPage = lazy(() => import('./pages/EpaperPage'));
const HomeAccordion = lazy(() => import('./pages/HomeAccordion'));

// 不需要任何 props 的靜態頁：新增一頁只要在這裡加一行
const STATIC_PAGES: Record<string, LazyExoticComponent<ComponentType>> = {
  '關於我們': lazy(() => import('./pages/AboutPage')),
  '新聞連絡': lazy(() => import('./pages/ContactPage')),
  '我要投稿': lazy(() => import('./pages/SubmitPage')),
  '版權隱私權聲明': lazy(() => import('./pages/PrivacyPage')),
  '財務報表': lazy(() => import('./pages/FinancialPage')),
  '客戶服務': lazy(() => import('./pages/CustomerServicePage')),
  '申請合作': lazy(() => import('./pages/PartnershipPage')),
  '論壇Line貼圖': lazy(() => import('./pages/LineStickersPage')),
  '祝福卡申辦/捐款': lazy(() => import('./pages/BlessingCardPage')),
};

const BOTTOM_AD_EXCLUDED_CATEGORIES = ['奉獻', '信仰好物', '會員中心', '會員招募', '會員專區', '活動報名', '全版閱讀', '付款結果', '關於我們', '新聞連絡', '我要投稿', '申請合作', '客戶服務', '論壇Line貼圖', '祝福卡申辦/捐款', '版權隱私權聲明', '財務報表'];

const isCartItems = (value: unknown): value is CartItem[] => Array.isArray(value) && value.every((item) => {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Partial<CartItem>;
  return Number.isInteger(candidate.quantity) && (candidate.quantity ?? 0) > 0 && (candidate.quantity ?? 0) <= 999
    && (candidate.variant === undefined || typeof candidate.variant === 'string')
    && typeof candidate.product === 'object' && candidate.product !== null
    && Number.isInteger(candidate.product.id)
    && typeof candidate.product.name === 'string'
    && typeof candidate.product.price === 'number'
    && Number.isInteger(candidate.product.stock) && (candidate.product.stock ?? -1) >= 0;
});

function RouteFallback() {
  return (
    <div className="min-h-[100dvh] pt-[190px] md:pt-32 flex items-center justify-center bg-theme-bg text-theme-text">
      <div className="inline-flex items-center gap-3 rounded-full bg-[#F4F0EA] px-5 py-2.5 font-display text-xs font-bold uppercase tracking-[0.22em] text-theme-text/60">
        <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse" />
        Loading
      </div>
    </div>
  );
}

function NotFoundPage({ onGoHome }: { onGoHome: () => void }) {
  return (
    <div className="min-h-[100dvh] pt-[150px] md:pt-40 pb-24 flex items-center justify-center bg-theme-bg text-theme-text px-5">
      <div className="w-full max-w-lg rounded-3xl bg-[#F4F0EA] px-8 py-12 sm:px-14 sm:py-16 text-center">
        <div className="inline-flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full bg-brand-red" />
          <span className="font-display text-brand-red text-xs tracking-[0.28em] font-bold uppercase">
            Error 404
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-black tracking-tight mb-6">
          找不到這個頁面
        </h1>
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2 rounded-full bg-brand-red hover:bg-theme-text text-white px-7 py-3 text-sm font-bold tracking-wider transition-colors cursor-pointer"
        >
          回到首頁 <i className="fas fa-arrow-right text-xs" />
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => readRoute(window.location.search));
  const {
    category: currentCategory,
    articleId: currentArticleId,
    tag: currentTag,
    author: currentAuthor,
    planId: currentPlanId,
    productId: currentProductId,
    subCategory: currentSubCategory,
    paymentType,
    paymentReference,
  } = route;

  const [cartItems, setCartItems] = useState<CartItem[]>(
    () => readJsonStorage(localStorage, 'impact_cart', [], isCartItems, backfillLegacyProductStock),
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hasOpenedCart, setHasOpenedCart] = useState(false);
  const [hasOpenedSearch, setHasOpenedSearch] = useState(false);

  // Save cart to local storage when it changes
  useEffect(() => {
    writeJsonStorage(localStorage, 'impact_cart', cartItems);
  }, [cartItems]);

  const addToCart = (product: Product, quantity: number, variant?: string) => {
    const safeQuantity = Math.max(1, Math.min(product.stock, Math.trunc(quantity)));
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id && item.variant === variant);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.variant === variant
            ? { ...item, quantity: Math.min(product.stock, item.quantity + safeQuantity) }
            : item
        );
      }
      return [...prev, { product, quantity: safeQuantity, variant }];
    });
    // Automatically open the cart drawer when a new item is added!
    setHasOpenedCart(true);
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: number, variant?: string) => {
    setCartItems((prev) => prev.filter((item) => !(item.product.id === productId && item.variant === variant)));
  };

  const updateCartQuantity = (productId: number, qty: number, variant?: string) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId || item.variant !== variant) return item;
        const safeQuantity = Math.max(1, Math.min(item.product.stock, Math.trunc(qty)));
        return { ...item, quantity: safeQuantity };
      })
    );
  };

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  // 進站時把網址整理成標準形式（例如 ?category=首頁 → /），用 replace 不多塞一筆歷史紀錄
  useEffect(() => {
    const canonicalUrl = buildRouteUrl(window.location.pathname, readRoute(window.location.search));
    if (canonicalUrl !== window.location.pathname + window.location.search) {
      window.history.replaceState({}, '', canonicalUrl);
    }
  }, []);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setRoute(readRoute(window.location.search));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 所有站內導覽的唯一入口：網址跟 state 在同一個事件裡更新，
  // 不會出現「點了 header，先畫一次舊路由」的空檔。
  const navigate = (next: AppRoute) => {
    const nextUrl = buildRouteUrl(window.location.pathname, next);
    if (nextUrl !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', nextUrl);
    }
    setRoute(next);
    scrollToTop();
  };

  const [loginPageDefaultRegister, setLoginPageDefaultRegister] = useState(false);
  // Bumped on every navigation into 會員中心 and used as LoginPage's key, so the header's 登入／註冊
  // buttons still reset the form even when we are already on that page (the route itself doesn't change).
  const [loginPageResetKey, setLoginPageResetKey] = useState(0);
  const [preLoginRoute, setPreLoginRoute] = useState<AppRoute | null>(null);
  const { user } = useAuth();

  const goToCategory = (cat: string, options?: { register?: boolean; subCategory?: string }) => {
    if (cat === '會員中心') {
      if (route.category !== '會員中心') setPreLoginRoute(route);
      setLoginPageDefaultRegister(!!options?.register);
      setLoginPageResetKey((key) => key + 1);
    }
    navigate(createRoute(cat, { subCategory: options?.subCategory ?? null }));
  };

  const returnAfterLogin = () => {
    const canReturn = preLoginRoute && preLoginRoute.category !== '會員中心' && preLoginRoute.category !== '會員招募';
    setPreLoginRoute(null);
    navigate(canReturn ? preLoginRoute : createRoute('會員專區'));
  };

  const openArticle = (id: number) => {
    navigate({ ...route, articleId: id, tag: null, author: null, planId: null, productId: null });
  };

  const goToTag = (tag: string) => navigate(createRoute('最新文章', { tag }));
  const goToAuthor = (author: string) => navigate(createRoute('最新文章', { author }));
  const openPlan = (id: number) => navigate({ ...route, planId: id });
  const openProduct = (productId: number | null) => navigate(createRoute('信仰好物', { productId }));

  const showCategoryBar = (currentCategory === '首頁' || currentCategory === '首頁2' || NEWS_CATEGORIES.includes(currentCategory) || !!currentArticleId);
  const notFound = <NotFoundPage onGoHome={() => goToCategory('首頁')} />;

  // 優先順序：文章 > 作者 > 標籤 > 分類；對不上任何頁面就是 404
  const renderPage = () => {
    if (currentArticleId) {
      return <ArticleDetail articleId={currentArticleId} openArticle={openArticle} goToCategory={goToCategory} goToTag={goToTag} goToAuthor={goToAuthor} />;
    }
    if (currentAuthor) return <AuthorResultsPage author={currentAuthor} openArticle={openArticle} />;
    if (currentTag) return <TagResultsPage tag={currentTag} openArticle={openArticle} />;

    const StaticPage = STATIC_PAGES[currentCategory];
    if (StaticPage) return <StaticPage />;

    switch (currentCategory) {
      case '首頁':
        return <HomeNewsGrid openArticle={openArticle} goToCategory={goToCategory} />;
      case '首頁2':
        return <HomeAccordion openArticle={openArticle} />;
      case '專欄':
        return <ColumnPage openArticle={openArticle} initialSubCategory={currentSubCategory} />;
      case '影響力聯盟':
        return <ImpactAlliancePage openArticle={openArticle} />;
      case '信仰好物':
        return currentProductId
          ? <ProductDetail key={currentProductId} productId={currentProductId} onBack={() => openProduct(null)} onAddToCart={addToCart} onSelectProduct={openProduct} />
          : <ProductGallery onSelectProduct={openProduct} onAddToCart={addToCart} />;
      case '奉獻':
        return currentPlanId ? <DonationPlanDetail planId={currentPlanId} /> : <DonationGallery openPlan={openPlan} />;
      case '會員中心':
        return <LoginPage key={loginPageResetKey} onLoginSuccess={returnAfterLogin} initialRegister={loginPageDefaultRegister} />;
      case '會員招募':
        return <MembershipPage goToCategory={goToCategory} />;
      case '會員專區':
        return user ? <MemberDashboard goToCategory={goToCategory} /> : <LoginPage onLoginSuccess={returnAfterLogin} />;
      case '活動報名':
        return <EventRegistrationPage goToCategory={goToCategory} />;
      case '全版閱讀':
        return <EpaperPage goToCategory={goToCategory} />;
      case '付款結果':
        return paymentType
          ? <PaymentResultPage type={paymentType} reference={paymentReference ?? null} onOrderPaid={clearCart} goToCategory={goToCategory} />
          : notFound;
      default:
        return NEWS_CATEGORIES.includes(currentCategory)
          ? <CategoryList category={currentCategory} openArticle={openArticle} initialSubCategory={currentSubCategory} />
          : notFound;
    }
  };

  return (
    <div className="font-sans relative">
      <Header
        user={user}
        goToCategory={goToCategory}
        showCategoryBar={showCategoryBar}
        cartItems={cartItems}
        onOpenCart={() => { setHasOpenedCart(true); setIsCartOpen(true); }}
        onOpenSearch={() => { setHasOpenedSearch(true); setIsSearchOpen(true); }}
      />

      <main className="w-full min-h-[100dvh] page-transition" key={`${currentCategory}-${currentArticleId}-${currentTag}-${currentAuthor}`}>
        <Suspense fallback={<RouteFallback />}>
          {renderPage()}
        </Suspense>
      </main>

      <Footer goToCategory={goToCategory} />

      {(!!currentArticleId || !BOTTOM_AD_EXCLUDED_CATEGORIES.includes(currentCategory)) && (
        <>
          <FloatingImageAd />
          <FloatingDonateButton goToCategory={goToCategory} />
        </>
      )}

      <Suspense fallback={null}>
        {hasOpenedCart && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            onRemoveItem={removeFromCart}
            onUpdateQuantity={updateCartQuantity}
            onClearCart={clearCart}
          />
        )}

        {hasOpenedSearch && (
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectArticle={openArticle}
            onSelectProduct={openProduct}
            goToCategory={goToCategory}
          />
        )}
      </Suspense>
    </div>
  );
}
