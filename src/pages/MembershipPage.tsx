import { useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { createMembershipSubscription, getMembershipPlans } from '../api/membership';
import { useAsyncData } from '../hooks/useAsyncData';
import AsyncPageState from '../components/AsyncPageState';
import { buildPaymentReturnUrl, redirectToExternalUrl } from '../utils/navigation';
import type { MembershipPlan } from '../types/membership';

interface MembershipPageProps {
  goToCategory: (cat: string, options?: { register?: boolean }) => void;
}

const PERIOD_LABEL: Record<MembershipPlan['billingPeriod'], string> = {
  month: '月',
  year: '年',
};

/** 權益欄位取所有方案的聯集，依首次出現順序排列，換真實 API 資料也不必改版面。 */
function collectFeatures(plans: MembershipPlan[]): string[] {
  const rows = new Set<string>();
  plans.forEach((plan) => plan.features.forEach((feature) => rows.add(feature)));
  return [...rows];
}

function PriceTag({ plan, size, dark = false }: { plan: MembershipPlan; size: 'sm' | 'lg'; dark?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
      <span
        className={`font-serif font-black tabular-nums leading-none ${
          size === 'lg' ? 'text-3xl md:text-4xl' : 'text-2xl'
        } ${dark ? 'text-brand-gold' : 'text-theme-text'}`}
      >
        {plan.price.toLocaleString()}
      </span>
      <span className={`text-xs ${dark ? 'text-white/60' : 'text-theme-text/55'}`}>
        元 / {PERIOD_LABEL[plan.billingPeriod]}
      </span>
    </span>
  );
}

export default function MembershipPage({ goToCategory }: MembershipPageProps) {
  const { isLoggedIn } = useAuth();
  const [subscribeMsg, setSubscribeMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submittingPlanId, setSubmittingPlanId] = useState<string | null>(null);
  const idempotencyKeys = useRef(new Map<string, string>());
  const { data: plans, error, isLoading, reload } = useAsyncData(
    'membership-plans',
    (signal) => getMembershipPlans({ signal }),
    [],
  );

  const handleSubscribe = async (planId: string) => {
    if (!isLoggedIn) {
      goToCategory('會員中心', { register: true });
      return;
    }

    try {
      setSubscribeMsg(null);
      setSubmittingPlanId(planId);
      const key = idempotencyKeys.current.get(planId) ?? crypto.randomUUID();
      idempotencyKeys.current.set(planId, key);
      const response = await createMembershipSubscription({ planId, returnUrl: buildPaymentReturnUrl('membership') }, key);
      if (response.paymentUrl) {
        redirectToExternalUrl(response.paymentUrl);
        return;
      }
      setSubscribeMsg({
        type: 'success',
        text: response.status === 'active' ? '訂閱已啟用' : '訂閱申請已建立，等待付款確認',
      });
    } catch (submitError) {
      setSubscribeMsg({
        type: 'error',
        text: submitError instanceof Error ? submitError.message : '訂閱建立失敗，請稍後再試',
      });
    } finally {
      setSubmittingPlanId(null);
    }
  };

  if (isLoading) return <AsyncPageState />;
  if (error) return <AsyncPageState error={error} onRetry={reload} />;

  const featureRows = collectFeatures(plans);
  const isSubmitting = submittingPlanId !== null;

  const subscribeLabel = (plan: MembershipPlan) =>
    submittingPlanId === plan.id ? '建立訂閱中…' : '立即訂閱';

  const buttonClass = (plan: MembershipPlan) =>
    `w-full py-3.5 px-5 rounded-full text-sm font-bold tracking-widest transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-wait ${
      plan.isPopular
        ? 'bg-brand-gold text-[#181715] hover:bg-white'
        : 'bg-[#181715] text-white hover:bg-brand-red'
    }`;

  return (
    <div className="pt-[150px] md:pt-40 pb-24 px-5 md:px-12 lg:px-20 min-h-[100dvh] bg-theme-bg text-theme-text">
      {subscribeMsg && (
        <div
          role="status"
          className="fixed top-24 left-1/2 -translate-x-1/2 z-50 max-w-[90vw] inline-flex items-center gap-2.5 rounded-full bg-[#181715] text-white px-6 py-3 text-xs font-bold tracking-wider shadow-lg"
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              subscribeMsg.type === 'error' ? 'bg-brand-red' : 'bg-brand-gold'
            }`}
          />
          {subscribeMsg.text}
        </div>
      )}

      <div className="max-w-[1120px] mx-auto animate-fade-in-up">

        {/* Contemporary Editorial Masthead */}
        <header className="text-center mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-brand-gold" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
              Impact Membership · 財團法人基督教論壇基金會
            </span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-black tracking-tight leading-tight mb-5">
            訂閱論壇報
          </h1>
          <p className="text-sm md:text-base text-theme-text/65 leading-relaxed max-w-xl mx-auto">
            自 1965 年創刊，論壇報以文字記錄華人教會的腳蹤。
            您的訂閱，是這份記錄得以繼續的憑藉。
          </p>
        </header>

        {/* 桌機：訂閱方案對照表 */}
        <div className="hidden md:block bg-[#F4F0EA] border border-theme-text/[0.06] rounded-3xl p-6 lg:p-8 overflow-hidden">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">會員訂閱方案權益對照表</caption>
            <colgroup>
              <col className="w-[34%]" />
              {plans.map((plan) => (
                <col key={plan.id} />
              ))}
            </colgroup>

            <thead>
              <tr className="align-bottom">
                <th scope="col" className="py-6 pr-6 text-xs font-display uppercase tracking-[0.22em] text-theme-text/45 font-bold border-b border-theme-text/10">
                  方案內容
                </th>
                {plans.map((plan) => (
                  <th
                    key={plan.id}
                    scope="col"
                    className={`py-6 px-6 align-bottom ${
                      plan.isPopular
                        ? 'bg-[#181715] text-white rounded-t-2xl'
                        : 'border-b border-theme-text/10'
                    }`}
                  >
                    <span className="block h-6 mb-2">
                      {plan.isPopular && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold/20 text-brand-gold text-[10px] font-bold tracking-[0.18em] px-3 py-1">
                          <i className="fas fa-crown text-[9px]" /> 編輯推薦
                        </span>
                      )}
                    </span>
                    <span className="block font-serif text-xl lg:text-2xl font-bold tracking-tight mb-3 leading-snug">
                      {plan.name}
                    </span>
                    <PriceTag plan={plan} size="lg" dark={plan.isPopular} />
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              <tr>
                <th scope="row" className="py-5 pr-6 align-top text-xs font-display uppercase tracking-[0.22em] text-theme-text/45 font-bold border-b border-theme-text/10">
                  方案說明
                </th>
                {plans.map((plan) => (
                  <td
                    key={plan.id}
                    className={`py-5 px-6 align-top text-sm leading-relaxed ${
                      plan.isPopular
                        ? 'bg-[#181715] text-white/75 border-b border-white/10'
                        : 'text-theme-text/65 border-b border-theme-text/10'
                    }`}
                  >
                    {plan.description}
                  </td>
                ))}
              </tr>

              {featureRows.map((feature) => (
                <tr key={feature}>
                  <th scope="row" className="py-4 pr-6 text-sm font-medium text-theme-text/85 border-b border-theme-text/10">
                    {feature}
                  </th>
                  {plans.map((plan) => {
                    const included = plan.features.includes(feature);
                    return (
                      <td
                        key={plan.id}
                        className={`py-4 px-6 text-center ${
                          plan.isPopular
                            ? 'bg-[#181715] border-b border-white/10'
                            : 'border-b border-theme-text/10'
                        }`}
                      >
                        <span
                          className={
                            included
                              ? plan.isPopular
                                ? 'text-brand-gold'
                                : 'text-brand-red'
                              : plan.isPopular
                                ? 'text-white/20'
                                : 'text-theme-text/20'
                          }
                          aria-hidden="true"
                        >
                          {included ? '●' : '—'}
                        </span>
                        <span className="sr-only">{included ? '包含' : '不包含'}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr>
                <td className="py-7 pr-6" />
                {plans.map((plan) => (
                  <td
                    key={plan.id}
                    className={`py-7 px-6 ${plan.isPopular ? 'bg-[#181715] rounded-b-2xl' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => void handleSubscribe(plan.id)}
                      disabled={isSubmitting}
                      className={buttonClass(plan)}
                    >
                      {subscribeLabel(plan)}
                    </button>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>

        {/* 手機：逐一列出的訂閱方案卡片 */}
        <div className="md:hidden flex flex-col gap-5">
          {plans.map((plan) => (
            <section
              key={plan.id}
              className={`rounded-3xl p-6 sm:p-7 border ${
                plan.isPopular
                  ? 'bg-[#181715] text-white border-[#181715]'
                  : 'bg-[#F4F0EA] text-theme-text border-theme-text/[0.06]'
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <h2 className="font-serif text-2xl font-bold tracking-tight leading-snug">{plan.name}</h2>
                {plan.isPopular && (
                  <span className="shrink-0 mt-1 inline-flex items-center gap-1.5 rounded-full bg-brand-gold/20 text-brand-gold text-[10px] font-bold tracking-[0.18em] px-3 py-1">
                    <i className="fas fa-crown text-[9px]" /> 編輯推薦
                  </span>
                )}
              </div>

              <div className={`pb-4 mb-4 border-b ${plan.isPopular ? 'border-white/15' : 'border-theme-text/10'}`}>
                <PriceTag plan={plan} size="sm" dark={plan.isPopular} />
              </div>

              <p className={`text-sm leading-relaxed mb-5 ${plan.isPopular ? 'text-white/70' : 'text-theme-text/65'}`}>
                {plan.description}
              </p>

              <ul className="flex flex-col gap-2.5 mb-7">
                {featureRows.map((feature) => {
                  const included = plan.features.includes(feature);
                  return (
                    <li
                      key={feature}
                      className={`flex items-baseline gap-3 text-sm ${
                        included
                          ? plan.isPopular
                            ? 'text-white/90'
                            : 'text-theme-text/85'
                          : plan.isPopular
                            ? 'text-white/30'
                            : 'text-theme-text/30'
                      }`}
                    >
                      <span
                        className={
                          included
                            ? `${plan.isPopular ? 'text-brand-gold' : 'text-brand-red'} text-[8px]`
                            : 'text-[8px]'
                        }
                        aria-hidden="true"
                      >
                        {included ? '●' : '—'}
                      </span>
                      <span className="sr-only">{included ? '包含' : '不包含'}</span>
                      <span className={included ? '' : 'line-through opacity-75'}>{feature}</span>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={() => void handleSubscribe(plan.id)}
                disabled={isSubmitting}
                className={buttonClass(plan)}
              >
                {subscribeLabel(plan)}
              </button>
            </section>
          ))}
        </div>

        <p className="mt-10 md:mt-12 rounded-2xl bg-[#F4F0EA] px-5 py-4 text-xs text-theme-text/55 leading-relaxed">
          訂閱費用含郵資，紙本報僅寄送台灣本島與離島地區。訂閱後可於會員專區查詢配送與續訂狀態。
        </p>

      </div>
    </div>
  );
}
