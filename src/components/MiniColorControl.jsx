import { getLocalizedColorName, getText } from '../i18n/translations.js';

export default function MiniColorControl({
  swatches,
  value,
  onChange,
  lang = 'en',
  allowCustom = true,
}) {
  const normalizedValue = String(value || '').trim().toLowerCase();

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {swatches.map((swatch) => {
        const hex = typeof swatch === 'string' ? swatch : String(swatch?.hex || '');
        if (!hex) return null;
        const fallback = typeof swatch === 'string' ? '' : swatch?.name || '';
        const label = getLocalizedColorName(lang, hex, fallback) || hex;
        const active =
          Boolean(normalizedValue) && hex.trim().toLowerCase() === normalizedValue;
        return (
          <button
            key={hex}
            type="button"
            title={label}
            aria-label={label}
            onClick={() => onChange(hex)}
            className={`w-5 h-5 rounded-full border transition ${
              active
                ? 'ring-2 ring-terracotta ring-offset-1 border-espresso/30 scale-105'
                : 'border-espresso/20 hover:scale-110'
            }`}
            style={{ background: hex }}
          />
        );
      })}
      {allowCustom && (
        <input
          type="color"
          value={value || '#5A463F'}
          title={getText(lang, 'customColorLabel')}
          onChange={(e) => onChange(e.target.value)}
          className="w-6 h-6 rounded-md border border-sand cursor-pointer p-0 bg-transparent ml-0.5"
        />
      )}
    </div>
  );
}
