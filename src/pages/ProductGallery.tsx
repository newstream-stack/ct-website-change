import { getProducts } from '../api/products';
import type { Product } from '../types';
import { useAsyncData } from '../hooks/useAsyncData';
import AsyncPageState from '../components/AsyncPageState';

interface ProductGalleryProps {
  onSelectProduct: (id: number) => void;
  onAddToCart: (product: Product, quantity: number, variant?: string) => void;
}

interface ProductCardProps {
  product: Product;
  index: number;
  onSelect: (id: number) => void;
  onAddToCart: (product: Product, quantity: number, variant?: string) => void;
}

const LOW_STOCK_THRESHOLD = 10;

function ProductCard({ product, index, onSelect, onAddToCart }: ProductCardProps) {
  const isSoldOut = product.stock <= 0;
  const isLowStock = !isSoldOut && product.stock <= LOW_STOCK_THRESHOLD;
  const hasDiscount = typeof product.originalPrice === 'number' && product.originalPrice > product.price;
  // 有規格的商品不能直接丟進購物車，要先到詳情頁選規格。
  const needsVariantChoice = Array.isArray(product.variants) && product.variants.length > 0;

  return (
    <div className="group flex h-full flex-col rounded-3xl bg-[#F4F0EA] hover:bg-[#ECE6DC] p-4 sm:p-5 transition-colors duration-300">
      <button
        type="button"
        onClick={() => onSelect(product.id)}
        className="text-left cursor-pointer"
        aria-label={`查看 ${product.name}`}
      >
        <div className="relative w-full aspect-square overflow-hidden rounded-2xl bg-theme-bg/60 mb-4">
          <img
            src={product.imageUrl}
            className={`w-full h-full object-cover transition-opacity duration-500 ${isSoldOut ? 'opacity-55' : 'group-hover:opacity-90'}`}
            alt={product.name}
            loading={index < 3 ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={index === 0 ? 'high' : 'auto'}
          />
          {hasDiscount && !isSoldOut && (
            <span className="absolute top-3 left-3 rounded-full bg-brand-red text-white font-display text-[10px] font-bold tracking-widest uppercase px-3 py-1">
              特價
            </span>
          )}
          {isSoldOut && (
            <span className="absolute top-3 left-3 rounded-full bg-[#181715] text-white font-display text-[10px] font-bold tracking-widest uppercase px-3 py-1">
              已售完
            </span>
          )}
        </div>

        <h3 className="font-serif text-lg md:text-xl font-bold leading-snug text-theme-text group-hover:text-brand-red transition-colors">
          {product.name}
        </h3>
        <p className="font-display text-[11px] uppercase tracking-[0.2em] text-theme-text/45 mt-1">
          {product.englishName}
        </p>
        <p className="text-sm text-theme-text/65 leading-relaxed line-clamp-2 mt-2.5">
          {product.description}
        </p>
      </button>

      <div className="mt-auto pt-4">
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <div className="flex items-baseline gap-2">
            <span className="font-display font-black text-xl text-brand-red">
              NT$ {product.price.toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="font-display text-sm text-theme-text/40 line-through">
                NT$ {product.originalPrice!.toLocaleString()}
              </span>
            )}
          </div>
          <span
            className={`text-[11px] font-bold tracking-wider ${
              isLowStock ? 'text-brand-red' : 'text-theme-text/45'
            }`}
          >
            {isSoldOut ? '目前缺貨' : isLowStock ? `僅剩 ${product.stock} 件` : '庫存充足'}
          </span>
        </div>

        <button
          type="button"
          disabled={isSoldOut}
          onClick={() => (needsVariantChoice ? onSelect(product.id) : onAddToCart(product, 1))}
          className="mt-4 w-full py-3 rounded-full text-sm font-bold tracking-wider bg-[#181715] text-white hover:bg-brand-red transition-colors cursor-pointer disabled:cursor-not-allowed disabled:bg-theme-text/10 disabled:text-theme-text/35"
        >
          {isSoldOut ? '已售完' : needsVariantChoice ? '選購規格' : '加入購物車'}
        </button>
      </div>
    </div>
  );
}

export default function ProductGallery({ onSelectProduct, onAddToCart }: ProductGalleryProps) {
  const { data: products, error, isLoading, reload } = useAsyncData(
    'products',
    (signal) => getProducts(undefined, { signal }),
    [],
  );

  if (isLoading) return <AsyncPageState />;
  if (error) return <AsyncPageState error={error} onRetry={reload} />;

  return (
    <div className="pt-[150px] md:pt-40 pb-24 min-h-screen bg-theme-bg text-theme-text">
      <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20">
        <div className="mb-10 md:mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
                Impact Shop · Product
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-black tracking-tight text-theme-text leading-none">
              信仰好物
            </h1>
          </div>
          <span className="rounded-full bg-[#F4F0EA] px-4 py-1.5 font-display text-xs font-bold tracking-widest text-theme-text/65">
            全部 {products.length} 件
          </span>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 rounded-3xl bg-[#F4F0EA] text-center text-theme-text/50 tracking-widest">
            目前沒有商品。
          </div>
        )}

        <div className="mt-12 md:mt-16 rounded-2xl bg-[#F4F0EA] px-6 py-4 flex items-center gap-3 text-xs sm:text-sm text-theme-text/65 leading-relaxed">
          <i className="fas fa-truck text-brand-teal shrink-0" />
          <p>
            單筆訂單滿 NT$ 1,000 免運費，未達免運門檻酌收 NT$ 80 物流費。商品規格與出貨時間請見各商品頁說明。
          </p>
        </div>
      </div>
    </div>
  );
}
