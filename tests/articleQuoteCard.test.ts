import test from 'node:test';
import assert from 'node:assert/strict';
import type { NewsItem } from '../src/types';
import { estimateReadingTime, extractArticleQuotes } from '../src/utils/articleQuoteCard.ts';

const SAMPLE_ARTICLE: NewsItem = {
  id: 999,
  title: 'AI 時代的牧養與信仰實踐',
  excerpt: '在快速變動的科技浪潮中，信仰提醒我們重新回到人與人之間真實的連結與守望。',
  category: '基督教論壇報',
  subCategory: '專題報導',
  author: '論壇報主筆',
  date: '2026-04-16',
  imageUrl: 'https://example.com/cover.jpg',
};

test('estimateReadingTime counts Chinese characters and bounds minimum to 1 minute', () => {
  const shortStats = estimateReadingTime(SAMPLE_ARTICLE, '<p>簡短導讀。</p>');
  assert.equal(shortStats.minutes, 1);

  const longParagraph = '<p>' + '信仰與生活息息相關，每一天都需要安靜與省察。'.repeat(50) + '</p>';
  const longStats = estimateReadingTime(SAMPLE_ARTICLE, longParagraph);
  assert.ok(longStats.minutes >= 2);
  assert.ok(longStats.charCount >= 800);
});

test('extractArticleQuotes extracts up to 3 distinct readable quotes with fallback', () => {
  const html = `
    <h2>面向未來的挑戰</h2>
    <p>科技帶來了前所未有的效率，卻也讓人心更容易感到焦慮與疏離。真正的更新始於願意停下腳步聆聽。</p>
    <p>當教會走進社區、看見鄰舍真實的需要，福音就不再只是口號，而是能被觸摸的盼望。</p>
  `;
  const quotes = extractArticleQuotes(SAMPLE_ARTICLE, html);
  assert.ok(quotes.length >= 2 && quotes.length <= 3);
  assert.equal(quotes[0], SAMPLE_ARTICLE.excerpt);

  const emptyArticle: NewsItem = { ...SAMPLE_ARTICLE, excerpt: '' };
  const fallback = extractArticleQuotes(emptyArticle, '<p>短。</p>');
  assert.deepEqual(fallback, [SAMPLE_ARTICLE.title]);
});
