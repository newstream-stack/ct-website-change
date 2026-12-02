import { Fragment, useState, useEffect, useRef, type FormEvent, type ReactNode } from 'react';
import type { DonationFormPayload } from '../types/donation';
import { OFFLINE_PAYMENT_METHODS, DONATION_CONTACT, REMITTANCE_NOTES } from '../data/donationChannels';
import { getPlan, submitDonation } from '../api/plans';
import { buildPaymentReturnUrl, redirectToExternalUrl } from '../utils/navigation';
import { formatCheckoutAmountLabel } from '../utils/donationAmount';
import AsyncPageState from './AsyncPageState';
import { useAsyncData } from '../hooks/useAsyncData';

// ─── Types ──────────────────────────────────────────────────────────────────

interface DonationPlanDetailProps {
  planId: number;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const DEFAULT_PRESET_AMOUNTS = [1000, 3000, 5000, 10000, 50000];
const INSTALLMENT_PERIODS = [6, 12, 18];
const RECEIPT_OPTIONS = ['年度彙開', '按月寄送', '不需收據'] as const;

const DEFAULT_FORM: Omit<DonationFormPayload, 'planId'> = {
  paymentType: 'one-time',
  amount: 1000,
  installmentPeriod: 6,
  paymentMethod: 'credit-card',
  donor: { name: '', phone: '', email: '', address: '' },
  receipt: { address: '', option: '年度彙開', title: '', taxId: '' },
  gift: { address: '' },
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function LoadingScreen() {
  return (
    <div className="w-full h-[100dvh] flex flex-col items-center justify-center bg-theme-bg text-theme-text">
      <div className="w-12 h-12 border-4 border-theme-text/15 border-t-brand-red rounded-full animate-spin mb-4" />
      <p className="font-display tracking-widest text-sm text-theme-text/60">載入方案資料中...</p>
    </div>
  );
}

function StepLabel({ step, label }: { step: string; label: string }) {
  return (
    <label className="flex items-center gap-2.5 font-display text-xs md:text-sm font-bold uppercase tracking-[0.2em] mb-4 text-theme-text/70">
      <span className="w-6 h-6 rounded-full bg-brand-red text-white flex items-center justify-center text-[10px] font-bold">
        {step}
      </span>
      {label}
    </label>
  );
}

function SelectButton({
  active,
  onClick,
  children,
  className = '',
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full font-bold transition-colors duration-200 cursor-pointer ${
        active
          ? 'bg-brand-red text-white'
          : 'bg-[#F4F0EA] text-theme-text hover:bg-[#ECE6DC]'
      } ${className}`}
    >
      {children}
    </button>
  );
}

function PaymentMethodCard({
  active,
  onClick,
  label,
  sublabel,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  sublabel: string;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-4 sm:p-5 cursor-pointer rounded-2xl flex items-center gap-4 transition-colors duration-200 ${
        active
          ? 'bg-[#181715] text-white'
          : 'bg-[#F4F0EA] hover:bg-[#ECE6DC] text-theme-text'
      }`}
    >
      <div
        className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
          active ? 'border-brand-red' : 'border-theme-text/30'
        }`}
      >
        <div
          className={`w-2.5 h-2.5 rounded-full bg-brand-red transition-transform duration-200 ${
            active ? 'scale-100' : 'scale-0'
          }`}
        />
      </div>
      <div className="flex flex-col min-w-0">
        <span className={`font-bold ${active ? 'text-white' : 'text-theme-text'}`}>{label}</span>
        <span className={`text-xs ${active ? 'text-white/65' : 'text-theme-text/50'}`}>{sublabel}</span>
      </div>
      <div className="ml-auto shrink-0">{icon}</div>
    </button>
  );
}

// ─── Container (邏輯層) ───────────────────────────────────────────────────────

export default function DonationPlanDetail({ planId }: DonationPlanDetailProps) {
  const { data: plan, error: loadError, isLoading, reload } = useAsyncData(
    `donation-plan:${planId}`,
    async (signal) => (await getPlan(planId, { signal })) ?? null,
    null,
  );
  const [customAmountStr, setCustomAmountStr] = useState('');
  // 使用者正在手動輸入每期金額時才有值；其餘時候顯示由總金額換算的值
  const [perPeriodDraft, setPerPeriodDraft] = useState<string | null>(null);
  const [formData, setFormData] = useState<DonationFormPayload>({ planId, ...DEFAULT_FORM });
  const [submitMsg, setSubmitMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const idempotency = useRef<{ fingerprint: string; key: string } | null>(null);

  const updateForm = (updates: Partial<DonationFormPayload>) =>
    setFormData((prev) => ({ ...prev, ...updates }));

  const updateDonor = (field: keyof DonationFormPayload['donor'], value: string) =>
    setFormData((prev) => ({ ...prev, donor: { ...prev.donor, [field]: value } }));

  const updateReceipt = (field: keyof DonationFormPayload['receipt'], value: string) =>
    setFormData((prev) => ({ ...prev, receipt: { ...prev.receipt, [field]: value } }));

  const perPeriodStr = perPeriodDraft
    ?? (formData.installmentPeriod ? String(Math.ceil(formData.amount / formData.installmentPeriod)) : '');

  // 定期定額不支援 Line Pay，切過去時若已選 Line Pay 就一併改成信用卡
  const selectPaymentType = (paymentType: DonationFormPayload['paymentType']) =>
    setFormData((prev) => ({
      ...prev,
      paymentType,
      paymentMethod: paymentType === 'installment' && prev.paymentMethod === 'line-pay' ? 'credit-card' : prev.paymentMethod,
    }));

  // ── Form submit ───────────────────────────────────────────────────────────
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const requiredFields = [formData.donor.name, formData.donor.phone, formData.donor.email, formData.donor.address];
    if (formData.receipt.option !== '不需收據') requiredFields.push(formData.receipt.address);
    if (requiredFields.some((value) => !value.trim())) {
      setSubmitMsg({ type: 'error', text: '請完整填寫所有必填資料。' });
      return;
    }
    if (!Number.isFinite(formData.amount) || formData.amount < 100 || formData.amount > 10_000_000) {
      setSubmitMsg({ type: 'error', text: '奉獻金額需介於 NT$100 至 NT$10,000,000。' });
      return;
    }
    try {
      setIsSubmitting(true);
      setSubmitMsg(null);
      const payload = { ...formData, returnUrl: buildPaymentReturnUrl('donation') };
      const fingerprint = JSON.stringify(payload);
      if (idempotency.current?.fingerprint !== fingerprint) {
        idempotency.current = { fingerprint, key: crypto.randomUUID() };
      }
      const response = await submitDonation(payload, idempotency.current.key);
      if (response.paymentUrl) {
        redirectToExternalUrl(response.paymentUrl);
        return;
      }
      setSubmitMsg({ type: 'success', text: `奉獻資料已建立（編號：${response.donationId}），請依後續付款指示完成程序。` });
    } catch (error) {
      setSubmitMsg({ type: 'error', text: error instanceof Error ? error.message : '奉獻資料送出失敗，請稍後再試。' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 手機版表單在長篇故事之後（實測要捲約 2000px），沒看到表單時就在底部固定一條捷徑。
  const [isFormInView, setIsFormInView] = useState(false);
  useEffect(() => {
    const form = document.getElementById('donation-form');
    if (!form) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsFormInView(entry.isIntersecting),
      { threshold: 0.08 },
    );
    observer.observe(form);
    return () => observer.disconnect();
  }, [plan?.id]);

  const scrollToForm = () => {
    document.getElementById('donation-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isLoading) return <LoadingScreen />;
  if (loadError || !plan) return <AsyncPageState error={loadError ?? new Error('找不到奉獻專案')} onRetry={reload} />;

  // 方案文案常寫明門檻（例如「奉獻 2000 元贈 1 組」），金額鈕要跟著方案走。
  const presetAmounts = plan.suggestedAmounts?.length ? plan.suggestedAmounts : DEFAULT_PRESET_AMOUNTS;

  const inputCls =
    'w-full bg-[#F4F0EA] border border-transparent rounded-xl py-3.5 px-4 text-base text-theme-text focus:outline-none focus:border-brand-red focus:bg-theme-bg transition-colors placeholder-theme-text/35';

  // ── View ─────────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-[100dvh] md:h-[100dvh] md:overflow-hidden flex flex-col md:flex-row pt-[150px] md:pt-0 bg-theme-bg">

      {/* ── Left: Plan Info ─────────────────────────────────────────────── */}
      <div className="w-full md:w-[45%] h-auto md:h-full flex flex-col bg-theme-bg md:border-r border-theme-text/8 overflow-y-auto hide-scrollbar md:pt-40">
        <div className="px-6 md:px-10 lg:px-14 pt-2 shrink-0">
          <div className="w-full relative overflow-hidden rounded-3xl bg-[#F4F0EA]">
            <img src={plan.imageUrl} alt={plan.title} decoding="async" fetchPriority="high" className="w-full h-auto" />
          </div>
        </div>
        <div className="p-6 sm:p-8 md:p-10 lg:p-14 flex flex-col text-theme-text flex-grow">
          <h1 className="text-3xl md:text-4xl lg:text-[40px] font-serif font-black leading-[1.2] text-theme-text mb-7">
            {plan.title.split('——').map((part, i) => (
              <Fragment key={i}>
                {part}
                {i === 0 && '——'}
                <br className="hidden md:block" />
              </Fragment>
            ))}
          </h1>
          <button
            type="button"
            onClick={scrollToForm}
            className="md:hidden mb-8 w-full py-3.5 rounded-full text-sm font-bold tracking-wider bg-brand-red text-white hover:bg-[#181715] transition-colors cursor-pointer"
          >
            選擇金額並奉獻
          </button>
          <div className="text-theme-text/80 text-base md:text-lg leading-relaxed md:leading-loose space-y-6 max-w-2xl">
            {plan.description.split('\n').map((line, idx) =>
              line.trim() ? <p key={idx}>{line}</p> : null
            )}
          </div>
        </div>
      </div>

      {/* 手機底部捷徑：奉獻頁不顯示浮動廣告與奉獻鈕，這裡不會互相疊到 */}
      {!isFormInView && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-theme-text/10 bg-theme-bg/95 px-5 py-3 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[10px] tracking-widest uppercase text-theme-text/45">支持這個方案</p>
            <p className="truncate font-serif text-sm font-bold text-theme-text">{plan.title}</p>
          </div>
          <button
            type="button"
            onClick={scrollToForm}
            className="shrink-0 rounded-full px-5 py-2.5 text-sm font-bold tracking-wider bg-brand-red text-white hover:bg-[#181715] transition-colors cursor-pointer"
          >
            我要奉獻
          </button>
        </div>
      )}

      {/* ── Right: Donation Form ─────────────────────────────────────────── */}
      <div id="donation-form" className="scroll-mt-[120px] md:scroll-mt-0 w-full md:w-[55%] h-auto md:h-full flex flex-col p-6 pb-24 md:px-16 md:pb-16 md:pt-40 lg:px-24 lg:pb-24 overflow-y-auto overflow-x-hidden hide-scrollbar">
        <div className="w-full max-w-xl mx-auto md:mx-0 xl:mr-auto space-y-10 md:space-y-12 pb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
                Online Giving
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-black text-theme-text mb-2">奉獻方案支持</h2>
            <p className="text-theme-text/65">請選擇您的奉獻方式與金額，支持我們的事工發展。</p>
          </div>

          <form className="space-y-10" onSubmit={handleSubmit}>

            {/* Step 1: Payment Type */}
            <div className="space-y-4">
              <StepLabel step="1" label="捐款頻率" />
              <div className="grid grid-cols-2 gap-3.5">
                <SelectButton active={formData.paymentType === 'one-time'} onClick={() => selectPaymentType('one-time')} className="py-4 md:py-5 font-serif text-lg md:text-xl">
                  單次奉獻
                </SelectButton>
                <SelectButton active={formData.paymentType === 'installment'} onClick={() => selectPaymentType('installment')} className="py-4 md:py-5 font-serif text-lg md:text-xl">
                  定期定額
                </SelectButton>
              </div>
            </div>

            {/* Step 2: Amount */}
            <div className="space-y-4">
              <StepLabel step="2" label="選擇金額" />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {presetAmounts.map((amt) => (
                  <SelectButton
                    key={amt}
                    active={formData.amount === amt && !customAmountStr}
                    onClick={() => { updateForm({ amount: amt }); setCustomAmountStr(''); }}
                    className="py-3 md:py-3.5 font-display text-lg md:text-xl"
                  >
                    {amt}
                  </SelectButton>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-theme-text/10">
                <p className="text-theme-text/60 text-sm mb-3">或自行輸入金額 (至少 NT$ 100)</p>
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-theme-text/45 group-focus-within:text-brand-red transition-colors">NT$</span>
                  <input
                    type="number"
                    placeholder="自訂金額"
                    value={customAmountStr}
                    min="100"
                    max="10000000"
                    onChange={(e) => {
                      setCustomAmountStr(e.target.value);
                      updateForm({ amount: Number(e.target.value) || 0 });
                    }}
                    className="w-full bg-[#F4F0EA] border border-transparent rounded-xl py-3.5 pl-14 pr-4 text-base md:text-lg font-display text-theme-text focus:outline-none focus:border-brand-red focus:bg-theme-bg transition-colors placeholder-theme-text/35"
                  />
                </div>
              </div>

              {/* Installment periods */}
              {formData.paymentType === 'installment' && (
                <div className="mt-8 pt-4 border-t border-theme-text/10 space-y-6">
                  <div>
                    <StepLabel step="2.1" label="選擇分期期數" />
                    <div className="grid grid-cols-3 gap-3">
                      {INSTALLMENT_PERIODS.map((period) => (
                        <SelectButton
                          key={period}
                          active={formData.installmentPeriod === period}
                          onClick={() => {
                            setPerPeriodDraft(null);
                            updateForm({ installmentPeriod: period });
                          }}
                          className="py-3 md:py-3.5 font-display text-lg"
                        >
                          {period} 期
                        </SelectButton>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-theme-text/60 text-sm mb-3">每期扣款金額（可自行調整）</p>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-theme-text/45 group-focus-within:text-brand-red transition-colors">NT$</span>
                      <input
                        type="number"
                        min="1"
                        max="10000000"
                        value={perPeriodStr}
                        onChange={(e) => {
                          setPerPeriodDraft(e.target.value);
                          const val = Number(e.target.value);
                          if (val > 0) {
                            updateForm({ amount: val * (formData.installmentPeriod ?? 6) });
                          }
                        }}
                        onBlur={() => setPerPeriodDraft(null)}
                        className="w-full bg-[#F4F0EA] border border-transparent rounded-xl py-3.5 pl-14 pr-4 text-base md:text-lg font-display text-theme-text focus:outline-none focus:border-brand-red focus:bg-theme-bg transition-colors"
                      />
                    </div>
                    <p className="text-theme-text/45 text-xs mt-2">
                      總金額：NT$ {formData.amount}（{formData.installmentPeriod} 期）
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Payment Method */}
            <div className="space-y-4">
              <StepLabel step="3" label="付款方式" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <PaymentMethodCard
                  active={formData.paymentMethod === 'credit-card'}
                  onClick={() => updateForm({ paymentMethod: 'credit-card' })}
                  label="信用卡付款"
                  sublabel="Credit Card"
                  icon={<i className={`fas fa-credit-card text-xl ${formData.paymentMethod === 'credit-card' ? 'text-brand-gold' : 'text-theme-text/35'}`} />}
                />
                {formData.paymentType === 'installment' ? (
                  <div className="rounded-2xl bg-[#F4F0EA]/60 p-4 sm:p-5 flex items-center gap-4 opacity-45 cursor-not-allowed select-none">
                    <div className="w-5 h-5 rounded-full border-2 border-theme-text/30 shrink-0" />
                    <div className="flex flex-col">
                      <span className="font-bold text-theme-text">Line Pay</span>
                      <span className="text-xs text-theme-text/50">定期定額不支援</span>
                    </div>
                    <div className="ml-auto">
                      <div className="w-8 h-8 rounded-full bg-[#00B900]/40 text-white flex items-center justify-center"><i className="fab fa-line text-lg" /></div>
                    </div>
                  </div>
                ) : (
                  <PaymentMethodCard
                    active={formData.paymentMethod === 'line-pay'}
                    onClick={() => updateForm({ paymentMethod: 'line-pay' })}
                    label="Line Pay"
                    sublabel="Mobile Payment"
                    icon={<div className="w-8 h-8 rounded-full bg-[#00B900] text-white flex items-center justify-center"><i className="fab fa-line text-lg" /></div>}
                  />
                )}
              </div>
            </div>

            {/* Step 4: Donor Info */}
            <div className="space-y-6 pt-8 border-t border-theme-text/10">
              <StepLabel step="4" label="填寫資料" />
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-theme-text/80">姓名 <span className="text-brand-red">*</span></label>
                    <input type="text" required maxLength={100} autoComplete="name" placeholder="真實姓名" value={formData.donor.name} onChange={(e) => updateDonor('name', e.target.value)} className={inputCls} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-theme-text/80">電話 <span className="text-brand-red">*</span></label>
                    <input type="tel" required maxLength={30} autoComplete="tel" placeholder="聯絡電話" value={formData.donor.phone} onChange={(e) => updateDonor('phone', e.target.value)} className={inputCls} />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-theme-text/80">Email <span className="text-brand-red">*</span></label>
                  <input type="email" required maxLength={254} autoComplete="email" placeholder="電子信箱" value={formData.donor.email} onChange={(e) => updateDonor('email', e.target.value)} className={inputCls} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-theme-text/80">聯絡地址 <span className="text-brand-red">*</span></label>
                  <input type="text" required maxLength={300} autoComplete="street-address" placeholder="聯絡地址" value={formData.donor.address} onChange={(e) => updateDonor('address', e.target.value)} className={inputCls} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <label className="text-sm font-bold text-theme-text/80">奉獻收據地址 <span className="text-brand-red">*</span></label>
                    <button type="button" onClick={() => updateReceipt('address', formData.donor.address)} className="rounded-full bg-[#F4F0EA] hover:bg-brand-red text-xs font-bold text-brand-red hover:text-white px-3.5 py-1 transition-colors cursor-pointer">
                      同聯絡地址
                    </button>
                  </div>
                  <input type="text" required={formData.receipt.option !== '不需收據'} maxLength={300} placeholder="收據寄送地址" value={formData.receipt.address} onChange={(e) => updateReceipt('address', e.target.value)} className={inputCls} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <label className="text-sm font-bold text-theme-text/80">奉獻贈禮寄送地址 <span className="text-xs opacity-60 ml-1 font-normal">(選填)</span></label>
                    <button type="button" onClick={() => setFormData((prev) => ({ ...prev, gift: { address: prev.donor.address } }))} className="rounded-full bg-[#F4F0EA] hover:bg-brand-red text-xs font-bold text-brand-red hover:text-white px-3.5 py-1 transition-colors cursor-pointer">
                      同聯絡地址
                    </button>
                  </div>
                  <input type="text" maxLength={300} placeholder="贈禮寄送地址" value={formData.gift.address} onChange={(e) => setFormData((prev) => ({ ...prev, gift: { address: e.target.value } }))} className={inputCls} />
                </div>
                <div className="space-y-3 pt-4 border-t border-theme-text/10">
                  <label className="text-sm font-bold text-theme-text/80 block">收據寄送選項 <span className="text-brand-red">*</span></label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {RECEIPT_OPTIONS.map((opt) => (
                      <SelectButton key={opt} active={formData.receipt.option === opt} onClick={() => updateReceipt('option', opt)} className="py-3 text-sm md:text-base">
                        {opt}
                      </SelectButton>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-theme-text/80">收據抬頭 <span className="text-xs opacity-60 ml-1 font-normal">(選填)</span></label>
                    <input type="text" maxLength={150} placeholder="收據抬頭" value={formData.receipt.title} onChange={(e) => updateReceipt('title', e.target.value)} className={inputCls} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-theme-text/80">統一編號 <span className="text-xs opacity-60 ml-1 font-normal">(選填)</span></label>
                    <input type="text" inputMode="numeric" maxLength={8} pattern="[0-9]{8}" placeholder="統一編號" value={formData.receipt.taxId} onChange={(e) => updateReceipt('taxId', e.target.value)} className={inputCls} />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit */}
            {(() => {
              const checkoutLabel = formatCheckoutAmountLabel(
                formData.amount,
                formData.paymentType,
                formData.installmentPeriod ?? 6,
              );
              return (
                <>
                  {submitMsg && (
                    <div
                      className={`flex items-center gap-2.5 text-sm font-bold tracking-wide px-5 py-3.5 rounded-2xl mt-6 ${
                        submitMsg.type === 'success'
                          ? 'bg-brand-teal/10 text-brand-teal'
                          : 'bg-brand-red/10 text-brand-red'
                      }`}
                    >
                      <i className={`fas ${submitMsg.type === 'success' ? 'fa-circle-check' : 'fa-exclamation-circle'} shrink-0`} />
                      {submitMsg.text}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full px-6 py-4 md:py-5 bg-[#181715] text-white font-display font-bold text-base sm:text-lg uppercase tracking-[0.15em] hover:bg-brand-red transition-colors mt-8 rounded-full flex flex-wrap items-center justify-center gap-x-3 gap-y-1 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                  >
                    <span>{isSubmitting ? '處理中…' : '前往結帳'}</span>
                    <span className="font-sans font-normal text-xs sm:text-sm tracking-normal opacity-80">{checkoutLabel}</span>
                    <i className="fas fa-arrow-right text-xs" />
                  </button>
                </>
              );
            })()}
            <p className="text-center text-xs text-theme-text/45 mt-4">點擊結帳即表示您同意我們的服務條款與隱私權政策。</p>

            {/* Alternative Payment Methods */}
            <div className="mt-16 pt-12 border-t border-theme-text/10 space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-brand-teal" />
                  <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-teal">
                    Offline Channels
                  </span>
                </div>
                <h3 className="text-2xl md:text-3xl font-serif font-black text-theme-text">其他付款方式</h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {OFFLINE_PAYMENT_METHODS.map((method) => (
                  <div key={method.title} className="rounded-2xl bg-[#F4F0EA] p-5 sm:p-6">
                    <h4 className="font-serif text-lg font-bold text-theme-text mb-3">{method.title}</h4>
                    {/* 固定寬度的 label 欄：欄位窄的時候 label 才不會被壓成直排 */}
                    <dl className="space-y-2">
                      {method.rows.map((row) => (
                        <div key={row.label} className="grid grid-cols-[3rem_1fr] gap-x-3 items-baseline">
                          <dt className="font-display text-xs font-bold tracking-widest text-theme-text/45 whitespace-nowrap">{row.label}</dt>
                          <dd className="text-sm sm:text-base text-theme-text/85 break-words">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl bg-[#181715] text-white p-6 md:p-7 space-y-3">
                <p className="font-serif text-base font-bold text-brand-gold">匯款後請告知帳號末五碼</p>
                <ul className="text-sm text-white/75 leading-relaxed space-y-1">
                  {REMITTANCE_NOTES.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
                <dl className="grid grid-cols-[3rem_1fr] gap-x-3 gap-y-2 items-baseline pt-2 border-t border-white/10">
                  <dt className="font-display text-xs font-bold tracking-widest text-white/45">Tel</dt>
                  <dd className="text-sm sm:text-base text-white/90">{DONATION_CONTACT.tel}</dd>
                  <dt className="font-display text-xs font-bold tracking-widest text-white/45">Fax</dt>
                  <dd className="text-sm sm:text-base text-white/90">{DONATION_CONTACT.fax}</dd>
                  <dt className="font-display text-xs font-bold tracking-widest text-white/45">Mail</dt>
                  <dd className="text-sm sm:text-base break-all">
                    <a href={`mailto:${DONATION_CONTACT.email}`} className="text-brand-gold font-bold underline underline-offset-4 hover:text-white transition-colors">
                      {DONATION_CONTACT.email}
                    </a>
                  </dd>
                </dl>
              </div>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
