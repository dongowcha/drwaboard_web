import { AlertCircle } from 'lucide-react';
import { EXTRA_OPTIONS } from '../constants/cakeOptions.js';
import { getText } from '../i18n/translations.js';

// Required Step 5 extras: matches / cooler bag / knife, or "No need, thanks" (exclusive).
export default function ExtrasPicker({ extras = [], setState, lang = 'en' }) {
  const toggle = (id, checked) =>
    setState((prev) => {
      const current = Array.isArray(prev.addons?.extras) ? prev.addons.extras : [];
      let next;
      if (id === 'none') next = checked ? ['none'] : [];
      else next = checked ? [...current.filter((x) => x !== 'none' && x !== id), id] : current.filter((x) => x !== id);
      return { ...prev, addons: { ...prev.addons, extras: next } };
    });

  const missing = extras.length === 0;

  return (
    <div className={`p-2.5 rounded-xl border space-y-1.5 ${missing ? 'border-amber-300 bg-amber-50/60' : 'border-sand bg-cream/40'}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-espresso">{getText(lang, 'extrasTitle')}</span>
        <span className="text-[10px] font-semibold text-terracotta">{getText(lang, 'extrasRequired')}</span>
      </div>
      {missing && (
        <p className="flex items-center gap-1 text-[10px] text-amber-900">
          <AlertCircle className="w-3 h-3 shrink-0" />
          {getText(lang, 'extrasHint')}
        </p>
      )}
      <div className="grid grid-cols-1 gap-1.5">
        {EXTRA_OPTIONS.map((opt) => {
          const checked = extras.includes(opt.id);
          return (
            <label
              key={opt.id}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer transition focus-within:ring-2 focus-within:ring-terracotta ${
                checked ? 'border-2 border-terracotta bg-terracotta-soft/55' : 'border border-sand bg-white hover:border-terracotta/50'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => toggle(opt.id, e.target.checked)}
                className="w-4 h-4 rounded accent-terracotta shrink-0 cursor-pointer"
              />
              <span className="flex-1 text-xs font-semibold text-espresso">{getText(lang, `extraOptions.${opt.id}`)}</span>
              {opt.id !== 'none' && (
                <span className="font-mono text-[10px] font-bold text-terracotta shrink-0">HK${opt.price}</span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}