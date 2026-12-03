import type { PaymentResourceType } from '../types/payment';

export interface SafeUrlOptions {
  /** 正式環境的金流 / OAuth 跳轉強制要求 HTTPS，防止降級到明文 HTTP */
  requireHttps?: boolean;
}

export function toSafeExternalUrl(value: string, baseUrl: string, options: SafeUrlOptions = {}): string {
  const url = new URL(value, baseUrl);
  const allowed = options.requireHttps
    ? url.protocol === 'https:'
    : url.protocol === 'https:' || url.protocol === 'http:';
  if (!allowed) {
    throw new Error('後端回傳了不安全的導向網址');
  }
  return url.toString();
}

export function getSafeExternalUrl(value: string | undefined, baseUrl = window.location.origin): string | undefined {
  if (!value) return undefined;
  try {
    return toSafeExternalUrl(value, baseUrl);
  } catch {
    return undefined;
  }
}

export function redirectToExternalUrl(value: string): void {
  const isProd = Boolean(import.meta.env?.PROD);
  window.location.assign(toSafeExternalUrl(value, window.location.origin, { requireHttps: isProd }));
}

export function buildPaymentReturnUrl(type: PaymentResourceType): string {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set('payment', type);
  return url.toString();
}
