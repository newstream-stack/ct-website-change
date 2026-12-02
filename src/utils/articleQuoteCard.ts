import type { NewsItem } from '../types';
import { formatArticleDate } from './date';

export type QuoteCardPalette = 'red' | 'sand' | 'ink';

export interface ArticleReadingStats {
  charCount: number;
  minutes: number;
}

/** 去除 HTML 標籤並計算中文文章的預估閱讀時間（約 400 字/分，至少 1 分鐘） */
export function estimateReadingTime(article: NewsItem, html: string): ArticleReadingStats {
  const plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, '');
  const titleAndExcerpt = `${article.title}${article.excerpt}`.replace(/\s+/g, '');
  const charCount = Math.max(plain.length, titleAndExcerpt.length);
  const minutes = Math.max(1, Math.round(charCount / 400));
  return { charCount, minutes };
}

/** 從文章導言與內文中提煉最多 3 句適合做成圖卡的金句 */
export function extractArticleQuotes(article: NewsItem, html: string): string[] {
  const candidates: string[] = [];
  const pushUnique = (text: string) => {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (cleaned.length < 14) return;
    const clipped = cleaned.length > 78 ? `${cleaned.slice(0, 76)}…` : cleaned;
    if (!candidates.some((item) => item.includes(clipped.slice(0, 12)) || clipped.includes(item.slice(0, 12)))) {
      candidates.push(clipped);
    }
  };

  if (article.excerpt) pushUnique(article.excerpt);

  const plainParagraphs = html
    .replace(/<h2[^>]*>[\s\S]*?<\/h2>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '「')
    .split(/\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length >= 20);

  for (const p of plainParagraphs) {
    if (candidates.length >= 3) break;
    const sentences = p
      .split(/(?<=[。！？])/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 18);
    for (const s of sentences) {
      if (candidates.length >= 3) break;
      pushUnique(s);
    }
  }

  if (candidates.length === 0) {
    candidates.push(article.title);
  }
  return candidates.slice(0, 3);
}

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const char of Array.from(text)) {
    const test = current + char;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = char;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

const QUOTE_PALETTES: Record<
  QuoteCardPalette,
  {
    bgTop: string;
    bgBottom: string;
    badgeBg: string;
    badgeText: string;
    accent: string;
    ink: string;
    muted: string;
    rule: string;
  }
> = {
  sand: {
    bgTop: '#FAF6EE',
    bgBottom: '#EFE7D8',
    badgeBg: '#9C1B23',
    badgeText: '#FFFFFF',
    accent: '#9C1B23',
    ink: '#181715',
    muted: 'rgba(24,23,21,0.62)',
    rule: 'rgba(24,23,21,0.14)',
  },
  red: {
    bgTop: '#9C1B23',
    bgBottom: '#5B0E13',
    badgeBg: '#FFFFFF',
    badgeText: '#9C1B23',
    accent: '#E8C99B',
    ink: '#FFFFFF',
    muted: 'rgba(255,255,255,0.78)',
    rule: 'rgba(255,255,255,0.22)',
  },
  ink: {
    bgTop: '#1D1C1A',
    bgBottom: '#0E0D0C',
    badgeBg: '#9C1B23',
    badgeText: '#FFFFFF',
    accent: '#C9A26B',
    ink: '#FBF9F5',
    muted: 'rgba(251,249,245,0.7)',
    rule: 'rgba(251,249,245,0.18)',
  },
};

export function renderArticleQuoteCardDataUrl(params: {
  article: NewsItem;
  quote: string;
  palette: QuoteCardPalette;
}): string {
  const { article, quote, palette: paletteKey } = params;
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const p = QUOTE_PALETTES[paletteKey];
  const padX = 104;

  // 背景漸層
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, p.bgTop);
  gradient.addColorStop(1, p.bgBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // 外框細線
  ctx.strokeStyle = p.rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, width - 104, height - 104);

  // 頂部分類膠囊 + 日期
  const badgeText = article.subCategory || article.category;
  ctx.font = '700 26px "Noto Sans TC", sans-serif';
  const badgeW = ctx.measureText(badgeText).width + 52;
  const badgeH = 50;
  ctx.fillStyle = p.badgeBg;
  ctx.beginPath();
  ctx.roundRect(padX, 112, badgeW, badgeH, 25);
  ctx.fill();
  ctx.fillStyle = p.badgeText;
  ctx.fillText(badgeText, padX + 26, 146);

  const dateText = formatArticleDate(article.date, { withYear: true });
  ctx.fillStyle = p.muted;
  ctx.font = '500 26px "Noto Sans TC", sans-serif';
  const dateW = ctx.measureText(dateText).width;
  ctx.fillText(dateText, width - padX - dateW, 146);

  // 裝飾大引號
  ctx.fillStyle = p.accent;
  ctx.font = '900 130px "Playfair Display", Georgia, serif';
  ctx.fillText('“', padX - 8, 340);

  // 金句主體
  ctx.fillStyle = p.ink;
  ctx.font = '700 50px "Noto Serif TC", serif';
  const quoteLines = wrapCanvasText(ctx, quote, width - padX * 2).slice(0, 7);
  let y = 415;
  for (const line of quoteLines) {
    ctx.fillText(line, padX, y);
    y += 82;
  }

  // 出處：文章標題與作者
  const metaTop = Math.max(y + 70, 930);
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(padX, metaTop);
  ctx.lineTo(padX + 64, metaTop);
  ctx.stroke();

  ctx.fillStyle = p.ink;
  ctx.font = '700 32px "Noto Serif TC", serif';
  const titleLines = wrapCanvasText(ctx, `《${article.title}》`, width - padX * 2).slice(0, 2);
  let ty = metaTop + 56;
  for (const line of titleLines) {
    ctx.fillText(line, padX, ty);
    ty += 46;
  }

  ctx.fillStyle = p.muted;
  ctx.font = '500 26px "Noto Sans TC", sans-serif';
  ctx.fillText(`文／${article.author}`, padX, ty + 16);

  // 底部品牌簽名
  ctx.strokeStyle = p.rule;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, height - 148);
  ctx.lineTo(width - padX, height - 148);
  ctx.stroke();

  ctx.fillStyle = p.ink;
  ctx.font = '900 30px "Noto Serif TC", serif';
  ctx.fillText('IMPACT 基督教論壇報', padX, height - 92);

  ctx.fillStyle = p.muted;
  ctx.font = '500 24px "Noto Sans TC", sans-serif';
  const tag = 'ARTICLE QUOTE · 精選摘錄';
  ctx.fillText(tag, width - padX - ctx.measureText(tag).width, height - 92);

  return canvas.toDataURL('image/png');
}
