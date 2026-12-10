
import { BUTTERCREAM_PALETTE } from '../constants/cakeOptions.js';
import { getText } from '../i18n/translations.js';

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
            return (
              <button
                key={p.hex}
                type="button"
                title={getText(lang, 'swatchBtnTitle', { name: p.name, hex: p.hex })}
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
                  {p.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
```[cite: 16]

### 8. `src/utils/colorAndFormat.js` (`calculateCakePricing` update)
```javascript
export function calculateCakePricing(state, extraColorCount, extraColorCost, tintedColors, lang = 'en') {
  const sizeObj = SIZES[state.shape].find((s) => s.id === state.size) || SIZES[state.shape][0];
  let total = sizeObj.price;
  const shapeTitle =
    state.shape === 'heart' ? getText(lang, 'shapeHeartTitle') : getText(lang, 'shapeRoundTitle');
  const items = [
    {
      label: getText(lang, 'baseCakeItem', {
        shapeTitle,
        sizeLabel: sizeObj.label,
        serves: sizeObj.serves,
      }),
      amount: sizeObj.price,
    },
  ];
  const addonLabels = [];

  if (extraColorCount > 0) {
    total += extraColorCost;
    items.push({
      label: getText(lang, 'extraColorItem', {
        count: extraColorCount,
        price: STYLE_A_EXTRA_COLOR_PRICE,
      }),
      amount: extraColorCost,
    });
    addonLabels.push(
      getText(lang, 'extraColorAddonLabel', {
        totalColors: tintedColors.length,
        count: extraColorCount,
        price: STYLE_A_EXTRA_COLOR_PRICE,
        cost: extraColorCost,
      })
    );
  }

  if (state.addons.flower) {
    total += 60;
    items.push({ label: getText(lang, 'flowerAddon'), amount: 60 });
    addonLabels.push(getText(lang, 'flowerAddonWithPrice'));
  }
  if (state.addons.bow) {
    total += 40;
    const bowColorLabel = formatColorLabel(state.addons.bowColor);
    items.push({ label: getText(lang, 'bowAddon', { colorLabel: bowColorLabel }), amount: 40 });
    addonLabels.push(getText(lang, 'bowAddonWithPrice', { colorLabel: bowColorLabel }));
  }
  if (state.addons.plaque) {
    total += 50;
    const plaqueColorLabel = formatColorLabel(state.addons.plaqueColor);
    items.push({ label: getText(lang, 'plaqueAddon', { text: state.addons.plaqueText }), amount: 50 });
    addonLabels.push(
      getText(lang, 'plaqueAddonWithPrice', {
        text: state.addons.plaqueText,
        font: state.addons.plaqueFont,
        colorLabel: plaqueColorLabel,
      })
    );
  }

  let letterCount = 0;
  if (state.addons.alphabet) {
    letterCount = (state.addons.alphabetText || '').replace(/\s+/g, '').length;
    const cost = letterCount * 12;
    total += cost;
    const alphaColorLabel = formatColorLabel(state.addons.alphabetColor);
    items.push({ label: getText(lang, 'alphabetAddon', { count: letterCount, cost }), amount: cost });
    addonLabels.push(
      getText(lang, 'alphabetAddonWithPrice', {
        text: state.addons.alphabetText || '',
        count: letterCount,
        colorLabel: alphaColorLabel,
        cost,
      })
    );
  }

  if (state.addons.caramel) {
    total += 20;
    items.push({ label: getText(lang, 'caramelAddon'), amount: 20 });
    addonLabels.push(getText(lang, 'caramelAddonWithPrice'));
  }
  if (state.addons.ganache) {
    total += 20;
    items.push({ label: getText(lang, 'ganacheAddon'), amount: 20 });
    addonLabels.push(getText(lang, 'ganacheAddonWithPrice'));
  }
