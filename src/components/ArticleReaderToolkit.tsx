import { useEffect, useMemo, useRef, useState } from 'react';
import { NewsItem } from '../types';
import { formatArticleDate } from '../utils/date';
import {
  extractArticleQuotes,
  renderArticleQuoteCardDataUrl,
  type QuoteCardPalette,
} from '../utils/articleQuoteCard';

interface ArticleReaderToolkitProps {
  article: NewsItem;
  rawHtml: string;
}

type ToolkitTab = 'summary' | 'discussion' | 'prayer' | 'quote' | null;

const QUOTE_PALETTE_OPTIONS: Array<{
  key: QuoteCardPalette;
  label: string;
  swatch: string;
  wrapper: string;
  border: string;
  badge: string;
  accent: string;
  muted: string;
  divider: string;
}> = [
  {
    key: 'sand',
    label: '暖紙',
    swatch: 'bg-[#EFE7D8] border-[#181715]/20',
    wrapper: 'bg-gradient-to-b from-[#FAF6EE] to-[#EFE7D8] text-[#181715]',
    border: 'border-[#181715]/15',
    badge: 'bg-brand-red text-white',
    accent: 'text-brand-red',
    muted: 'text-[#181715]/65',
    divider: 'border-[#181715]/15',
  },
  {
    key: 'red',
    label: '論壇紅',
    swatch: 'bg-[#9C1B23] border-[#9C1B23]',
    wrapper: 'bg-gradient-to-b from-[#9C1B23] to-[#5B0E13] text-white',
    border: 'border-white/20',
    badge: 'bg-white text-brand-red',
    accent: 'text-[#E8C99B]',
    muted: 'text-white/80',
    divider: 'border-white/20',
  },
  {
    key: 'ink',
    label: '深夜墨',
    swatch: 'bg-[#1D1C1A] border-[#1D1C1A]',
    wrapper: 'bg-gradient-to-b from-[#1D1C1A] to-[#0E0D0C] text-[#FBF9F5]',
    border: 'border-[#FBF9F5]/20',
    badge: 'bg-brand-red text-white',
    accent: 'text-brand-gold',
    muted: 'text-[#FBF9F5]/70',
    divider: 'border-[#FBF9F5]/20',
  },
];

const SPEED_OPTIONS = [1, 1.25, 1.5] as const;

/** 將 HTML 轉成乾淨的純文字段落與小標 */
function parseArticleText(article: NewsItem, rawHtml: string) {
  const headings = Array.from(rawHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi))
    .map((m) => m[1].replace(/<[^>]+>/g, '').trim())
    .filter(Boolean);

  const paragraphs = rawHtml
    .replace(/<h2[^>]*>[\s\S]*?<\/h2>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '「')
    .split(/\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length >= 16);

  const speechText = [article.title, article.excerpt, ...paragraphs].filter(Boolean).join('。');
  return { headings, paragraphs, speechText };
}

/** 產出 3 條 30 秒重點（無後端 AI 欄位時自動由摘要與文章結構提煉） */
function buildSummaryPoints(article: NewsItem, headings: string[], paragraphs: string[]): string[] {
  const points: string[] = [];
  if (article.excerpt) points.push(article.excerpt.trim());

  for (const h of headings) {
    if (points.length >= 3) break;
    if (!points.some((p) => p.includes(h))) {
      points.push(`核心焦點：${h}`);
    }
  }

  for (const p of paragraphs) {
    if (points.length >= 3) break;
    const firstSentence = p.split(/[。！？]/)[0]?.trim();
    if (firstSentence && firstSentence.length >= 16 && !points.some((pt) => pt.includes(firstSentence.slice(0, 12)))) {
      const clipped = firstSentence.length > 62 ? `${firstSentence.slice(0, 60)}…` : `${firstSentence}。`;
      points.push(clipped);
    }
  }

  if (points.length === 0) points.push(article.title);
  return points.slice(0, 3);
}

/** 依文章分類與標題產出 3 題適合教會小組／職場團契帶討論的問題 */
function buildDiscussionQuestions(article: NewsItem): string[] {
  const shortTitle = article.title.length > 26 ? `${article.title.slice(0, 26)}…` : article.title;
  const cat = article.category;

  if (cat === '人物見證') {
    return [
      `讀完「${shortTitle}」這段生命見證，哪一個轉折或決定最觸動你？為什麼？`,
      '在面臨低谷或人生抉擇時，我們通常最容易卡在哪些恐懼或考量裡？',
      '這週你可以採取一個什麼具體的小行動，回應這篇見證帶給你的提醒？',
    ];
  }
  if (cat === '專欄') {
    return [
      `針對作者在「${shortTitle}」提出的觀點，你最認同哪一點？有沒有讓你重新思考的地方？`,
      '這個議題在你的教會、家庭或職場環境中，目前真實呈現的樣貌是什麼？',
      '如果把這篇專欄的提醒落實到日常生活，這週我們可以一起操練什麼？',
    ];
  }
  return [
    `看見「${shortTitle}」這則報導，你第一個浮現的感受或關注是什麼？`,
    '從信仰的眼光來看，我們可以如何在這個議題上成為帶來盼望與修復的力量？',
    '針對報導中提到的需要，小組或教會接下來可以如何實際關心與代禱？',
  ];
}

