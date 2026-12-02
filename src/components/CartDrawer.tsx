import { useRef, useState } from 'react';
import { createOrder } from '../api/orders';
import type { CartItem, Order, PaymentMethod } from '../types';
import { buildPaymentReturnUrl, redirectToExternalUrl } from '../utils/navigation';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveItem: (productId: number, variant?: string) => void;
  onUpdateQuantity: (productId: number, qty: number, variant?: string) => void;
  onClearCart: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onRemoveItem,
  onUpdateQuantity,
  onClearCart
}: CartDrawerProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('credit-card');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const idempotency = useRef<{ fingerprint: string; key: string } | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = subtotal > 1000 || subtotal === 0 ? 0 : 80;
  const total = subtotal + shippingFee;

  const handleCheckoutSubmit = async () => {
    if (isSubmitting) return;
    if (![name, phone, email, address].every((value) => value.trim())) {
      setFormError('請填寫所有必填欄位');
      return;
    }
    try {
      setFormError('');
      setIsSubmitting(true);
      const payload = {
        returnUrl: buildPaymentReturnUrl('order'),
        recipient: { name: name.trim(), phone: phone.trim(), email: email.trim(), address: address.trim() },
        paymentMethod,
        items: cartItems.map(({ product, quantity, variant }) => ({ productId: product.id, quantity, variant })),
      };
      const fingerprint = JSON.stringify(payload);
      if (idempotency.current?.fingerprint !== fingerprint) {
        idempotency.current = { fingerprint, key: crypto.randomUUID() };
      }
      const response = await createOrder(payload, idempotency.current.key);
      setCreatedOrder(response.order);
      if (response.paymentUrl) {
        redirectToExternalUrl(response.paymentUrl);
        return;
      }
      setStep(3);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '訂單建立失敗，請稍後再試');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinish = () => {
    onClearCart();
    setStep(1);
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setCreatedOrder(null);
    idempotency.current = null;
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        role="dialog"
        aria-modal={isOpen ? 'true' : undefined}
        aria-hidden={!isOpen}
        aria-label="購物車"
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity duration-500 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={step === 3 ? handleFinish : onClose}
      />

      {/* Drawer Body */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-[450px] max-w-[100vw] bg-theme-bg text-theme-text shadow-[-12px_0_48px_rgba(0,0,0,0.22)] border-l border-theme-text/10 transition-transform duration-500 transform flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-theme-text/[0.08] flex justify-between items-center bg-[#F4F0EA]/80 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-brand-red" />
            <h2 className="font-serif font-black text-xl tracking-tight">
              {step === 1 && `購物車 (${cartItems.reduce((acc, i) => acc + i.quantity, 0)})`}
              {step === 2 && '填寫寄送資料'}
              {step === 3 && '結帳完成'}
            </h2>
          </div>
          <button
            type="button"
            onClick={step === 3 ? handleFinish : onClose}
            aria-label="關閉購物車"
            className="w-9 h-9 rounded-full bg-theme-bg border border-theme-text/10 flex items-center justify-center text-theme-text/60 hover:bg-[#181715] hover:text-white transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto p-6 hide-scrollbar">

          {/* STEP 1: CART LISTING */}
          {step === 1 && (
            <>
              {cartItems.length === 0 ? (
                <div className="h-[60vh] flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 rounded-full bg-[#F4F0EA] flex items-center justify-center text-theme-text/35 mb-6 border border-theme-text/[0.08]">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <h3 className="font-serif font-black text-xl mb-2">購物車是空的</h3>
                  <p className="text-sm text-theme-text/55 font-light mb-8 max-w-xs">您的購物車中目前沒有任何信仰好物。快去尋找為你預備的信仰美學禮物吧！</p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full font-display font-bold uppercase tracking-widest text-xs bg-[#181715] text-white px-7 py-3.5 hover:bg-brand-red transition-colors cursor-pointer"
                  >
                    前往選購
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={`${item.product.id}-${item.variant ?? ''}`} className="flex gap-4 p-4 rounded-2xl bg-[#F4F0EA] border border-theme-text/[0.06]">
                      <div className="w-20 h-24 bg-theme-bg border border-theme-text/[0.08] rounded-xl overflow-hidden flex-shrink-0">
                        <img src={item.product.imageUrl} alt={item.product.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-serif font-bold text-base leading-snug line-clamp-2">{item.product.name}</h4>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.product.id, item.variant)}
                              className="text-theme-text/35 hover:text-brand-red transition-colors cursor-pointer"
                              title="移除商品"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                          {item.variant && (
                            <span className="text-xs text-theme-text/55 block mt-0.5">規格：{item.variant}</span>
                          )}
                          <span className="font-display text-brand-red text-sm font-bold block mt-1">NT$ {item.product.price.toLocaleString()}</span>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-theme-text/10 bg-theme-bg rounded-full overflow-hidden h-8">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1), item.variant)}
                              className="w-8 h-full flex items-center justify-center text-theme-text/60 hover:bg-[#ECE6DC] transition-colors cursor-pointer"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                              </svg>
                            </button>
                            <span className="w-8 text-center font-display text-xs font-bold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.product.id, Math.min(item.product.stock, item.quantity + 1), item.variant)}
                              disabled={item.quantity >= item.product.stock}
                              className="w-8 h-full flex items-center justify-center text-theme-text/60 hover:bg-[#ECE6DC] transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                            </button>
                          </div>
                          <span className="font-display font-black text-sm text-theme-text">NT$ {(item.product.price * item.quantity).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT FORM */}
          {step === 2 && (
            <form onSubmit={(event) => { event.preventDefault(); void handleCheckoutSubmit(); }} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1">收件人姓名 *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  placeholder="真實姓名"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#F4F0EA] border border-theme-text/10 rounded-xl py-3 px-4 text-base text-theme-text focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors placeholder-theme-text/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1">聯絡電話 *</label>
                <input
                  type="tel"
                  required
                  maxLength={30}
                  autoComplete="tel"
                  placeholder="聯絡電話"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#F4F0EA] border border-theme-text/10 rounded-xl py-3 px-4 text-base text-theme-text focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors placeholder-theme-text/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1">電子郵件 *</label>
                <input
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  placeholder="電子信箱"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F4F0EA] border border-theme-text/10 rounded-xl py-3 px-4 text-base text-theme-text focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors placeholder-theme-text/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1">寄送地址 *</label>
                <input
                  type="text"
                  required
                  maxLength={300}
                  autoComplete="street-address"
                  placeholder="收件地址"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#F4F0EA] border border-theme-text/10 rounded-xl py-3 px-4 text-base text-theme-text focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors placeholder-theme-text/30"
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1 block">付款方式 *</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('credit-card')}
                    className={`border p-4 cursor-pointer rounded-2xl flex flex-col items-center gap-2 transition-colors font-bold ${
                      paymentMethod === 'credit-card'
                        ? 'border-[#181715] bg-[#181715] text-white'
                        : 'border-theme-text/10 bg-[#F4F0EA] hover:bg-[#ECE6DC] text-theme-text'
                    }`}
                  >
                    <i className={`fas fa-credit-card text-lg ${paymentMethod === 'credit-card' ? 'text-brand-gold' : 'text-theme-text/70'}`} />
                    <span className="text-xs">信用卡付款</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('line-pay')}
                    className={`border p-4 cursor-pointer rounded-2xl flex flex-col items-center gap-2 transition-colors font-bold ${
                      paymentMethod === 'line-pay'
                        ? 'border-[#00B900] bg-[#00B900] text-white'
                        : 'border-theme-text/10 bg-[#F4F0EA] hover:bg-[#ECE6DC] text-theme-text'
                    }`}
                  >
                    <i className="fab fa-line text-xl transition-colors" style={{ color: paymentMethod === 'line-pay' ? 'white' : '#00B900' }} />
                    <span className="text-xs">Line Pay</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* STEP 3: SUCCESS PAGE */}
          {step === 3 && (
            <div className="flex flex-col items-center justify-center text-center py-8">
              <div className="w-20 h-20 rounded-full bg-brand-gold/20 text-[#9a7220] flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="font-serif font-black text-2xl mb-2 text-theme-text">訂單已建立</h3>
              <p className="text-sm text-theme-text/60 leading-relaxed mb-8 max-w-xs">我們已收到您的訂單。付款結果確認後，訂單狀態才會更新為已付款。</p>

              {/* Order Box */}
              <div className="w-full bg-[#F4F0EA] border border-theme-text/[0.06] rounded-2xl p-5 text-left mb-10 space-y-3.5">
                <div className="flex justify-between items-center text-xs pb-2.5 border-b border-theme-text/10">
                  <span className="font-bold text-theme-text/55">訂單編號</span>
                  <span className="font-display font-bold">{createdOrder?.orderNumber}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-theme-text/55 font-medium">收件人</span>
                  <span className="font-bold">{name}</span>
                </div>
                <div className="flex justify-between items-start gap-4 text-xs">
                  <span className="text-theme-text/55 font-medium shrink-0">寄送地址</span>
                  <span className="font-bold text-right break-words min-w-0">{address}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-theme-text/55 font-medium">付款方式</span>
                  <span className="font-bold">{paymentMethod === 'credit-card' ? '信用卡' : 'Line Pay'}</span>
                </div>
                <div className="flex justify-between items-center text-xs pt-2.5 border-t border-theme-text/10">
                  <span className="font-bold text-brand-red">實付金額</span>
                  <span className="font-display font-black text-brand-red text-base">NT$ {(createdOrder?.total ?? total).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Sum & Checkout Button */}
        {cartItems.length > 0 && (
          <div className="p-6 border-t border-theme-text/[0.08] bg-[#F4F0EA]/80 flex-shrink-0">
            {step === 1 && (
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-theme-text/65">
                  <span>小計</span>
                  <span className="font-display">NT$ {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-theme-text/65">
                  <span>運費</span>
                  <span className="font-display">
                    {shippingFee === 0 ? '免運費' : `NT$ ${shippingFee}`}
                  </span>
                </div>
                {shippingFee > 0 && (
                  <p className="text-[11px] text-theme-text/50 text-right">消費滿 NT$ 1,000 即可享有免運費優惠</p>
                )}
                <div className="flex justify-between items-baseline pt-2.5 border-t border-theme-text/10">
                  <span className="font-bold text-base">總計</span>
                  <span className="font-display font-black text-2xl text-brand-red">NT$ {total.toLocaleString()}</span>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="flex justify-between items-baseline mb-6">
                <span className="font-bold text-base">應付總額</span>
                <span className="font-display font-black text-2xl text-brand-red">NT$ {total.toLocaleString()}</span>
              </div>
            )}

            {/* Actions */}
            {step === 1 && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full py-4 bg-[#181715] text-white font-display font-black text-sm uppercase tracking-widest hover:bg-brand-red transition-colors rounded-full flex items-center justify-center gap-2 cursor-pointer"
              >
                前往填寫資料
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}

            {step === 2 && formError && (
              <div className="flex items-center gap-2 bg-brand-red/10 border border-brand-red/20 text-brand-red text-xs font-bold tracking-wide px-4 py-3 rounded-2xl mb-3">
                <i className="fas fa-exclamation-circle shrink-0" />
                {formError}
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={isSubmitting}
                  className="col-span-1 py-4 bg-theme-bg border border-theme-text/15 text-theme-text/75 font-display font-bold text-xs uppercase tracking-wider hover:bg-[#ECE6DC] transition-colors rounded-full cursor-pointer"
                >
                  返回
                </button>
                <button
                  type="button"
                  onClick={() => void handleCheckoutSubmit()}
                  disabled={isSubmitting}
                  className="col-span-2 py-4 bg-brand-red text-white font-display font-black text-sm uppercase tracking-widest hover:bg-[#7d151c] transition-colors rounded-full flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                >
                  {isSubmitting ? '建立訂單中…' : '前往付款'}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
              </div>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={handleFinish}
                className="w-full py-4 bg-[#181715] text-white font-display font-black text-sm uppercase tracking-widest hover:bg-brand-red transition-colors rounded-full cursor-pointer"
              >
                繼續選購
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
