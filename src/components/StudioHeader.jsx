import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Languages, RotateCcw } from 'lucide-react';
import { getText, LANGUAGE_OPTIONS } from '../i18n/translations.js';
import PriceBreakdownPanel from './PriceBreakdownPanel.jsx';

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
      <div className="w-full px-2.5 sm:px-5 py-1 sm:py-2.5 flex flex-row items-center justify-between gap-2 sm:gap-3">
        <div className="flex-1 min-w-0 flex items-center gap-2 sm:gap-2.5">
          {isStandalone && storeUrl &&
          <a
            href={storeUrl}
            title={getText(lang, 'backToStoreTitle')}
            aria-label={getText(lang, 'backToStoreTitle')}
            className="min-h-[32px] min-w-[32px] sm:min-h-[38px] sm:min-w-[40px] inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/40 text-xs font-semibold text-espresso transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1">
            
              <ArrowLeft className="w-3.5 h-3.5 text-terracotta shrink-0" />
              <span className="hidden sm:inline">{getText(lang, 'backToStoreBtn')}</span>
            </a>
          }
          <div className="min-w-0 flex-1">
            <h1 className="font-serif font-bold tracking-tight text-espresso leading-tight truncate text-sm sm:text-xl">
              <span className="sm:hidden">{getText(lang, 'headerTitle')}</span>
              <span className="hidden sm:inline">{getText(lang, 'studioTitle')}</span>
            </h1>
            <p className="hidden sm:block sm:text-xs font-medium tracking-wide truncate">
              {getText(lang, 'studioSubtitle')}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center justify-end gap-1.5 sm:gap-2">
          <div className="relative hidden sm:block" ref={priceWrapRef}>
            <button
              type="button"
              aria-expanded={priceOpen}
              onClick={() => setPriceOpen((prev) => !prev)}
              className="min-h-[40px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border border-sand hover:border-terracotta shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1">
              
              <span className="text-[10px] font-bold uppercase tracking-wider text-taupe hidden sm:inline">
                {getText(lang, 'totalLabel')}
              </span>
              <span className="font-mono text-xs sm:text-sm font-bold text-espresso">
                HK${pricing.total.toLocaleString()}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-taupe transition-transform duration-200 ${
                priceOpen ? 'rotate-180' : ''}`
                } />
              
            </button>

            {priceOpen &&
            <PriceBreakdownPanel
              pricing={pricing}
              lang={lang}
              className="absolute right-0 top-full mt-2 w-80" />

            }
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <label className="sm:hidden h-8 inline-flex items-center gap-0.5 pl-1.5 rounded-lg border border-sand bg-white">
              <Languages className="w-4 h-4 text-terracotta shrink-0" />
              <select
                value={lang}
                onChange={(e) => onSelectLang?.(e.target.value)}
                aria-label={getText(lang, 'langToggleTitle')}
                className="bg-transparent text-xs font-semibold text-espresso py-1 pr-1 focus:outline-none">
                
                {LANGUAGE_OPTIONS.map((opt) =>
                <option key={opt.id} value={opt.id}>
                    {opt.shortLabel}
                  </option>
                )}
              </select>
            </label>
            <div
              role="group"
              aria-label={getText(lang, 'langToggleTitle')}
              className="hidden min-h-[40px] sm:min-h-[38px] sm:inline-flex items-center gap-0.5 p-1 rounded-xl border border-sand bg-white shadow-sm">
              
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
                    active ?
                    'bg-espresso text-white shadow-sm' :
                    'text-taupe hover:text-espresso hover:bg-cream'}`
                    }>
                    
                    {opt.shortLabel}
                  </button>);

              })}
            </div>

            <button
              type="button"
              onClick={onReset}
              title={getText(lang, 'resetBtn')}
              aria-label={getText(lang, 'resetBtn')}
              className="h-8 w-8 sm:w-auto sm:h-auto sm:min-h-[38px] sm:min-w-[40px] inline-flex items-center justify-center gap-1 sm:px-2.5 sm:py-1.5 rounded-lg sm:rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/40 text-xs font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1">
              
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{getText(lang, 'resetBtn')}</span>
            </button>
          </div>
        </div>
      </div>
    </header>);

}