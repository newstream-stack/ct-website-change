import { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { getProduct, getRelatedProducts } from '../api/products';
import { useAsyncData } from '../hooks/useAsyncData';
import AsyncPageState from './AsyncPageState';

const RETURN_POLICY = '商品享有到貨後 7 天猶豫期（不含例假日），期間內可辦理退換貨，退回商品須保持全新狀態、吊牌及包裝完整。退貨運費由買家負擔（商品瑕疵或運送損壞除外）。退款將於收到退回商品並驗收無誤後 7 個工作天內原路退回；若商品有瑕疵或運送損壞，請於到貨 3 日內聯繫客服辦理免費換貨。';

const BULK_ORDER_CONTACT = {
  phone: '02-2396-1010 林姊妹',
  email: 'shop@ct.org.tw',
  hours: '週一至週五 08:30–17:30',
};

interface ProductDetailProps {
  productId: number;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number, variant?: string) => void;
  onSelectProduct: (productId: number) => void;
}

export default function ProductDetail({ productId, onBack, onAddToCart, onSelectProduct }: ProductDetailProps) {
  const { data: product, error, isLoading, reload } = useAsyncData<Product | null>(
    `product:${productId}`,
    async (signal) => (await getProduct(productId, { signal })) ?? null,
    null,
  );
  const { data: relatedProducts } = useAsyncData<Product[]>(
    `related-products:${productId}`,
    (signal) => getRelatedProducts(productId, 4, { signal }),
    [],
  );
  // 換商品時 App 會換 key 重新掛載，所以這些選擇不必手動重設
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (successTimer.current) clearTimeout(successTimer.current);
  }, []);

  if (error) return <AsyncPageState error={error} onRetry={reload} />;
  if (isLoading || !product) return <AsyncPageState />;

  const isSoldOut = product.stock <= 0;
  const isLowStock = !isSoldOut && product.stock <= 10;
  const hasDiscount = typeof product.originalPrice === 'number' && product.originalPrice > product.price;
  const needsVariant = Boolean(product.variants && product.variants.length > 0);
  const canPurchase = !isSoldOut && (!needsVariant || Boolean(selectedVariant));

  const handleAddToCart = () => {
    if (!canPurchase) return;
    onAddToCart(product, quantity, selectedVariant ?? undefined);
    setAddedSuccess(true);
    if (successTimer.current) clearTimeout(successTimer.current);
    successTimer.current = setTimeout(() => setAddedSuccess(false), 2000);
  };

  return (
    <div className="w-full min-h-[100dvh] pt-[150px] md:pt-40 pb-24 bg-theme-bg text-theme-text">
      <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20">

        {/* Back Button */}
        <button
          type="button"
          onClick={onBack}
          aria-label="返回好物畫廊"
          className="group mb-8 inline-flex items-center gap-2.5 rounded-full bg-[#F4F0EA] hover:bg-[#ECE6DC] px-4 py-2 text-xs font-bold tracking-wider text-theme-text/75 hover:text-brand-red transition-colors cursor-pointer"
        >
          <i className="fas fa-arrow-left text-[10px]" />
          返回好物畫廊
        </button>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">

          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-5">

            {/* Main Image View */}
            <div className="w-full aspect-[4/3] md:aspect-[3/2] lg:aspect-[4/3] bg-[#F4F0EA] rounded-3xl relative overflow-hidden">
              <img
                src={activeImage ?? product.imageUrl}
                alt={product.name}
                decoding="async"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-4 left-4 rounded-full bg-theme-bg/90 text-theme-text/70 font-display text-xs font-bold tracking-[0.2em] px-3.5 py-1">
                0{product.id}
              </span>
            </div>

            {/* Thumbnail Selection */}
            {product.gallery && product.gallery.length > 1 && (
              <div className="flex gap-3.5 overflow-x-auto hide-scrollbar pb-1">
                {product.gallery.map((imgUrl, idx) => {
                  const isActive = (activeImage ?? product.imageUrl) === imgUrl;
                  return (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setActiveImage(imgUrl)}
                      aria-label={`查看商品圖片 ${idx + 1}`}
                      className={`w-20 md:w-28 aspect-[4/3] shrink-0 rounded-2xl overflow-hidden transition-all cursor-pointer ${
                        isActive
                          ? 'ring-2 ring-brand-red opacity-100'
                          : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Product Config & Purchase */}
          <div className="lg:col-span-5 flex flex-col">

            {/* Product Meta */}
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span className="font-display text-brand-red text-[11px] md:text-xs tracking-[0.26em] uppercase font-bold">
                {product.englishName}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-black leading-tight mb-5 text-theme-text">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mb-6 pb-6 border-b border-theme-text/10">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-display font-black text-3xl text-brand-red">
                  NT$ {product.price.toLocaleString()}
                </span>
                {hasDiscount && (
                  <span className="font-display text-base text-theme-text/40 line-through">
                    NT$ {product.originalPrice!.toLocaleString()}
                  </span>
                )}
                <span className="text-xs text-theme-text/45 tracking-wider">含稅與基本配送費</span>
              </div>
              <div className="mt-3">
                {isSoldOut ? (
                  <span className="inline-block rounded-full text-xs font-bold tracking-wider text-white bg-[#181715] px-3.5 py-1">
                    已售完
                  </span>
                ) : isLowStock ? (
                  <span className="inline-block rounded-full text-xs font-bold tracking-wider text-brand-red bg-brand-red/10 px-3.5 py-1">
                    僅剩 {product.stock} 件，售完為止
                  </span>
                ) : (
                  <span className="inline-block rounded-full text-xs font-medium text-theme-text/65 bg-[#F4F0EA] px-3.5 py-1">
                    庫存 {product.stock} 件
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-theme-text/80 text-base leading-relaxed mb-7">
              {product.description}
            </p>

            {/* Backstory Panel */}
            <div className="mb-7 rounded-2xl bg-[#F4F0EA] p-5 sm:p-6">
              <h3 className="font-bold text-sm text-theme-text mb-2 flex items-center gap-2">
                <i className="fas fa-book-open text-brand-gold text-xs" />
                好物故事
              </h3>
              <p className="text-xs sm:text-sm text-theme-text/70 leading-relaxed">
                {product.details}
              </p>
            </div>

            {/* Product Info Table */}
            <div className="space-y-3 mb-7">
              <span className="text-sm font-bold text-theme-text/80 block">商品資訊</span>
              <div className="rounded-2xl bg-[#F4F0EA] divide-y divide-theme-text/10 text-sm overflow-hidden">
                {(product.infoTable ?? product.specs.map((spec) => {
                  const [label, ...rest] = spec.split('：');
                  return { label, value: rest.join('：') || label };
                })).map((row, i) => (
                  <div key={i} className="flex gap-4 px-5 py-3">
                    <span className="w-20 md:w-24 shrink-0 font-bold text-theme-text/55">{row.label}</span>
                    <span className="text-theme-text/85">{row.value}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-theme-text/50 leading-relaxed pt-1">
                <span className="font-bold text-theme-text/70">團購洽詢：</span>
                {BULK_ORDER_CONTACT.phone}／{BULK_ORDER_CONTACT.email}
                <br />
                <span className="font-bold text-theme-text/70">客服服務時間：</span>
                {BULK_ORDER_CONTACT.hours}
              </p>
            </div>

            {/* Variant Selector */}
            {needsVariant && (
              <div className="space-y-3 mb-7">
                <span className="text-sm font-bold text-theme-text/80 block">
                  選擇規格{!selectedVariant && <span className="text-brand-red font-normal ml-1">（請選擇）</span>}
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants!.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      aria-pressed={selectedVariant === variant}
                      className={`px-5 py-2 text-sm rounded-full font-bold transition-colors cursor-pointer ${
                        selectedVariant === variant
                          ? 'bg-brand-red text-white'
                          : 'bg-[#F4F0EA] text-theme-text/75 hover:bg-[#ECE6DC] hover:text-theme-text'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="flex items-center gap-5 mb-7 pt-5 border-t border-theme-text/10">
              <span className="text-sm font-bold text-theme-text/80">購買數量</span>
              <div className="inline-flex items-center rounded-full bg-[#F4F0EA] p-1 h-11">
                <button
                  type="button"
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                  aria-label="減少購買數量"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-theme-text/70 hover:bg-theme-bg hover:text-theme-text transition-colors cursor-pointer"
                >
                  <i className="fas fa-minus text-xs" />
                </button>
                <span className="w-12 text-center font-display font-bold text-base">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(prev => Math.min(product.stock, prev + 1))}
                  disabled={quantity >= product.stock}
                  aria-label="增加購買數量"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-theme-text/70 hover:bg-theme-bg hover:text-theme-text transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-plus text-xs" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={addedSuccess || !canPurchase}
                className={`py-3.5 px-4 font-display font-bold text-sm uppercase tracking-wider transition-colors rounded-full flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  addedSuccess
                    ? 'bg-brand-teal text-white'
                    : 'bg-[#F4F0EA] text-theme-text hover:bg-[#ECE6DC]'
                }`}
              >
                {addedSuccess ? (
                  <>
                    <i className="fas fa-check text-xs" />
                    已加入購物車
                  </>
                ) : isSoldOut ? (
                  '已售完'
                ) : (
                  <>
                    <i className="fas fa-shopping-bag text-xs" />
                    加入購物車
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => canPurchase && onAddToCart(product, quantity, selectedVariant ?? undefined)}
                disabled={!canPurchase}
                className="py-3.5 px-4 bg-[#181715] text-white font-display font-bold text-sm uppercase tracking-wider hover:bg-brand-red transition-colors rounded-full cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSoldOut ? '已售完' : '立即購買'}
              </button>
            </div>

            <p className="text-center text-xs text-theme-text/45 mt-4">
              付款將導向金流託管頁面，本站不接收或儲存完整卡號與安全碼。
            </p>

            {/* Return / Exchange Policy */}
            <div className="mt-6 rounded-2xl bg-[#F4F0EA] p-5 sm:p-6">
              <h3 className="font-bold text-sm text-theme-text mb-2 flex items-center gap-2">
                <i className="fas fa-undo text-brand-teal text-xs" />
                退換貨資訊
              </h3>
              <p className="text-xs text-theme-text/70 leading-relaxed">
                {RETURN_POLICY}
              </p>
            </div>

          </div>

        </div>

        {/* Product Story */}
        {product.story && (
          <div className="mt-20 pt-16 border-t border-theme-text/10 max-w-2xl mx-auto text-center">
            <div className="space-y-8">
              {product.story.paragraphs.map((paragraph, i) => (
                <p key={i} className="text-theme-text/80 leading-loose whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="flex items-center gap-4 my-10">
              <span className="flex-1 h-px bg-theme-text/12" />
              <span className="text-brand-gold text-sm">✝</span>
              <span className="flex-1 h-px bg-theme-text/12" />
            </div>

            {product.story.highlight && (
              <p className="rounded-2xl bg-[#F4F0EA] px-6 py-5 text-brand-red font-serif font-bold leading-relaxed mb-10">
                {product.story.highlight}
              </p>
            )}

            <div className="flex items-center gap-4 mb-12">
              <span className="flex-1 h-px bg-theme-text/12" />
              <span className="text-brand-gold text-sm">✝</span>
              <span className="flex-1 h-px bg-theme-text/12" />
            </div>

            {product.story.image && (
              <div className="aspect-[832/470] rounded-3xl overflow-hidden bg-[#F4F0EA]">
                <img
                  src={product.story.image}
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-theme-text/10">
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-brand-gold" />
                <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-gold">
                  More To Explore
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-black text-theme-text">
                你可能也喜歡
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-7">
              {relatedProducts.map((related) => (
                <button
                  key={related.id}
                  type="button"
                  onClick={() => onSelectProduct(related.id)}
                  className="group text-left cursor-pointer"
                >
                  <div className="w-full aspect-[3/4] bg-[#F4F0EA] rounded-2xl overflow-hidden mb-3">
                    <img
                      src={related.imageUrl}
                      alt={related.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
                    />
                  </div>
                  <h3 className="font-serif font-bold text-sm md:text-base text-theme-text group-hover:text-brand-red transition-colors">
                    {related.englishName}
                  </h3>
                  <span className="font-display font-bold text-sm text-brand-red">
                    NT$ {related.price.toLocaleString()}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