/** 產出回應禱告詞 */
function buildPrayerText(article: NewsItem): string {
  const topic = article.subCategory || article.category;
  return `親愛的主，謝謝祢透過今天「${article.title}」的分享向我們說話。求祢賜給我們敏銳的心與屬天的智慧，在「${topic}」與日常生活的每一個處境裡，看見祢的心意與作為；也求祢記念這篇報導中所提到的人事物，賜下平安、力量與盼望，使我們成為周圍人的祝福。奉主耶穌的名禱告，阿們。`;
}

export default function ArticleReaderToolkit({ article, rawHtml }: ArticleReaderToolkitProps) {
  const [activeTab, setActiveTab] = useState<ToolkitTab>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quotePalette, setQuotePalette] = useState<QuoteCardPalette>('sand');
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const { headings, paragraphs, speechText } = useMemo(
    () => parseArticleText(article, rawHtml),
    [article, rawHtml],
  );
  const summaryPoints = useMemo(
    () => buildSummaryPoints(article, headings, paragraphs),
    [article, headings, paragraphs],
  );
  const discussionQuestions = useMemo(() => buildDiscussionQuestions(article), [article]);
  const prayerText = useMemo(() => buildPrayerText(article), [article]);
  const quoteCandidates = useMemo(() => extractArticleQuotes(article, rawHtml), [article, rawHtml]);
  const activeQuote = quoteCandidates[quoteIdx % quoteCandidates.length] ?? article.title;
  const activePaletteStyle =
    QUOTE_PALETTE_OPTIONS.find((item) => item.key === quotePalette) ?? QUOTE_PALETTE_OPTIONS[0];

  // 離開文章或切換文章時立刻停止語音，避免背景繼續唸
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [article.id]);

  const startSpeaking = (rate: number) => {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = 'zh-TW';
    utterance.rate = rate;

    const voices = synth.getVoices();
    const twVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('zh-tw')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (twVoice) utterance.voice = twVoice;

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    synth.speak(utterance);
    setIsSpeaking(true);
    setIsPaused(false);
  };

  const handleToggleSpeech = () => {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    if (!isSpeaking) {
      startSpeaking(speed);
      return;
    }
    if (isPaused) {
      synth.resume();
      setIsPaused(false);
    } else {
      synth.pause();
      setIsPaused(true);
    }
  };

  const handleStopSpeech = () => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  const handleCycleSpeed = () => {
    const nextIdx = (SPEED_OPTIONS.indexOf(speed) + 1) % SPEED_OPTIONS.length;
    const nextSpeed = SPEED_OPTIONS[nextIdx];
    setSpeed(nextSpeed);
    if (isSpeaking) startSpeaking(nextSpeed);
  };

  const handleCopy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(label);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedLabel(null), 2200);
    } catch {
      setCopiedLabel('複製失敗，請手動選取');
    }
  };

  const toggleTab = (tab: Exclude<ToolkitTab, null>) => {
    setActiveTab((prev) => (prev === tab ? null : tab));
  };

  const handleDownloadQuoteCard = () => {
    const dataUrl = renderArticleQuoteCardDataUrl({
      article,
      quote: activeQuote,
      palette: quotePalette,
    });
    if (!dataUrl) {
      setCopiedLabel('瀏覽器不支援匯出圖卡');
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `impact-quote-${article.id}.png`;
    link.click();
    setCopiedLabel('圖卡已下載');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedLabel(null), 2200);
  };

  return (
    <section
      aria-label="讀報助手"
      className="not-prose mb-10 rounded-3xl bg-[#F4F0EA] p-4 sm:p-5 text-theme-text"
    >
      {/* Top Pill Action Bar (horizontal swipe on mobile, wrap on desktop) */}
      <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto hide-scrollbar snap-x">
        <span className="shrink-0 inline-flex items-center gap-1.5 text-[11px] font-display font-bold uppercase tracking-[0.2em] text-theme-text/50 mr-1 px-1">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-red" />
          讀報助手
        </span>

        {canSpeak && (
          <div className="shrink-0 snap-start inline-flex items-center gap-1">
            <button
              type="button"
              onClick={handleToggleSpeech}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                isSpeaking
                  ? 'bg-brand-teal text-white'
                  : 'bg-[#181715] text-white hover:bg-brand-teal'
              }`}
            >
              <i className={`fas ${isSpeaking && !isPaused ? 'fa-pause' : 'fa-headphones'} text-[11px]`} />
              {isSpeaking ? (isPaused ? '繼續朗讀' : '朗讀中') : '聽文章'}
            </button>

            {isSpeaking && (
              <>
                <button
                  type="button"
                  onClick={handleCycleSpeed}
                  title="切換朗讀語速"
                  className="shrink-0 rounded-full bg-theme-bg px-3 py-2 text-[11px] font-display font-bold text-theme-text hover:bg-[#181715] hover:text-white transition-colors cursor-pointer"
                >
                  {speed}x
                </button>
                <button
                  type="button"
                  onClick={handleStopSpeech}
                  aria-label="停止朗讀"
                  title="停止朗讀"
                  className="shrink-0 w-8 h-8 rounded-full bg-theme-bg text-theme-text/70 hover:bg-brand-red hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <i className="fas fa-stop text-[10px]" />
                </button>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => toggleTab('summary')}
          aria-expanded={activeTab === 'summary'}
          className={`shrink-0 snap-start inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'summary'
              ? 'bg-brand-red text-white'
              : 'bg-theme-bg text-theme-text/80 hover:bg-[#181715] hover:text-white'
          }`}
        >
          <i className="fas fa-bolt text-[10px]" />
          30 秒重點
        </button>

        <button
          type="button"
          onClick={() => toggleTab('discussion')}
          aria-expanded={activeTab === 'discussion'}
          className={`shrink-0 snap-start inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'discussion'
              ? 'bg-brand-red text-white'
              : 'bg-theme-bg text-theme-text/80 hover:bg-[#181715] hover:text-white'
          }`}
        >
          <i className="fas fa-users text-[10px]" />
          小組討論題
        </button>

        <button
          type="button"
          onClick={() => toggleTab('prayer')}
          aria-expanded={activeTab === 'prayer'}
          className={`shrink-0 snap-start inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'prayer'
              ? 'bg-brand-red text-white'
              : 'bg-theme-bg text-theme-text/80 hover:bg-[#181715] hover:text-white'
          }`}
        >
          <i className="fas fa-hands-praying text-[10px]" />
          延伸禱告
        </button>

        <button
          type="button"
          onClick={() => toggleTab('quote')}
          aria-expanded={activeTab === 'quote'}
          className={`shrink-0 snap-start inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'quote'
              ? 'bg-brand-red text-white'
              : 'bg-theme-bg text-theme-text/80 hover:bg-[#181715] hover:text-white'
          }`}
        >
          <i className="far fa-image text-[10px]" />
          金句圖卡
        </button>
      </div>

      {/* Expandable Panel */}
      {activeTab && (
        <div className="mt-4 rounded-2xl bg-theme-bg p-5 sm:p-6">
          {activeTab === 'summary' && (
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <h3 className="font-serif text-base font-black text-theme-text flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand-red" />
                  30 秒掌握本文重點
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      '重點',
                      `【${article.title}】30 秒重點：\n${summaryPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`,
                    )
                  }
                  className="rounded-full bg-[#F4F0EA] hover:bg-[#181715] hover:text-white px-3 py-1 text-[11px] font-bold text-theme-text/75 transition-colors cursor-pointer"
                >
                  {copiedLabel === '重點' ? '已複製 ✓' : '複製重點'}
                </button>
              </div>
              <ul className="space-y-2.5 text-sm text-theme-text/85 leading-relaxed">
                {summaryPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-brand-red/10 text-brand-red font-display text-[11px] font-bold flex items-center justify-center mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'discussion' && (
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <h3 className="font-serif text-base font-black text-theme-text flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand-teal" />
                  教會小組／團契討論題
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      '討論題',
                      `【${article.title}】小組討論題：\n${discussionQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\n閱讀原文：${window.location.href}`,
                    )
                  }
                  className="rounded-full bg-[#F4F0EA] hover:bg-[#181715] hover:text-white px-3 py-1 text-[11px] font-bold text-theme-text/75 transition-colors cursor-pointer"
                >
                  {copiedLabel === '討論題' ? '已複製 ✓' : '複製討論題'}
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-theme-text/85 leading-relaxed">
                {discussionQuestions.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-brand-teal/15 text-brand-teal font-display text-[11px] font-bold flex items-center justify-center mt-0.5">
                      Q{idx + 1}
                    </span>
                    <span>{q}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {activeTab === 'prayer' && (
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <h3 className="font-serif text-base font-black text-theme-text flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand-gold" />
                  回應禱告
                </h3>
                <button
                  type="button"
                  onClick={() => handleCopy('禱告詞', `${prayerText}\n\n— 節錄自《基督教論壇報》`)}
                  className="rounded-full bg-[#F4F0EA] hover:bg-[#181715] hover:text-white px-3 py-1 text-[11px] font-bold text-theme-text/75 transition-colors cursor-pointer"
                >
                  {copiedLabel === '禱告詞' ? '已複製 ✓' : '複製禱告詞'}
                </button>
              </div>
              <p className="font-serif text-sm sm:text-base text-theme-text/85 leading-loose">
                {prayerText}
              </p>
            </div>
          )}

          {activeTab === 'quote' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* 4:5 Quote Card Preview */}
              <div className="md:col-span-6">
                <div className={`rounded-2xl p-3 ${activePaletteStyle.wrapper}`}>
                  <div
                    className={`border ${activePaletteStyle.border} rounded-xl p-5 flex flex-col justify-between min-h-[300px]`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider ${activePaletteStyle.badge}`}
                      >
                        {article.subCategory || article.category}
                      </span>
                      <span className={`text-[10px] ${activePaletteStyle.muted}`}>
                        {formatArticleDate(article.date, { withYear: true })}
                      </span>
                    </div>

                    <div className="my-3">
                      <span
                        aria-hidden="true"
                        className={`block font-serif text-4xl font-black leading-none mb-1 ${activePaletteStyle.accent}`}
                      >
                        “
                      </span>
                      <p className="font-serif text-base sm:text-lg font-bold leading-relaxed">
                        {activeQuote}
                      </p>
                    </div>

                    <div className={`pt-3.5 mt-4 border-t ${activePaletteStyle.divider}`}>
                      <p className="font-serif text-xs font-bold leading-snug line-clamp-2 mb-1">
                        《{article.title}》
                      </p>
                      <div className="flex items-center justify-between text-[10px]">
                        <span className={activePaletteStyle.muted}>文／{article.author}</span>
                        <span className="font-serif font-black tracking-wide">IMPACT 論壇報</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quote Card Controls */}
              <div className="md:col-span-6 space-y-5">
                <div>
                  <h3 className="font-serif text-lg font-black text-theme-text mb-1">
                    製作本文金句分享卡
                  </h3>
                  <p className="text-xs text-theme-text/60 leading-relaxed">
                    一鍵產出高解析圖卡，直接存圖轉傳到 LINE 群組或社群限時動態。
                  </p>
                </div>

                {/* Color Palette Picker */}
                <div>
                  <span className="block text-[11px] font-bold tracking-wider text-theme-text/55 mb-2">
                    卡片色系
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {QUOTE_PALETTE_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setQuotePalette(opt.key)}
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                          quotePalette === opt.key
                            ? 'bg-theme-text text-theme-bg'
                            : 'bg-[#F4F0EA] text-theme-text/75 hover:bg-[#E7E0D6]'
                        }`}
                      >
                        <span className={`w-3 h-3 rounded-full border ${opt.swatch}`} />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quote Switcher */}
                {quoteCandidates.length > 1 && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#F4F0EA] px-3.5 py-2.5">
                    <span className="text-xs font-medium text-theme-text/70">
                      精選摘錄 {(quoteIdx % quoteCandidates.length) + 1} / {quoteCandidates.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuoteIdx((prev) => (prev + 1) % quoteCandidates.length)}
                      className="rounded-full bg-theme-bg hover:bg-theme-text hover:text-theme-bg px-3 py-1 text-xs font-bold text-theme-text transition-colors cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <i className="fas fa-sync-alt text-[10px]" />
                      換一句
                    </button>
                  </div>
                )}

                {/* Download & Copy Buttons */}
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadQuoteCard}
                    className="flex-1 min-w-[130px] rounded-full bg-brand-red hover:bg-[#82151C] text-white py-2.5 px-4 text-xs font-bold tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <i className="fas fa-download text-[10px]" />
                    {copiedLabel === '圖卡已下載' ? '已下載 ✓' : '下載圖卡 PNG'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        '金句',
                        `「${activeQuote}」\n\n— 節錄自 IMPACT 基督教論壇報《${article.title}》（文／${article.author}）\n${window.location.href}`,
                      )
                    }
                    className="flex-1 min-w-[130px] rounded-full bg-theme-text hover:bg-theme-text/85 text-theme-bg py-2.5 px-4 text-xs font-bold tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <i className="far fa-copy text-[10px]" />
                    {copiedLabel === '金句' ? '已複製 ✓' : '複製附連結文案'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
