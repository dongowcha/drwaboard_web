import { getText } from '../i18n/translations.js';

export default function PriceBreakdownPanel({ pricing, lang, className = '' }) {
  return (
    <div className={`rounded-2xl bg-white border border-sand shadow-card p-4 z-50 space-y-3 ${className}`}>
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
  );
}