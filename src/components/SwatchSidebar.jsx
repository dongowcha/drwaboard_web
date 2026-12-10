import { BUTTERCREAM_PALETTE } from '../constants/cakeOptions.js';
import { getLocalizedColorName, getText } from '../i18n/translations.js';

export default function SwatchSidebar({ activeColor, onSelectSwatch, lang = 'en' }) {
  return (
    <div className="order-3 bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden min-w-0 xl:max-h-[580px]">
      <div className="px-2.5 py-1.5 bg-cream/60 border-b border-sand flex items-center justify-between gap-1 shrink-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-taupe truncate">
          {getText(lang, 'swatchesTitle')}
        </span>
        <label
          title={getText(lang, 'customColorTitle')}
          className="inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <input
            type="color"
            value={activeColor}
            onChange={(e) => onSelectSwatch(e.target.value)}
            className="w-5 h-5 rounded border border-sand cursor-pointer p-0 bg-transparent"
          />
        </label>
      </div>

      <div className="p-2 overflow-y-auto flex-1">
        <div className="grid grid-cols-5 sm:grid-cols-10 xl:grid-cols-2 gap-1.5">
          {BUTTERCREAM_PALETTE.map((p) => {
            const active = p.hex.toLowerCase() === activeColor.toLowerCase();
            const localizedName = getLocalizedColorName(lang, p.hex, p.name);
            const shortLabel = lang === 'zh-HK' ? localizedName : localizedName.split(' ')[0];
            return (
              <button
                key={p.hex}
                type="button"
                title={getText(lang, 'swatchBtnTitle', { name: localizedName, hex: p.hex })}
                onClick={() => onSelectSwatch(p.hex, p.name)}
                className={`group flex flex-col items-center gap-0.5 p-1 rounded-lg border transition ${
                  active
                    ? 'border-terracotta bg-terracotta-soft/60 ring-1 ring-terracotta'
                    : 'border-transparent hover:border-sand'
                }`}
              >
                <span
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-espresso/15 shadow-sm transition group-hover:scale-105 shrink-0"
                  style={{ background: p.hex }}
                />
                <span className="text-[8px] font-medium text-taupe truncate w-full text-center leading-tight">
                  {shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
