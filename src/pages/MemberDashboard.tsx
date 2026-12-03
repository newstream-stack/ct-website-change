import { useState, useEffect, useRef, type FormEvent } from 'react';
import { changePassword, logout } from '../api/auth';
import { createPortal } from 'react-dom';
import { createPaymentMethodSession, getMe, getMemberStats, getDonations, getBillingHistory, updateMe } from '../api/member';
import { getOrders } from '../api/orders';
import { getSavedArticles, removeSavedArticle } from '../api/savedArticles';
import type { Member } from '../types/member';
import type { Order } from '../types';
import { getSafeExternalUrl, redirectToExternalUrl } from '../utils/navigation';
import AsyncPageState from '../components/AsyncPageState';
import { ENABLE_SHOP } from '../config/features';
import { useAsyncData } from '../hooks/useAsyncData';

interface MemberDashboardProps {
  goToCategory: (cat: string) => void;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const ALL_TABS = [
  { id: 'overview',      name: '總覽 Overview',          icon: 'fas fa-home' },
  { id: 'subscription',  name: '我的訂閱 My Plan',        icon: 'fas fa-crown' },
  { id: 'saved',         name: '收藏文章 Saved',           icon: 'far fa-bookmark' },
  { id: 'donations',     name: '奉獻紀錄 Donations',       icon: 'fas fa-hand-holding-heart' },
  { id: 'orders',        name: '購買商品 Purchased',      icon: 'fas fa-shopping-bag' },
  { id: 'settings',      name: '帳號設定 Settings',        icon: 'fas fa-cog' },
] as const;

type TabId = typeof ALL_TABS[number]['id'];

const TABS = ENABLE_SHOP ? ALL_TABS : ALL_TABS.filter((tab) => tab.id !== 'orders');

type DashboardStat = {
  value: number;
  label: string;
  tab: TabId;
};

const ORDER_STATUS_LABEL: Record<Order['status'], string> = {
  pending: '處理中',
  payment_pending: '待付款',
  paid: '已付款',
  failed: '付款失敗',
  cancelled: '已取消',
  refunded: '已退款',
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function PaymentModal({ onClose }: { onClose: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleManagePayment = async () => {
    try {
      setMessage('');
      setIsLoading(true);
      const returnUrl = new URL(window.location.pathname, window.location.origin);
      returnUrl.searchParams.set('category', '會員專區');
      const response = await createPaymentMethodSession(returnUrl.toString());
      if (!response.managementUrl) {
        setMessage('Mock 模式不會連接真實金流；正式 API 回傳管理網址後會自動導向。');
        return;
      }
      redirectToExternalUrl(response.managementUrl);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '無法開啟付款方式管理，請稍後再試');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
      <div className="bg-theme-bg border border-theme-text/10 rounded-3xl w-full max-w-md p-8 relative z-10 shadow-2xl animate-fade-in-up">
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉視窗"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#F4F0EA] text-theme-text/60 hover:bg-[#181715] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
        >
          <i className="fas fa-times text-base" />
        </button>
        <div className="inline-flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-brand-red" />
          <span className="text-[11px] font-display font-bold uppercase tracking-[0.24em] text-brand-red">Payment Method</span>
        </div>
        <h3 className="text-2xl font-serif font-black mb-6">更新付款資訊</h3>

        <div className="flex flex-col items-center gap-4 py-10 px-6 rounded-2xl bg-[#F4F0EA] border border-theme-text/[0.06]">
          <div className="w-14 h-14 rounded-full bg-[#181715] text-brand-gold flex items-center justify-center">
            <i className="far fa-credit-card text-xl" />
          </div>
          <div className="text-center">
            <p className="font-bold text-sm tracking-wider text-theme-text mb-1.5">安全管理付款方式</p>
            <p className="text-xs text-theme-text/55 leading-relaxed">
              將前往第三方金流的安全頁面進行設定，<br />本站不會接收或保存您的完整卡號。
            </p>
          </div>
        </div>

        {message && <p role="status" className="mt-4 text-xs leading-relaxed text-[#9a7220] bg-brand-gold/15 rounded-xl px-4 py-2.5">{message}</p>}

        <button
          type="button"
          onClick={() => void handleManagePayment()}
          disabled={isLoading}
          className="mt-6 w-full bg-brand-red text-white font-bold tracking-widest py-3.5 rounded-full hover:bg-[#7d151c] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-wait"
        >
          {isLoading ? '建立安全連線中…' : '前往管理付款方式'}
        </button>
      </div>
    </div>
  );
}

function OrderReceiptModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const handlePrint = () => {
    window.print();
  };

  const modal = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden p-4 sm:p-6 bg-black/60 animate-fade-in text-black">
      <div
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
      ></div>

      <div className="relative w-full max-w-4xl h-[calc(100dvh-2rem)] sm:h-[calc(100dvh-3rem)] bg-white rounded-3xl print:rounded-none overflow-hidden flex flex-col z-10 shadow-2xl">

        {/* Action Bar (Not printed) */}
        <div className="sticky top-0 bg-[#F4F0EA] px-4 md:px-6 py-3 md:py-4 border-b border-gray-200 print:hidden flex-none w-full z-30 flex justify-between items-center gap-3">
          <h3 className="font-serif font-bold text-gray-800 text-sm md:text-base m-0">電子出貨單與收據</h3>
          <div className="flex gap-2 md:gap-3 items-center shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="bg-brand-red text-white h-9 md:h-10 px-4 md:px-5 rounded-full text-xs md:text-sm font-bold tracking-widest hover:bg-[#7d151c] transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <i className="fas fa-download"></i> <span>下載 / 列印</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉收據"
              className="text-gray-500 hover:text-white hover:bg-[#181715] transition-colors w-10 h-10 flex items-center justify-center rounded-full cursor-pointer bg-white border border-gray-200"
            >
              <i className="fas fa-times text-base"></i>
            </button>
          </div>
        </div>

        {/* Printable Content */}
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-5 sm:p-8 md:p-12 bg-white print:overflow-visible print:p-0" id="printable-order-receipt">
          
          {/* Header */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-start lg:items-center border-b-2 border-brand-red pb-4 mb-6 gap-4 lg:gap-6">
            <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="h-10 px-3 bg-brand-red text-white font-black font-serif flex items-center justify-center text-base rounded-sm tracking-widest">
                IMPACT
              </div>
              <div className="text-left min-w-0">
                <h2 className="text-base sm:text-lg font-serif font-black tracking-widest text-brand-red mb-0.5 leading-snug break-words">財團法人基督教論壇基金會</h2>
                <p className="text-[10px] sm:text-xs text-gray-500 tracking-widest uppercase">Product Purchase Invoice 購物收據</p>
              </div>
            </div>
            <div className="w-full lg:w-auto min-w-0 text-xs font-sans text-gray-600 space-y-0.5">
              <p className="grid grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_auto] gap-x-2 items-baseline lg:justify-end">
                <span className="font-bold text-gray-400 uppercase tracking-widest">Order No.</span>
                <span className="break-all lg:text-right">{order.orderNumber}</span>
              </p>
              <p className="grid grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_auto] gap-x-2 items-baseline lg:justify-end">
                <span className="font-bold text-gray-400 uppercase tracking-widest">Date</span>
                <span className="break-all lg:text-right">{order.date}</span>
              </p>
            </div>
          </div>

          <h1 className="text-center font-serif text-2xl font-bold tracking-[0.2em] mb-8">電子購物收據</h1>

          {/* Customer & Shipping Info */}
          <div className="bg-gray-50 border border-gray-100 rounded-sm p-5 mb-6 text-xs sm:text-sm text-left">
            <h3 className="font-serif font-bold text-gray-800 mb-3 border-b border-gray-200 pb-2">購買與收件資訊</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              <div>
                <span className="text-gray-400 font-medium mr-2">收件人：</span>
                <span className="font-bold text-gray-800">{order.name}</span>
              </div>
              <div>
                <span className="text-gray-400 font-medium mr-2">聯絡電話：</span>
                <span className="font-bold text-gray-800">{order.phone}</span>
              </div>
              <div className="min-w-0">
                <span className="text-gray-400 font-medium mr-2">電子郵件：</span>
                <span className="font-bold text-gray-800 break-all">{order.email}</span>
              </div>
              <div>
                <span className="text-gray-400 font-medium mr-2">付款方式：</span>
                <span className="font-bold text-gray-800">{order.paymentMethod === 'credit-card' ? '信用卡' : 'Line Pay'}</span>
              </div>
              <div className="sm:col-span-2 min-w-0">
                <span className="text-gray-400 font-medium mr-2">寄送地址：</span>
                <span className="font-bold text-gray-800 break-words">{order.address}</span>
              </div>
            </div>
          </div>

          {/* Product Items Table */}
          <div className="border border-gray-200 rounded-sm overflow-x-auto mb-6 text-xs sm:text-sm">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[10px] sm:text-xs text-gray-400 font-bold uppercase">
                  <th className="px-4 py-3">商品項目 Item</th>
                  <th className="px-4 py-3 text-center">單價 Unit Price</th>
                  <th className="px-4 py-3 text-center">數量 Qty</th>
                  <th className="px-4 py-3 text-right">小計 Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800">
                {order.items.map((item) => (
                  <tr key={item.product.id}>
                    <td className="px-4 py-3.5">
                      <div className="font-bold">{item.product.name}</div>
                      <div className="text-[10px] text-gray-400 font-sans mt-0.5">{item.product.englishName}</div>
                    </td>
                    <td className="px-4 py-3.5 text-center font-display font-medium">NT$ {item.product.price.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-center font-display font-medium">{item.quantity}</td>
                    <td className="px-4 py-3.5 text-right font-display font-bold">NT$ {(item.product.price * item.quantity).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total Calculation */}
          <div className="flex flex-col items-stretch sm:items-end gap-2 text-xs sm:text-sm mb-8 sm:pr-4">
            <div className="flex justify-between w-full sm:w-48 text-gray-500">
              <span>小計：</span>
              <span className="font-display font-medium">NT$ {order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between w-full sm:w-48 text-gray-500">
              <span>運費：</span>
              <span className="font-display font-medium">
                {order.shippingFee === 0 ? '免運費' : `NT$ ${order.shippingFee}`}
              </span>
            </div>
            <div className="flex justify-between w-full sm:w-48 font-bold text-brand-red border-t border-gray-200 pt-2 text-base">
              <span>實付總額：</span>
              <span className="font-display font-black">NT$ {order.total.toLocaleString()}</span>
            </div>
          </div>

          {/* Footer & Stamp */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mt-8 pt-6 border-t border-gray-200 relative">
            <div className="text-[10px] sm:text-xs text-gray-500 leading-relaxed max-w-sm font-sans z-10 w-full sm:w-auto text-left">
              <p className="font-bold text-gray-700 mb-1 tracking-widest">注意事項：</p>
              <ol className="list-decimal pl-4 space-y-1">
                <li>本收據為電子購物明細及交易憑證，出貨商品均已完成付款。</li>
                <li>如需退換貨，請於收到商品 7 日鑑賞期內保持商品完整並聯絡客服。</li>
              </ol>
            </div>
            <div className="self-end pointer-events-none z-0">
              <div className="w-24 h-24 rounded-full border-4 border-red-600/30 flex items-center justify-center  rotate-12 bg-white">
                <div className="w-20 h-20 rounded-full border border-red-600/30 flex flex-col items-center justify-center text-red-600/50">
                  <span className="font-serif font-black tracking-widest text-xs">IMPACT</span>
                  <span className="text-[6px] font-bold tracking-widest leading-tight text-center scale-90">基督教論壇基金會</span>
                  <span className="text-[7px] font-sans mt-0.5">出貨專用章</span>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function MemberDashboard({ goToCategory }: MemberDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedOrderReceipt, setSelectedOrderReceipt] = useState<Order | null>(null);
  const [settingsMsg, setSettingsMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const settingsMsgTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsFormVersion, setSettingsFormVersion] = useState(0);

  const [removingSavedId, setRemovingSavedId] = useState<number | null>(null);
  const [savedSortDirection, setSavedSortDirection] = useState<'newest' | 'oldest'>('newest');

  useEffect(() => () => {
    if (settingsMsgTimer.current) clearTimeout(settingsMsgTimer.current);
  }, []);

  const { data: dashboard, error: dashboardError, isLoading: isDashboardLoading, reload: reloadDashboard } = useAsyncData(
    'member-dashboard',
    async (signal) => {
      const [member, stats] = await Promise.all([getMe({ signal }), getMemberStats({ signal })]);
      // 次要資料個別失敗不擋整頁，只是該分頁顯示空的
      const [donations, billing, orderResult, savedResult] = await Promise.allSettled([
        getDonations({ signal }),
        getBillingHistory({ signal }),
        getOrders({ signal }),
        getSavedArticles(true, { signal }),
      ]);
      return {
        member,
        stats,
        donationRecords: donations.status === 'fulfilled' ? donations.value : [],
        subscriptionRecords: billing.status === 'fulfilled' ? billing.value : [],
        orders: orderResult.status === 'fulfilled' ? orderResult.value : [],
        savedArticles: savedResult.status === 'fulfilled' ? savedResult.value : [],
        savedArticlesLoadError: savedResult.status === 'rejected'
          ? (savedResult.reason instanceof Error ? savedResult.reason.message : '收藏文章載入失敗')
          : '',
      };
    },
    null,
  );

  // 載入後使用者在這頁做的變更（改基本資料、取消收藏）疊在載入結果上
  const [updatedMember, setUpdatedMember] = useState<Member | null>(null);
  const [removedSavedIds, setRemovedSavedIds] = useState<number[]>([]);
  const [savedArticlesActionError, setSavedArticlesActionError] = useState<string | null>(null);
  const member = updatedMember ?? dashboard?.member ?? null;
  const savedArticles = (dashboard?.savedArticles ?? []).filter((article) => !removedSavedIds.includes(article.id));
  const savedArticlesError = savedArticlesActionError ?? dashboard?.savedArticlesLoadError ?? '';

  const handleRemoveSavedArticle = async (articleId: number) => {
    if (removingSavedId !== null) return;
    try {
      setSavedArticlesActionError('');
      setRemovingSavedId(articleId);
      await removeSavedArticle(articleId, true);
      setRemovedSavedIds((ids) => [...ids, articleId]);
    } catch (removeError) {
      setSavedArticlesActionError(removeError instanceof Error ? removeError.message : '取消收藏失敗，請稍後再試');
    } finally {
      setRemovingSavedId(null);
    }
  };

  const handleSettingsSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSavingSettings) return;
    const formData = new FormData(event.currentTarget);
    const updatedName = String(formData.get('name') ?? '').trim();
    const updatedAddress = String(formData.get('address') ?? '').trim();
    const currentPassword = String(formData.get('currentPassword') ?? '');
    const newPassword = String(formData.get('newPassword') ?? '');
    const confirmPassword = String(formData.get('confirmPassword') ?? '');
    const wantsPasswordChange = Boolean(currentPassword || newPassword || confirmPassword);
    const profileChanged = updatedName !== member?.name || updatedAddress !== member?.address;

    if (!updatedName || !updatedAddress) {
      setSettingsMsg({ type: 'error', text: '姓名與地址不可為空' });
      return;
    }
    if (wantsPasswordChange && (!currentPassword || !newPassword || !confirmPassword)) {
      setSettingsMsg({ type: 'error', text: '變更密碼時請完整填寫目前密碼與新密碼欄位' });
      return;
    }
    if (wantsPasswordChange && newPassword.length < 8) {
      setSettingsMsg({ type: 'error', text: '新密碼至少需要 8 個字元' });
      return;
    }
    if (wantsPasswordChange && newPassword !== confirmPassword) {
      setSettingsMsg({ type: 'error', text: '新密碼與確認密碼不一致' });
      return;
    }
    if (wantsPasswordChange && newPassword === currentPassword) {
      setSettingsMsg({ type: 'error', text: '新密碼不可與目前密碼相同' });
      return;
    }
    if (wantsPasswordChange && profileChanged) {
      setSettingsMsg({ type: 'error', text: '為避免部分更新，請分開儲存基本資料與密碼' });
      return;
    }
    if (!wantsPasswordChange && !profileChanged) {
      setSettingsMsg({ type: 'success', text: '目前沒有需要儲存的變更' });
      return;
    }

    try {
      setIsSavingSettings(true);
      if (wantsPasswordChange) {
        await changePassword({ currentPassword, newPassword });
      } else {
        const updatedMember = await updateMe({ name: updatedName, displayName: updatedName, address: updatedAddress });
        setUpdatedMember(updatedMember);
      }
      setSettingsFormVersion((version) => version + 1);
      setSettingsMsg({ type: 'success', text: wantsPasswordChange ? '帳號資料與密碼更新成功' : '帳號設定更新成功' });
    } catch (settingsError) {
      setSettingsMsg({ type: 'error', text: settingsError instanceof Error ? settingsError.message : '帳號設定更新失敗' });
    } finally {
      setIsSavingSettings(false);
      if (settingsMsgTimer.current) clearTimeout(settingsMsgTimer.current);
      settingsMsgTimer.current = setTimeout(() => setSettingsMsg(null), 3000);
    }
  };

  if (isDashboardLoading) return <AsyncPageState />;
  if (dashboardError || !dashboard || !member) {
    return <AsyncPageState error={dashboardError ?? new Error('會員資料不完整')} onRetry={reloadDashboard} />;
  }
  const { stats, donationRecords, subscriptionRecords, orders } = dashboard;
  const { subscription } = member;
  const dashboardStats: DashboardStat[] = [
    { value: savedArticles.length, label: '收藏文章', tab: 'saved' },
    { value: stats.donationCount, label: '奉獻紀錄', tab: 'donations' },
    ...(ENABLE_SHOP
      ? [{ value: orders.reduce((acc, o) => acc + o.items.reduce((sum, item) => sum + item.quantity, 0), 0), label: '已購商品', tab: 'orders' as const }]
      : []),
  ];
  const displayedSavedArticles = savedSortDirection === 'newest' ? savedArticles : [...savedArticles].reverse();

  return (
    <div className="pt-[150px] md:pt-40 pb-24 px-5 md:px-12 lg:px-20 min-h-[100dvh] bg-theme-bg text-theme-text">
      <div className="max-w-[1200px] mx-auto animate-fade-in-up">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12 border-b border-theme-text/10 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">Member Dashboard</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-black tracking-tight text-theme-text">會員專區</h1>
          </div>
          <div className="flex items-center gap-4 bg-[#F4F0EA] p-4 rounded-2xl border border-theme-text/[0.06] min-w-0">
            <div className="w-12 h-12 shrink-0 bg-[#181715] rounded-full flex items-center justify-center text-brand-gold text-lg font-bold">
              <i className="far fa-user" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm truncate">{member.name} ({member.displayName})</p>
              <p className="text-xs text-theme-text/60 break-all">{member.email}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8 lg:gap-10">

          {/* Sidebar */}
          <div className="w-full md:w-64 flex-shrink-0 grid grid-cols-2 md:flex md:flex-col gap-2 pb-2 md:pb-0">
            {TABS.map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col md:flex-row items-center justify-center md:justify-start gap-1.5 md:gap-3 px-3 py-3 md:px-5 md:py-3.5 rounded-2xl md:rounded-full font-bold tracking-wider text-[11px] md:text-sm transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#181715] text-white'
                    : 'text-theme-text/75 bg-[#F4F0EA] md:bg-transparent hover:bg-[#ECE6DC] hover:text-theme-text'
                }`}
              >
                <i className={`${tab.icon} text-sm md:text-base w-5 text-center mb-0.5 md:mb-0 ${activeTab === tab.id ? 'text-brand-gold' : 'text-theme-text/45'}`} />
                <span className="text-center md:text-left">{tab.name}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                logout();
                goToCategory('首頁');
              }}
              className="md:mt-6 flex flex-col md:flex-row items-center justify-center md:justify-start gap-1.5 md:gap-3 px-3 py-3 md:px-5 md:py-3.5 rounded-2xl md:rounded-full font-bold tracking-wider text-[11px] md:text-sm text-brand-red bg-brand-red/[0.06] md:bg-transparent hover:bg-brand-red/10 transition-colors cursor-pointer"
            >
              <i className="fas fa-sign-out-alt text-sm md:text-base w-5 text-center mb-0.5 md:mb-0" />
              <span className="text-center md:text-left">登出 Logout</span>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 w-full min-h-[500px]">

            {/* ── Overview ── */}
            {activeTab === 'overview' && (
              <div className="flex flex-col gap-8 animate-fade-in-up">
                {/* Subscription card */}
                <div className="bg-[#181715] text-white rounded-3xl p-7 md:p-9 relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold/20 text-brand-gold text-[11px] font-bold uppercase tracking-[0.2em] mb-3">
                        <i className="fas fa-crown text-[9px]" /> 目前方案
                      </span>
                      <h3 className="text-sm text-white/55 font-sans mb-1">目前訂閱方案</h3>
                      <h4 className="text-2xl md:text-3xl font-serif font-black text-white">{subscription.plan}</h4>
                      <p className="text-sm text-white/65 mt-2">下一次扣款日：{subscription.nextBillingDate} (NT$ {subscription.price})</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToCategory('會員招募')}
                      className="rounded-full bg-brand-gold text-[#181715] hover:bg-white px-6 py-3 font-bold text-sm tracking-widest transition-colors cursor-pointer shrink-0"
                    >
                      管理訂閱
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {dashboardStats.map(({ value, label, tab }) => (
                    <button
                      type="button"
                      key={label}
                      disabled={tab === 'overview'}
                      onClick={() => {
                        if (tab !== 'overview') setActiveTab(tab);
                      }}
                      className={`bg-[#F4F0EA] border border-theme-text/[0.06] rounded-2xl p-6 flex flex-col justify-center items-center text-center transition-colors ${
                        tab === 'overview' ? 'cursor-default' : 'hover:bg-[#ECE6DC] cursor-pointer'
                      }`}
                    >
                      <span className="text-3xl md:text-4xl font-display font-black text-brand-red mb-1.5 tabular-nums">{value}</span>
                      <span className="text-xs md:text-sm font-bold text-theme-text/70 tracking-wider">{label}</span>
                    </button>
                  ))}
                </div>

                {/* Recent saved */}
                <div>
                  <div className="flex justify-between items-center mb-5 mt-2">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-red" />
                      <h3 className="text-xl font-serif font-bold">最近收藏</h3>
                    </div>
                    <button
                      type="button"
                      className="rounded-full bg-[#F4F0EA] hover:bg-[#181715] hover:text-white px-4 py-1.5 text-xs font-bold text-theme-text/80 tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                      onClick={() => setActiveTab('saved')}
                    >
                      查看全部 <i className="fas fa-arrow-right text-[10px]" />
                    </button>
                  </div>
                  <div className="flex flex-col gap-3.5">
                    {savedArticles.slice(0, 3).map((article) => (
                      <div key={article.id} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-[#F4F0EA] hover:bg-[#ECE6DC] border border-theme-text/[0.06] transition-colors cursor-pointer group">
                        <div className="w-full sm:w-44 md:w-52 aspect-[832/470] flex-shrink-0 overflow-hidden rounded-xl bg-theme-text/10">
                          <img src={article.imageUrl} alt={article.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col justify-center min-w-0">
                          <span className="text-[10px] font-bold text-brand-red tracking-widest uppercase mb-1">{article.category}</span>
                          <h4 className="font-serif font-bold text-sm sm:text-base line-clamp-2 md:line-clamp-1 group-hover:text-brand-red transition-colors">{article.title}</h4>
                          <span className="text-xs text-theme-text/50 mt-2 block">{article.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Subscription ── */}
            {activeTab === 'subscription' && (
              <div className="flex flex-col gap-8 animate-fade-in-up">
                <div className="bg-[#F4F0EA] border border-theme-text/[0.06] rounded-3xl p-6 md:p-8">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                    <div>
                      <h3 className="text-xl font-serif font-bold mb-1">我的訂閱方案</h3>
                      <p className="text-sm text-theme-text/60">管理您的 IMPACT 會員資格與付款方式</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToCategory('會員招募')}
                      className="rounded-full bg-brand-red text-white px-6 py-2.5 font-bold text-sm tracking-widest hover:bg-[#7d151c] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      升級方案
                    </button>
                  </div>

                  <div className="bg-[#181715] text-white rounded-2xl p-6 md:p-7 mb-8">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-4">
                      <div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold/20 text-brand-gold text-[11px] font-bold uppercase tracking-widest mb-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-gold" /> 使用中
                        </span>
                        <h4 className="text-2xl font-serif font-black text-white">{subscription.plan}</h4>
                      </div>
                      <span className="text-2xl font-display font-black text-brand-gold">
                        NT$ {subscription.price} <span className="text-sm text-white/60 font-sans">/ 月</span>
                      </span>
                    </div>
                    <div className="h-px bg-white/10 w-full my-5" />
                    <p className="text-sm text-white/85 mb-3 font-bold">方案權益包含：</p>
                    <ul className="text-sm text-white/70 flex flex-col gap-2 mb-6">
                      {['數位內容免費閱讀', '每週電子報寄送', '60年資料庫查詢'].map((benefit) => (
                        <li key={benefit}><i className="fas fa-check text-brand-gold mr-2.5" />{benefit}</li>
                      ))}
                    </ul>
                    <div className="bg-white/[0.07] p-4 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center text-sm gap-2">
                      <span className="text-white/70">下次扣款日期：<span className="font-bold text-white">{subscription.nextBillingDate}</span></span>
                      <button
                        type="button"
                        onClick={() => setIsPaymentModalOpen(true)}
                        className="font-bold text-brand-gold hover:text-white transition-colors underline underline-offset-4 self-start sm:self-auto cursor-pointer"
                      >
                        更新付款資訊
                      </button>
                    </div>
                  </div>

                  <h4 className="text-lg font-bold mb-4 font-serif">扣款紀錄</h4>
                  <div className="overflow-x-auto rounded-2xl bg-theme-bg border border-theme-text/[0.06]">
                    <table className="w-full text-sm text-left whitespace-nowrap">
                      <thead className="text-xs text-theme-text/55 uppercase border-b border-theme-text/10">
                        <tr>
                          {['日期', '項目', '金額', '狀態'].map((h) => <th key={h} className="px-5 py-3.5 font-bold">{h}</th>)}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-theme-text/[0.06]">
                        {subscriptionRecords.map((rec) => (
                          <tr key={rec.date}>
                            <td className="px-5 py-3.5">{rec.date}</td>
                            <td className="px-5 py-3.5">{rec.item}</td>
                            <td className="px-5 py-3.5 font-bold">{rec.amount}</td>
                            <td className="px-5 py-3.5">
                              <span className="inline-block rounded-full bg-brand-teal/15 text-brand-teal px-2.5 py-0.5 text-xs font-bold">{rec.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ── Saved Articles ── */}
            {activeTab === 'saved' && (
              <div className="flex flex-col gap-6 animate-fade-in-up">
                <div className="flex justify-between items-center border-b border-theme-text/10 pb-4 mb-2">
                  <h3 className="text-xl font-serif font-bold">收藏文章 ({savedArticles.length})</h3>
                  <button
                    type="button"
                    onClick={() => setSavedSortDirection((direction) => direction === 'newest' ? 'oldest' : 'newest')}
                    className="rounded-full bg-[#F4F0EA] hover:bg-[#ECE6DC] px-4 py-2 font-bold text-theme-text/80 hover:text-brand-red transition-colors flex items-center gap-1.5 text-xs cursor-pointer"
                  >
                    {savedSortDirection === 'newest' ? '最新加入' : '最早加入'} <i className="fas fa-chevron-down text-[10px]" />
                  </button>
                </div>
                {savedArticlesError && <p role="alert" className="text-sm font-bold text-brand-red">{savedArticlesError}</p>}
                {savedArticles.length === 0 && !savedArticlesError && (
                  <div className="min-h-64 rounded-3xl border border-theme-text/[0.06] bg-[#F4F0EA] flex items-center justify-center text-sm text-theme-text/55">
                    尚無收藏文章
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                  {displayedSavedArticles.map((article) => (
                    <div key={article.id} className="bg-[#F4F0EA] hover:bg-[#ECE6DC] border border-theme-text/[0.06] rounded-2xl overflow-hidden group flex flex-col h-full cursor-pointer transition-colors">
                      <div className="aspect-[832/470] overflow-hidden relative">
                        <img src={article.imageUrl} alt={article.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          aria-label="取消收藏"
                          disabled={removingSavedId !== null}
                          className="absolute top-3 right-3 w-9 h-9 bg-theme-bg/95 rounded-full flex items-center justify-center text-brand-red hover:bg-brand-red hover:text-white transition-colors z-10 cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                          onClick={(event) => { event.stopPropagation(); void handleRemoveSavedArticle(article.id); }}
                        >
                          <i className="fas fa-bookmark text-sm" />
                        </button>
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <span className="text-[10px] font-bold tracking-widest text-brand-red uppercase mb-1">{article.category}</span>
                        <h4 className="font-serif font-bold text-sm sm:text-base leading-snug mb-3 line-clamp-2 md:line-clamp-3 group-hover:text-brand-red transition-colors">{article.title}</h4>
                        <div className="mt-auto flex justify-between items-end text-xs text-theme-text/50 pt-3 border-t border-theme-text/[0.08]">
                          <span>{article.date}</span>
                          <span className="font-bold text-brand-red">閱讀 <i className="fas fa-arrow-right text-[10px] ml-1" /></span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Donations ── */}
            {activeTab === 'donations' && (
              <div className="flex flex-col gap-6 animate-fade-in-up">
                <div className="bg-[#F4F0EA] border border-theme-text/[0.06] rounded-3xl p-6 md:p-8">
                  <div className="flex flex-col md:flex-row justify-between mb-8 gap-6 md:gap-4">
                    <div>
                      <h3 className="text-xl font-serif font-bold mb-1">我的奉獻紀錄</h3>
                      <p className="text-sm text-theme-text/60">感謝您用行動支持我們的看見與影響力。</p>
                    </div>
                    <div className="bg-[#181715] text-white p-5 rounded-2xl flex flex-col items-start md:items-end justify-center min-w-[210px]">
                      <span className="text-[11px] text-brand-gold font-display font-bold tracking-[0.2em] uppercase mb-1">2026 年度累積奉獻</span>
                      <span className="text-3xl font-display font-black text-white">NT$ {stats.totalDonated.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl bg-theme-bg border border-theme-text/[0.06]">
                    <table className="w-full text-sm text-left whitespace-nowrap font-sans">
                      <thead className="text-xs text-theme-text/55 uppercase border-b border-theme-text/10">
                        <tr>
                          {['奉獻日期', '奉獻專案', '奉獻方式', '金額'].map((h) => (
                            <th key={h} className="px-5 py-3.5 font-bold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-theme-text/[0.06]">
                        {donationRecords.map((rec) => (
                          <tr key={rec.id} className="hover:bg-[#F4F0EA]/60 transition-colors">
                            <td className="px-5 py-4">{rec.date}</td>
                            <td className="px-5 py-4 font-bold text-brand-red">
                              <a href={getSafeExternalUrl(rec.projectUrl)} className="hover:underline underline-offset-4">{rec.project}</a>
                            </td>
                            <td className="px-5 py-4 text-theme-text/60">{rec.method}</td>
                            <td className="px-5 py-4 font-bold">{rec.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-8 pt-6 border-t border-theme-text/10 flex justify-center">
                    <button
                      type="button"
                      onClick={() => goToCategory('奉獻')}
                      className="rounded-full bg-brand-red text-white px-8 py-3.5 font-bold tracking-widest text-sm hover:bg-[#7d151c] transition-colors cursor-pointer"
                    >
                      探索更多奉獻專案 <i className="fas fa-heart ml-2" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── Settings ── */}
            {activeTab === 'settings' && (
              <div className="flex flex-col gap-6 animate-fade-in-up">
                <div className="bg-[#F4F0EA] border border-theme-text/[0.06] rounded-3xl p-6 md:p-8">
                  <h3 className="text-xl font-serif font-bold mb-6">帳號設定</h3>
                  <form
                    key={settingsFormVersion}
                    className="flex flex-col gap-5 max-w-lg"
                    onSubmit={handleSettingsSubmit}
                  >
                    {[
                      { nameAttr: 'name', label: '姓名 Name', type: 'text', defaultValue: member.name, readOnly: false },
                      { nameAttr: 'email', label: '電子信箱 Email Address', type: 'email', defaultValue: member.email, readOnly: true },
                      { nameAttr: 'address', label: '聯絡地址 Address', type: 'text', defaultValue: member.address, readOnly: false },
                    ].map(({ nameAttr, label, type, defaultValue, readOnly }) => (
                      <div key={label} className="flex flex-col gap-2">
                        <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1">{label}</label>
                        <input
                          name={nameAttr}
                          type={type}
                          defaultValue={defaultValue}
                          readOnly={readOnly}
                          required={!readOnly}
                          maxLength={nameAttr === 'address' ? 300 : nameAttr === 'email' ? 254 : 100}
                          autoComplete={nameAttr === 'address' ? 'street-address' : nameAttr === 'email' ? 'email' : 'name'}
                          className={`bg-theme-bg border rounded-xl px-4 py-3.5 text-base focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors font-sans text-theme-text ${readOnly ? 'border-theme-text/10 opacity-60 cursor-not-allowed' : 'border-theme-text/15'}`}
                        />
                        {readOnly && <span className="text-[11px] text-theme-text/45 ml-1"><i className="fas fa-info-circle mr-1" />信箱作為登入帳號，如需修改請聯繫客服。</span>}
                      </div>
                    ))}

                    <div className="h-px w-full bg-theme-text/10 my-3" />

                    <div className="flex flex-col gap-3">
                      <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1">變更密碼 Change Password</label>
                      <input name="currentPassword" type="password" maxLength={128} autoComplete="current-password" placeholder="目前密碼" className="bg-theme-bg border border-theme-text/15 rounded-xl px-4 py-3.5 text-base focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors font-sans text-theme-text" />
                      <input name="newPassword" type="password" minLength={8} maxLength={128} autoComplete="new-password" placeholder="設定新密碼（至少 8 個字元）" className="bg-theme-bg border border-theme-text/15 rounded-xl px-4 py-3.5 text-base focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors font-sans text-theme-text" />
                      <input name="confirmPassword" type="password" minLength={8} maxLength={128} autoComplete="new-password" placeholder="再次輸入新密碼" className="bg-theme-bg border border-theme-text/15 rounded-xl px-4 py-3.5 text-base focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors font-sans text-theme-text" />
                    </div>

                    {settingsMsg && (
                      <div className={`flex items-center gap-2.5 text-xs font-bold tracking-wide px-4 py-3 rounded-2xl ${settingsMsg.type === 'success' ? 'bg-brand-teal/10 border border-brand-teal/20 text-brand-teal' : 'bg-brand-red/10 border border-brand-red/20 text-brand-red'}`}>
                        <i className={`fas ${settingsMsg.type === 'success' ? 'fa-circle-check' : 'fa-exclamation-circle'} shrink-0`} />
                        {settingsMsg.text}
                      </div>
                    )}

                    <div className="mt-4 flex flex-col sm:flex-row gap-3">
                      <button type="submit" disabled={isSavingSettings} className="rounded-full bg-brand-red text-white font-bold py-3.5 px-8 tracking-widest text-sm hover:bg-[#7d151c] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-wait">{isSavingSettings ? '儲存中…' : '儲存變更 Save'}</button>
                      <button type="button" disabled={isSavingSettings} onClick={() => { setSettingsFormVersion((version) => version + 1); setSettingsMsg(null); }} className="rounded-full bg-theme-bg border border-theme-text/15 text-theme-text/75 font-bold py-3.5 px-8 tracking-widest text-sm hover:bg-[#ECE6DC] transition-colors cursor-pointer">取消 Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ── Purchased Orders ── */}
            {activeTab === 'orders' && (
              <div className="flex flex-col gap-6 animate-fade-in-up">
                <div className="flex justify-between items-end border-b border-theme-text/10 pb-4 mb-2">
                  <h3 className="text-xl font-serif font-bold">購買商品 ({orders.reduce((acc, o) => acc + o.items.reduce((sum, item) => sum + item.quantity, 0), 0)})</h3>
                  <div className="text-xs text-theme-text/55 font-sans">
                    共 {orders.length} 筆訂單
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="bg-[#F4F0EA] border border-theme-text/[0.06] rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                    <div className="w-16 h-16 rounded-full bg-[#181715] text-brand-gold flex items-center justify-center mb-6">
                      <i className="fas fa-shopping-bag text-2xl" />
                    </div>
                    <h4 className="text-lg font-serif font-bold mb-2">尚無購買紀錄</h4>
                    <p className="text-sm text-theme-text/55 max-w-sm mb-8 leading-relaxed">
                      您目前在 IMPACT 信仰好物中還沒有任何購買紀錄。快去選購精美的信仰生活好物吧！
                    </p>
                    <button
                      type="button"
                      onClick={() => goToCategory('信仰好物')}
                      className="rounded-full bg-brand-red text-white px-8 py-3.5 font-bold tracking-widest text-sm hover:bg-[#7d151c] transition-colors cursor-pointer"
                    >
                      前往信仰好物選購
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-6">
                    {orders.map((order) => (
                      <div key={order.orderNumber} className="bg-[#F4F0EA] border border-theme-text/[0.06] rounded-3xl overflow-hidden">
                        {/* Order Header */}
                        <div className="bg-[#ECE6DC]/60 px-6 py-4 border-b border-theme-text/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm font-sans">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="font-bold text-theme-text/50 uppercase">訂單編號</span>
                            <span className="font-display font-black text-theme-text text-sm sm:text-base">{order.orderNumber}</span>
                            <span className="px-2.5 py-0.5 rounded-full bg-brand-teal/15 text-brand-teal text-[11px] font-bold">
                              {ORDER_STATUS_LABEL[order.status] ?? order.status}
                            </span>
                          </div>
                          <div className="text-theme-text/60">
                            交易時間：{order.date}
                          </div>
                        </div>

                        {/* Order Body - Items */}
                        <div className="p-6 divide-y divide-theme-text/[0.08] text-left">
                          {order.items.map((item) => (
                            <div key={item.product.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                              <div className="w-16 h-20 sm:w-20 sm:h-24 bg-theme-bg border border-theme-text/[0.08] rounded-xl overflow-hidden flex-shrink-0">
                                <img src={item.product.imageUrl} alt={item.product.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="text-left min-w-0">
                                  <h5 className="font-serif font-bold text-sm sm:text-base line-clamp-2 leading-snug">{item.product.name}</h5>
                                  {item.product.specs && item.product.specs.length > 0 && (
                                    <div className="text-[11px] sm:text-xs text-theme-text/55 mt-1">
                                      規格：{item.product.specs.join(' / ')}
                                    </div>
                                  )}
                                  <span className="text-[11px] sm:text-xs text-theme-text/45 font-display block mt-1 text-left">
                                    NT$ {item.product.price.toLocaleString()} x {item.quantity}
                                  </span>
                                </div>
                                <div className="text-right flex-shrink-0 self-end sm:self-auto">
                                  <span className="font-display font-black text-sm sm:text-base text-theme-text">
                                    NT$ {(item.product.price * item.quantity).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Order Footer */}
                        <div className="bg-theme-bg/60 px-6 py-5 border-t border-theme-text/[0.08] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs sm:text-sm text-left">
                          <div className="space-y-1 text-theme-text/65 max-w-md min-w-0 text-left">
                            <div><span className="font-bold text-theme-text/45 mr-2">收件人</span> {order.name} ({order.phone})</div>
                            <div className="break-words"><span className="font-bold text-theme-text/45 mr-2">收件地址</span> {order.address}</div>
                            <div><span className="font-bold text-theme-text/45 mr-2">付款方式</span> {order.paymentMethod === 'credit-card' ? '信用卡' : 'Line Pay'}</div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4 self-stretch md:self-auto justify-between md:justify-end">
                            <div className="text-right">
                              <div className="text-[10px] text-theme-text/50 uppercase tracking-widest">實付總金額 Total</div>
                              <div className="font-display font-black text-xl text-brand-red mt-0.5">
                                NT$ {order.total.toLocaleString()}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedOrderReceipt(order)}
                              className="rounded-full bg-[#181715] text-white hover:bg-brand-red px-5 py-2.5 text-xs font-bold tracking-widest transition-colors cursor-pointer w-full sm:w-auto"
                            >
                              {order.status === 'paid' ? '下載收據 / 出貨單' : '查看訂單'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      {isPaymentModalOpen && <PaymentModal onClose={() => setIsPaymentModalOpen(false)} />}

      {selectedOrderReceipt && (
        <OrderReceiptModal order={selectedOrderReceipt} onClose={() => setSelectedOrderReceipt(null)} />
      )}
    </div>
  );
}
