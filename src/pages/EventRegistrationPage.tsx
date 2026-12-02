import { useRef, useState, type FormEvent } from 'react';
import { getEvent, registerForEvent } from '../api/events';
import AsyncPageState from '../components/AsyncPageState';
import { useAsyncData } from '../hooks/useAsyncData';
import type { EventRegistrationResponse } from '../types/event';
import { buildPaymentReturnUrl, redirectToExternalUrl } from '../utils/navigation';
import { scrollToTop } from '../utils/scroll';

interface EventRegistrationPageProps {
  goToCategory: (category: string) => void;
}

const EVENT_ID = 'impact-2026';

export default function EventRegistrationPage({ goToCategory }: EventRegistrationPageProps) {
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registration, setRegistration] = useState<EventRegistrationResponse | null>(null);
  const [submitError, setSubmitError] = useState('');
  const idempotency = useRef<{ fingerprint: string; key: string } | null>(null);
  const { data: event, error, isLoading, reload } = useAsyncData(
    `event-${EVENT_ID}`,
    (signal) => getEvent(EVENT_ID, { signal }),
    null,
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!event || !selectedTicket || isSubmitting) {
      if (!selectedTicket) setSubmitError('請先選擇票種');
      return;
    }
    const formData = new FormData(e.currentTarget);
    const attendee = {
      name: String(formData.get('name') ?? '').trim(),
      title: String(formData.get('title') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      phone: String(formData.get('phone') ?? '').trim(),
      organization: String(formData.get('organization') ?? '').trim(),
      remarks: String(formData.get('remarks') ?? '').trim(),
    };
    if (!attendee.name || !attendee.email || !attendee.phone) {
      setSubmitError('請完整填寫姓名、電子信箱與聯絡電話');
      return;
    }
    try {
      setSubmitError('');
      setIsSubmitting(true);
      const payload = {
        ticketId: selectedTicket,
        returnUrl: buildPaymentReturnUrl('event'),
        attendee,
      };
      const fingerprint = JSON.stringify(payload);
      if (idempotency.current?.fingerprint !== fingerprint) {
        idempotency.current = { fingerprint, key: crypto.randomUUID() };
      }
      const response = await registerForEvent(event.id, payload, idempotency.current.key);
      setRegistration(response);
      if (response.paymentUrl) {
        redirectToExternalUrl(response.paymentUrl);
        return;
      }
      scrollToTop();
    } catch (submitFailure) {
      setSubmitError(submitFailure instanceof Error ? submitFailure.message : '報名送出失敗，請稍後再試');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !event) return <AsyncPageState error={error} onRetry={error ? reload : undefined} />;

  const tickets = event.tickets;
  const selectedPrice = tickets.find((ticket) => ticket.id === selectedTicket)?.price;

  const inputBaseCls =
    'w-full bg-[#F4F0EA] border border-transparent focus:border-brand-red focus:bg-theme-bg text-theme-text text-base rounded-xl block p-3.5 outline-none transition-colors placeholder-theme-text/35';

  if (registration) {
    const isConfirmed = registration.status === 'confirmed';
    return (
      <div className="pt-[150px] md:pt-40 pb-24 px-5 min-h-[100dvh] flex items-center justify-center bg-theme-bg text-theme-text">
        <div className="max-w-xl w-full text-center p-8 sm:p-12 rounded-3xl bg-[#F4F0EA] animate-fade-in-up">
          <div className="w-20 h-20 bg-brand-teal rounded-full flex items-center justify-center text-white text-3xl mx-auto mb-6">
            <i className="fas fa-check" />
          </div>
          <h2 className="text-3xl font-serif font-black mb-4">{isConfirmed ? '報名成功！' : '報名資料已建立'}</h2>
          <p className="text-theme-text/75 mb-8 leading-relaxed">
            感謝您報名參加「{event.name}」。<br />
            {isConfirmed ? '您的報名已確認，請留意電子信箱中的活動通知。' : '目前尚待付款確認，完成付款後才會正式保留名額。'}
          </p>
          <p className="inline-block rounded-full bg-theme-bg px-4 py-1.5 text-xs font-display font-bold tracking-wider text-theme-text/55 mb-8">
            報名編號：{registration.registrationId}
          </p>
          <div>
            <button
              type="button"
              onClick={() => goToCategory('首頁')}
              className="rounded-full bg-[#181715] hover:bg-brand-red text-white px-8 py-3.5 text-sm font-bold tracking-wider transition-colors cursor-pointer"
            >
              回首頁
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-[150px] md:pt-40 pb-24 min-h-[100dvh] bg-theme-bg text-theme-text relative">

      {/* Hero Section */}
      <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-12 md:mb-16">
        <div className="relative rounded-3xl overflow-hidden bg-[#181715] min-h-[340px] md:min-h-[440px] flex items-end p-6 sm:p-10 md:p-14">
          <img
            loading="eager"
            decoding="async"
            src={event.imageUrl}
            alt={event.name}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />
          <div className="relative z-10 max-w-3xl animate-fade-in-up">
            <span className="inline-block rounded-full bg-brand-red text-white font-display font-bold tracking-[0.22em] uppercase text-[11px] px-3.5 py-1 mb-4">
              {event.eyebrow}
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-black tracking-tight text-white mb-4 leading-tight">
              {event.name}
            </h1>
            <p className="max-w-2xl text-sm md:text-base font-sans leading-relaxed text-white/80">
              {event.description}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 flex flex-col lg:grid lg:grid-cols-12 gap-10 lg:gap-12">

        {/* Left Column: Event Details & Form */}
        <div className="lg:col-span-7 flex flex-col gap-10 order-2 lg:order-1">

          {/* Info Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F4F0EA] p-5 sm:p-6 rounded-2xl flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-theme-bg text-brand-red flex items-center justify-center shrink-0">
                <i className="far fa-calendar-alt text-lg" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-sm tracking-wider uppercase mb-1 text-theme-text">活動日期</h4>
                <p className="text-xs sm:text-sm text-theme-text/70 whitespace-pre-line leading-relaxed">{event.dateLabel}</p>
              </div>
            </div>
            <div className="bg-[#F4F0EA] p-5 sm:p-6 rounded-2xl flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-theme-bg text-brand-teal flex items-center justify-center shrink-0">
                <i className="fas fa-map-marker-alt text-lg" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-sm tracking-wider uppercase mb-1 text-theme-text">活動地點</h4>
                <p className="text-xs sm:text-sm text-theme-text/70 whitespace-pre-line leading-relaxed">{event.venue}</p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
                Attendee Details
              </span>
            </div>
            <h3 className="text-2xl md:text-3xl font-serif font-black text-theme-text">報名資料填寫</h3>
          </div>

          <form id="registration-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-theme-text/70 ml-1">姓名 Name *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-theme-text/40">
                    <i className="far fa-user text-sm" />
                  </div>
                  <input name="name" type="text" required maxLength={100} autoComplete="name" className={`${inputBaseCls} pl-11`} placeholder="王大明" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-theme-text/70 ml-1">稱謂 Title</label>
                <div className="relative">
                  <select name="title" className={`${inputBaseCls} appearance-none cursor-pointer pr-10`}>
                    <option value="mr">先生</option>
                    <option value="ms">女士</option>
                    <option value="pastor">牧師</option>
                    <option value="elder">長老</option>
                    <option value="other">其他</option>
                  </select>
                  <i className="fas fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-theme-text/45 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-theme-text/70 ml-1">電子信箱 Email *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-theme-text/40">
                  <i className="far fa-envelope text-sm" />
                </div>
                <input name="email" type="email" required maxLength={254} autoComplete="email" className={`${inputBaseCls} pl-11`} placeholder="david@example.com" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-theme-text/70 ml-1">聯絡電話 Phone *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-theme-text/40">
                  <i className="fas fa-phone-alt text-sm" />
                </div>
                <input name="phone" type="tel" required maxLength={30} autoComplete="tel" className={`${inputBaseCls} pl-11`} placeholder="0912-345-678" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-theme-text/70 ml-1">所屬教會 / 機構 / 公司名稱 Organization</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-theme-text/40">
                  <i className="far fa-building text-sm" />
                </div>
                <input name="organization" type="text" maxLength={150} autoComplete="organization" className={`${inputBaseCls} pl-11`} placeholder="填寫所屬單位名稱" />
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-1">
              <label className="text-xs font-bold uppercase tracking-wider text-theme-text/70 ml-1">給大會的留言或特殊需求 (如有) Remarks</label>
              <textarea name="remarks" rows={3} maxLength={1000} className={`${inputBaseCls} resize-none`} placeholder="例如：飲食禁忌 (素食) 等..." />
            </div>

            {submitError && (
              <p role="alert" className="rounded-xl bg-brand-red/10 text-brand-red px-4 py-3 text-sm font-bold">
                {submitError}
              </p>
            )}
          </form>

          {/* Mobile Checkout Section (Visible only on mobile) */}
          <div className="lg:hidden rounded-3xl bg-[#F4F0EA] p-6 mt-2">
            <div className="flex justify-between items-center mb-5">
              <span className="font-bold tracking-wider uppercase text-sm text-theme-text/75">總計 Total</span>
              <span className="font-display font-black text-3xl text-brand-red">
                {selectedPrice === undefined ? '請選擇票種' : `NT$ ${selectedPrice.toLocaleString()}`}
              </span>
            </div>

            <button
              type="submit"
              form="registration-form"
              disabled={isSubmitting}
              className={`w-full bg-brand-red hover:bg-[#181715] text-white py-4 rounded-full font-bold tracking-wider uppercase transition-colors cursor-pointer ${isSubmitting ? 'opacity-80 cursor-wait' : ''}`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <i className="fas fa-circle-notch fa-spin" /> 處理中 Processing...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  確認報名 Checkout <i className="fas fa-arrow-right text-xs" />
                </span>
              )}
            </button>
            <p className="text-[11px] text-theme-text/50 text-center mt-4">點擊報名即表示您同意本會之隱私權政策與活動條款。</p>
          </div>

        </div>

        {/* Right Column: Ticket Selection & Checkout */}
        <div className="lg:col-span-5 relative order-1 lg:order-2">
          <div className="lg:sticky lg:top-36 flex flex-col gap-6">
            <div className="bg-[#F4F0EA] rounded-3xl p-6 md:p-8 flex flex-col gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-brand-gold" />
                  <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-gold">
                    Ticket Tiers
                  </span>
                </div>
                <h3 className="text-2xl font-serif font-black text-theme-text">請選擇您的票種</h3>
              </div>

              <div className="flex flex-col gap-3.5">
                {tickets.map((t) => {
                  const isSelected = selectedTicket === t.id;
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setSelectedTicket(t.id)}
                      className={`w-full text-left p-5 rounded-2xl cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#181715] text-white ring-2 ring-brand-red'
                          : 'bg-theme-bg hover:bg-theme-bg/75 text-theme-text'
                      }`}
                    >
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <h4 className={`font-serif font-bold ${isSelected ? 'text-white text-lg' : 'text-theme-text text-base'}`}>
                          {t.name}
                        </h4>
                        <span className={`font-display font-black text-xl shrink-0 whitespace-nowrap ${isSelected ? 'text-brand-gold' : 'text-brand-red'}`}>
                          NT$ {t.price.toLocaleString()}
                        </span>
                      </div>
                      <ul className={`text-xs flex flex-col gap-2 ${isSelected ? 'text-white/75' : 'text-theme-text/65'}`}>
                        {t.features.map((feature, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <i className={`fas fa-check mt-0.5 text-[10px] ${isSelected ? 'text-brand-gold' : 'text-brand-red/70'}`} />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              <div className="hidden lg:block border-t border-theme-text/10 pt-6 mt-1">
                <div className="flex justify-between items-center mb-6">
                  <span className="font-bold tracking-wider uppercase text-sm text-theme-text/75">總計 Total</span>
                  <span className="font-display font-black text-3xl text-brand-red">
                    {selectedPrice === undefined ? '請選擇票種' : `NT$ ${selectedPrice.toLocaleString()}`}
                  </span>
                </div>

                <button
                  type="submit"
                  form="registration-form"
                  disabled={isSubmitting}
                  className={`w-full bg-brand-red hover:bg-[#181715] text-white py-4 rounded-full font-bold tracking-wider uppercase transition-colors cursor-pointer ${isSubmitting ? 'opacity-80 cursor-wait' : ''}`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <i className="fas fa-circle-notch fa-spin" /> 處理中 Processing...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      確認報名 Checkout <i className="fas fa-arrow-right text-xs" />
                    </span>
                  )}
                </button>
                <p className="text-[11px] text-theme-text/50 text-center mt-4">點擊報名即表示您同意本會之隱私權政策與活動條款。</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
