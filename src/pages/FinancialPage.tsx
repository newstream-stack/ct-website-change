import { useState } from 'react';

interface ReportSection {
  year: string;
  label: string;
  type: 'budget' | 'final';
  images: string[];
}

const B = 'https://ct.org.tw/upload/static_cooperation_cms';
const p = (name: string, pages: number[]) =>
  pages.map((n) => `${B}/${name}_%E9%A0%81%E9%9D%A2_${n}.jpg`);

const REPORTS: ReportSection[] = [
  {
    year: '民國 115 年',
    label: '預算及工作計劃書',
    type: 'budget',
    images: p('doc02919420260409111050', [1, 2]),
  },
  {
    year: '民國 114 年',
    label: '預算及工作計劃書',
    type: 'budget',
    images: p('doc02356520251107104327', [1, 2]),
  },
  {
    year: '民國 113 年',
    label: '結算財務報表',
    type: 'final',
    images: p('doc02356420251107104241', [1, 2, 3, 4, 5]),
  },
  {
    year: '民國 113 年',
    label: '預算財務報表',
    type: 'budget',
    images: p('doc02356720251107112229', [1, 2, 3, 4, 5]),
  },
  {
    year: '民國 112 年',
    label: '結算財務報表',
    type: 'final',
    images: p('202306160847-1', [1, 2, 3, 4, 5]),
  },
  {
    year: '民國 112 年',
    label: '預算財務報表',
    type: 'budget',
    images: p('2024%E9%A0%90%E7%AE%97%E8%B2%A1%E5%A0%B1', [1, 2]),
  },
  {
    year: '民國 111 年',
    label: '結算財務報表',
    type: 'final',
    images: p('202207051142', [1, 2, 3, 4, 5]),
  },
  {
    year: '民國 111 年',
    label: '預算財務報表',
    type: 'budget',
    images: p('2023%E5%B9%B4%E8%AB%96%E5%A3%87%E9%A0%90%E7%AE%97', [2]),
  },
  {
    year: '民國 110 年',
    label: '結算財務報表',
    type: 'final',
    images: p('202202251037', [1, 2, 3]),
  },
  {
    year: '民國 110 年',
    label: '預算財務報表',
    type: 'budget',
    images: p('202202180951', [1, 2]),
  },
  {
    year: '民國 109 年',
    label: '預算財務報表',
    type: 'budget',
    images: p('202109021550', [1, 2, 3, 4]),
  },
];

function ReportBlock({ report }: { report: ReportSection }) {
  const [open, setOpen] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);

  return (
    <div className="rounded-2xl bg-[#F4F0EA] overflow-hidden transition-colors">
      {/* Header row */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 hover:bg-[#ECE6DC] transition-colors text-left cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <span
            className={`rounded-full font-display text-[11px] font-bold tracking-[0.18em] uppercase px-3 py-1 ${
              report.type === 'final'
                ? 'bg-brand-red/15 text-brand-red'
                : 'bg-brand-teal/15 text-brand-teal'
            }`}
          >
            {report.type === 'final' ? '結算' : '預算'}
          </span>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="font-display text-xs font-bold tracking-widest text-theme-text/50">
              {report.year}
            </span>
            <span className="font-serif text-base md:text-lg font-bold tracking-tight text-theme-text">
              {report.label}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="rounded-full bg-theme-text/[0.06] text-theme-text/60 px-2.5 py-0.5 text-xs font-medium">
            {report.images.length} 頁
          </span>
          <span className="w-8 h-8 rounded-full bg-theme-bg flex items-center justify-center text-theme-text/50">
            <i
              className={`fas fa-chevron-down text-xs transition-transform duration-300 ${
                open ? 'rotate-180 text-brand-red' : ''
              }`}
            />
          </span>
        </div>
      </button>

      {/* Image grid */}
      {open && (
        <div className="px-5 sm:px-6 pb-6 pt-2">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {report.images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setLightbox(src)}
                className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-theme-bg cursor-pointer"
              >
                <img
                  src={src}
                  alt={`${report.year} ${report.label} 第 ${i + 1} 頁`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                  <span className="w-10 h-10 rounded-full bg-white/90 text-theme-text flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <i className="fas fa-expand text-sm" />
                  </span>
                </div>
                <span className="absolute bottom-2 right-2 rounded-full bg-black/65 text-white font-display text-[10px] font-bold tracking-wider px-2.5 py-0.5">
                  P{i + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            aria-label="關閉預覽"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            onClick={() => setLightbox(null)}
          >
            <i className="fas fa-times text-lg" />
          </button>
          <img
            src={lightbox}
            alt=""
            decoding="async"
            className="max-w-full max-h-[90dvh] rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

export default function FinancialPage() {
  return (
    <div className="pt-[150px] md:pt-40 pb-28 md:pb-36 bg-theme-bg text-theme-text min-h-screen">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 md:px-10">

        {/* Hero */}
        <div className="mb-12 md:mb-14">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-brand-teal" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-teal">
              Transparency
            </span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-black tracking-tight leading-tight mb-5">
            財務報表
          </h1>
          <p className="text-theme-text/65 text-base md:text-lg leading-relaxed max-w-2xl">
            財團法人基督教論壇基金會依法公開歷年預算及結算財務報表，以示財務透明。
          </p>
        </div>

        {/* Report list */}
        <div className="flex flex-col gap-3">
          {REPORTS.map((r) => (
            <ReportBlock key={`${r.year}-${r.label}`} report={r} />
          ))}
        </div>

        {/* Bottom colophon */}
        <div className="mt-14 md:mt-20 pt-8 border-t border-theme-text/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-theme-text/45">
          <span>財團法人基督教論壇基金會｜統一編號 00965377</span>
          <span className="font-display tracking-widest uppercase">Christian Tribune Foundation</span>
        </div>
      </div>
    </div>
  );
}
