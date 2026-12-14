import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Languages, RotateCcw } from 'lucide-react';
import { getText, LANGUAGE_OPTIONS } from '../i18n/translations.js';

export default function StudioHeader({ pricing, onReset, lang, onSelectLang, storeUrl }) {
  const [priceOpen, setPriceOpen] = useState(false);
  const priceWrapRef = useRef(null);
  const isStandalone = typeof window !== 'undefined' && window.parent === window;

  useEffect(() => {
    if (!priceOpen) return undefined;
    const onOutside = (e) => {
      if (priceWrapRef.current && !priceWrapRef.current.contains(e.target)) {
        setPriceOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setPriceOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [priceOpen]);

  return (
    <header className="relative z-40 shrink-0 bg-porcelain border-b border-sand/80">
      <div className="w-full px-3 sm:px-5 py-2 sm:py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
        <div className="w-full sm:w-auto sm:flex-1 min-w-0 flex items-center gap-2 sm:gap-2.5">
          {isStandalone && storeUrl && (
            <a
              href={storeUrl}
              title={getText(lang, 'backToStoreTitle')}
              aria-label={getText(lang, 'backToStoreTitle')}
              className="min-h-[40px] min-w-[40px] sm:min-h-[38px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/40 text-xs font-semibold text-espresso transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-terracotta shrink-0" />
              <span className="hidden sm:inline">{getText(lang, 'backToStoreBtn')}</span>
            </a>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-base sm:text-xl font-bold tracking-tight text-espresso leading-tight truncate">
              {getText(lang, 'studioTitle')}
            </h1>
            <p className="text-[11px] sm:text-xs text-taupe font-medium tracking-wide truncate">
              {getText(lang, 'studioSubtitle')}
            </p>
          </div>
        </div>

        <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
          <div className="relative" ref={priceWrapRef}>
            <button
              type="button"
              aria-expanded={priceOpen}
              onClick={() => setPriceOpen((prev) => !prev)}
              className="min-h-[40px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border border-sand hover:border-terracotta shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-taupe hidden sm:inline">
                {getText(lang, 'totalLabel')}
              </span>
              <span className="font-mono text-xs sm:text-sm font-bold text-espresso">
                HK${pricing.total.toLocaleString()}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-taupe transition-transform duration-200 ${
                  priceOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {priceOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-[min(19.5rem,calc(100vw-1.5rem))] sm:w-80 rounded-2xl bg-white border border-sand shadow-card p-4 z-50 space-y-3">
                <div className="flex items-center justify-between border-b border-sand pb-2">
                  <span className="font-serif text-sm font-bold text-espresso">
                    {getText(lang, 'itemizedEstimate')}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-taupe">HKD</span>
                </div>
                <div className="space-y-1.5 text-xs text-espresso">
                  {pricing.items.map((item, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-2">
                      <span className="text-taupe">{item.label}</span>
                      <span className="font-mono font-semibold text-espresso shrink-0">
                        HK${item.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-sand flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-taupe">
                    {getText(lang, 'estimatedTotal')}
                  </span>
                  <span className="font-mono text-base font-bold text-terracotta">
                    HK${pricing.total.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-taupe bg-cream/70 rounded-lg px-2.5 py-1.5 border border-sand/60">
                  {getText(lang, 'matchesNote')}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              role="group"
              aria-label={getText(lang, 'langToggleTitle')}
              className="min-h-[40px] sm:min-h-[38px] inline-flex items-center gap-0.5 p-1 rounded-xl border border-sand bg-white shadow-sm"
            >
              <Languages className="w-3.5 h-3.5 text-terracotta shrink-0 ml-1 mr-0.5 hidden sm:block" />
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = lang === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectLang?.(opt.id)}
                    title={opt.label}
                    aria-pressed={active}
                    className={`min-h-[30px] min-w-[34px] px-2 py-1 rounded-lg text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                      active
                        ? 'bg-espresso text-white shadow-sm'
                        : 'text-taupe hover:text-espresso hover:bg-cream'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onReset}
              title={getText(lang, 'resetBtn')}
              aria-label={getText(lang, 'resetBtn')}
              className="min-h-[40px] min-w-[40px] sm:min-h-[38px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/40 text-xs font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{getText(lang, 'resetBtn')}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
