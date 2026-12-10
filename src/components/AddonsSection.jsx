import { ShoppingCart } from 'lucide-react';
import { BOW_SWATCHES, CURATED_FONTS, TEXT_SWATCHES } from '../constants/cakeOptions.js';
import { getText } from '../i18n/translations.js';
import MiniColorControl from './MiniColorControl.jsx';

export default function AddonsSection({
  state,
  setState,
  pricing,
  shapeTitle,
  activeFlavour,
  styleLabel,
  topLayerSummary,
  onAddToCart,
  lang = 'en',
}) {
  const updateAddon = (patch) =>
    setState((prev) => ({
      ...prev,
      addons: { ...prev.addons, ...patch },
    }));

  const flavourDisplayName = getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;

  return (
    <>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-28">
        <div className="bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-editorial space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-espresso">
              {getText(lang, 'step5Title')}
            </h2>
            <span className="text-[11px] font-medium text-taupe">
              {getText(lang, 'optionalUpgrades')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-sand bg-porcelain/60 hover:border-terracotta/60 cursor-pointer transition">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.addons.flower}
                  onChange={(e) => updateAddon({ flower: e.target.checked })}
                  className="w-4 h-4 rounded accent-terracotta"
                />
                <span className="text-xs sm:text-sm font-semibold text-espresso">
                  {getText(lang, 'addonFlowerLabel')}
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-terracotta">+HK$60</span>
            </label>

            <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.bow}
                    onChange={(e) => updateAddon({ bow: e.target.checked })}
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    {getText(lang, 'addonBowLabel')}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">+HK$40</span>
              </label>
              {state.addons.bow && (
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-sand/60">
                  <span className="text-[11px] text-taupe font-medium">
                    {getText(lang, 'ribbonColorLabel')}
                  </span>
                  <MiniColorControl
                    swatches={BOW_SWATCHES}
                    value={state.addons.bowColor}
                    onChange={(bowColor) => updateAddon({ bowColor })}
                  />
                </div>
              )}
            </div>

            <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.plaque}
                    onChange={(e) => updateAddon({ plaque: e.target.checked })}
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    {getText(lang, 'addonPlaqueLabel')}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">+HK$50</span>
              </label>
              {state.addons.plaque && (
                <div className="space-y-2 pt-1.5 border-t border-sand/60">
                  <input
                    type="text"
                    value={state.addons.plaqueText}
                    maxLength={26}
                    onChange={(e) => updateAddon({ plaqueText: e.target.value })}
                    placeholder={getText(lang, 'plaquePlaceholder')}
                    className="w-full px-3 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                    <select
                      value={state.addons.plaqueFont}
                      onChange={(e) => updateAddon({ plaqueFont: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-semibold text-espresso focus:outline-none focus:border-terracotta"
                    >
                      {CURATED_FONTS.map((f) => (
                        <option key={f.name} value={f.name}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex justify-end">
                      <MiniColorControl
                        swatches={TEXT_SWATCHES}
                        value={state.addons.plaqueColor}
                        onChange={(plaqueColor) => updateAddon({ plaqueColor })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.alphabet}
                    onChange={(e) => updateAddon({ alphabet: e.target.checked })}
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    {getText(lang, 'addonAlphabetLabel')}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">
                  {state.addons.alphabet ? `+HK$${pricing.letterCount * 12}` : getText(lang, 'perLetterTag')}
                </span>
              </label>
              {state.addons.alphabet && (
                <div className="space-y-2 pt-1.5 border-t border-sand/60">
                  <input
                    type="text"
                    value={state.addons.alphabetText}
                    maxLength={24}
                    onChange={(e) => updateAddon({ alphabetText: e.target.value })}
                    placeholder={getText(lang, 'alphabetPlaceholder')}
                    className="w-full px-3 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso uppercase tracking-wider focus:outline-none focus:border-terracotta"
                  />
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-[11px] text-taupe font-mono">
                      {getText(lang, 'alphabetFormula', {
                        count: pricing.letterCount,
                        cost: pricing.letterCount * 12,
                      })}
                    </p>
                    <MiniColorControl
                      swatches={TEXT_SWATCHES}
                      value={state.addons.alphabetColor}
                      onChange={(alphabetColor) => updateAddon({ alphabetColor })}
                    />
                  </div>
                </div>
              )}
            </div>

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-sand bg-porcelain/60 hover:border-terracotta/60 cursor-pointer transition">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.addons.caramel}
                  onChange={(e) => updateAddon({ caramel: e.target.checked })}
                  className="w-4 h-4 rounded accent-terracotta"
                />
                <span className="text-xs sm:text-sm font-semibold text-espresso">
                  {getText(lang, 'addonCaramelLabel')}
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-terracotta">+HK$20</span>
            </label>

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-sand bg-porcelain/60 hover:border-terracotta/60 cursor-pointer transition">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.addons.ganache}
                  onChange={(e) => updateAddon({ ganache: e.target.checked })}
                  className="w-4 h-4 rounded accent-terracotta"
                />
                <span className="text-xs sm:text-sm font-semibold text-espresso">
                  {getText(lang, 'addonGanacheLabel')}
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-terracotta">+HK$20</span>
            </label>
          </div>

          <div className="px-3 py-2 rounded-xl bg-cream/80 border border-sand text-xs text-taupe flex items-center gap-2">
            <span aria-hidden="true">🔥</span>
            <span>
              <strong className="text-espresso">{getText(lang, 'addonNotePrefix')}</strong>{' '}
              {getText(lang, 'addonNoteBody')}
            </span>
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand shadow-[0_-6px_24px_rgba(43,38,35,0.08)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                {getText(lang, 'estimatedTotalFooter')}
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-espresso leading-none mt-0.5">
                HK${pricing.total.toLocaleString()}
              </p>
            </div>
            <div className="hidden md:block h-8 w-px bg-sand" />
            <div className="hidden md:block text-xs text-taupe leading-snug truncate">
              <p className="font-semibold text-espresso truncate">
                {getText(lang, 'footerSummaryLine', {
                  shapeTitle,
                  size: state.size,
                  serves: pricing.sizeObj.serves,
                  flavourName: flavourDisplayName,
                  styleLabel,
                })}
              </p>
              <p className="truncate">{getText(lang, 'footerTopLine', { topLayerSummary })}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onAddToCart}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>{getText(lang, 'addToCartBtn')}</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
```[cite: 21]

### 7. `src/components/SwatchSidebar.jsx`
```jsx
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
