import { useEffect } from 'react';
import { getPaymentStatus } from '../api/payments';
import AsyncPageState from '../components/AsyncPageState';
import { useAsyncData } from '../hooks/useAsyncData';
import type { PaymentResourceType } from '../types/payment';

interface PaymentResultPageProps {
  type: PaymentResourceType;
  reference: string | null;
  onOrderPaid: () => void;
  goToCategory: (category: string) => void;
}

const SUCCESS_STATUS = new Set(['paid', 'confirmed', 'active']);
const FAILURE_STATUS = new Set(['failed', 'cancelled', 'refunded']);

export default function PaymentResultPage({ type, reference, onOrderPaid, goToCategory }: PaymentResultPageProps) {
  const { data, error, isLoading, reload } = useAsyncData(
    `payment:${type}:${reference ?? ''}`,
    async (signal) => {
      if (!reference) throw new Error('缺少交易參考編號，請由原付款頁重新返回');
      return getPaymentStatus(type, reference, { signal });
    },
    null,
  );

  const isSuccess = data ? SUCCESS_STATUS.has(data.status) : false;
  const isFailure = data ? FAILURE_STATUS.has(data.status) : false;

  useEffect(() => {
    if (type === 'order' && isSuccess) onOrderPaid();
  }, [isSuccess, onOrderPaid, type]);

  if (isLoading) return <AsyncPageState />;
  if (error || !data) return <AsyncPageState error={error ?? new Error('無法取得交易狀態')} onRetry={reload} />;

  return (
    <div className="min-h-[100dvh] pt-[150px] md:pt-40 pb-24 flex items-center justify-center bg-theme-bg text-theme-text px-5">
      <div className="max-w-lg w-full text-center bg-[#F4F0EA] border border-theme-text/[0.06] rounded-3xl p-8 md:p-12 animate-fade-in-up">
        <div
          className={`w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center ${
            isSuccess
              ? 'bg-brand-teal/15 text-brand-teal'
              : isFailure
                ? 'bg-brand-red/15 text-brand-red'
                : 'bg-brand-gold/20 text-[#9a7220]'
          }`}
        >
          <i className={`fas ${isSuccess ? 'fa-check' : isFailure ? 'fa-times' : 'fa-clock'} text-2xl`} />
        </div>
        <div className="inline-flex items-center gap-2 mb-3">
          <span
            className={`w-2 h-2 rounded-full ${
              isSuccess ? 'bg-brand-teal' : isFailure ? 'bg-brand-red' : 'bg-brand-gold'
            }`}
          />
          <span
            className={`font-display text-[11px] font-bold uppercase tracking-[0.26em] ${
              isSuccess ? 'text-brand-teal' : isFailure ? 'text-brand-red' : 'text-[#9a7220]'
            }`}
          >
            {isSuccess ? 'Payment Confirmed' : isFailure ? 'Payment Incomplete' : 'Payment Pending'}
          </span>
        </div>
        <h1 className="font-serif text-3xl font-black tracking-tight mb-3">
          {isSuccess ? '交易已確認' : isFailure ? '交易未完成' : '等待付款確認'}
        </h1>
        <p className="text-sm text-theme-text/65 leading-relaxed mb-5">
          {data.message ??
            (isSuccess
              ? '後端已確認交易狀態。'
              : isFailure
                ? '付款失敗或已取消，款項不會由本頁自行認定。'
                : '金流結果尚未同步，請稍後再次查詢。')}
        </p>
        <div className="inline-block bg-theme-bg border border-theme-text/[0.08] rounded-xl px-4 py-2 font-display text-xs text-theme-text/55 break-all mb-8">
          REFERENCE: {data.reference}
        </div>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          {!isSuccess && !isFailure && (
            <button
              type="button"
              onClick={reload}
              className="rounded-full bg-brand-red text-white hover:bg-[#7d151c] px-7 py-3 text-sm font-bold tracking-widest transition-colors cursor-pointer"
            >
              重新查詢
            </button>
          )}
          <button
            type="button"
            onClick={() => goToCategory(type === 'membership' ? '會員專區' : type === 'order' ? '信仰好物' : '首頁')}
            className="rounded-full bg-[#181715] text-white hover:bg-brand-red px-7 py-3 text-sm font-bold tracking-widest transition-colors cursor-pointer"
          >
            返回網站
          </button>
        </div>
      </div>
    </div>
  );
}
