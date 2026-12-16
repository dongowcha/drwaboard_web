import { useEffect, useRef, useState } from 'react';
import { ChevronUp } from 'lucide-react';
import { getText } from '../i18n/translations.js';
import PriceBreakdownPanel from './PriceBreakdownPanel.jsx';

export default function FooterPrice({ pricing, lang }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative shrink-0" ref={wrapRef}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
      >
        <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-taupe">
          {getText(lang, 'estimatedTotalFooter')}
        </p>
        <p className="font-mono text-lg sm:text-2xl font-bold text-espresso leading-none mt-0.5 inline-flex items-center gap-1">
          HK${pricing.total.toLocaleString()}
          <ChevronUp
            className={`w-4 h-4 text-taupe transition-transform duration-200 ${open ? '' : 'rotate-180'}`}
          />
        </p>
      </button>
      {open && (
        <PriceBreakdownPanel
          pricing={pricing}
          lang={lang}
          className="absolute left-0 bottom-full mb-3 w-[min(19.5rem,calc(100vw-1.5rem))] sm:w-80"
        />
      )}
    </div>
  );
}