import { ShoppingCart } from 'lucide-react';
import {
  CURATED_FONTS,
  FLOWER_DOUBLE_PRICE,
  FLOWER_SINGLE_PRICE,
  FLOWER_SWATCHES,
  RIBBON_BOW_SWATCHES,
  TEXT_SWATCHES,
} from '../constants/cakeOptions.js';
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
  isAddingToCart = false,
  lang = 'en',
}) {
  const updateAddon = (patch) =>
    setState((prev) => ({
      ...prev,
      addons: { ...prev.addons, ...patch },
    }));

  const flavourDisplayName = getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;
  const isDoubleFlower = state.addons.flowerColorMode === 'double';
  const activeFlowerPrice =
    state.addons.flower && isDoubleFlower ? FLOWER_DOUBLE_PRICE : FLOWER_SINGLE_PRICE;
  const flowerColor1 = state.addons.flowerColor1 || FLOWER_SWATCHES[1].hex;
  const flowerColor2 = state.addons.flowerColor2 || FLOWER_SWATCHES[0].hex;

  const activeBowSwatch =
    RIBBON_BOW_SWATCHES.find(
      (sw) => sw.hex.toLowerCase() === String(state.addons.bowColor || '').toLowerCase()
    ) || RIBBON_BOW_SWATCHES[11];
  const activeBowLabel = lang === 'zh-HK' ? activeBowSwatch.zhName : activeBowSwatch.name;

  return (
    <>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-6 md:pb-28">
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
            {/* Flower Decoration */}
            <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.flower}
                    onChange={(e) =>
                      updateAddon({
                        flower: e.target.checked,
                        flowerColorMode: state.addons.flowerColorMode || 'single',
                        flowerColor1,
                        flowerColor2,
                      })
                    }
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    {getText(lang, 'addonFlowerLabel')}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">
                  +HK${activeFlowerPrice}
                </span>
              </label>

              {state.addons.flower && (
                <div className="space-y-2.5 pt-2 border-t border-sand/60">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateAddon({ flowerColorMode: 'single' })}
                      className={`px-2.5 py-1.5 rounded-lg text-left transition ${
                        !isDoubleFlower
                          ? 'border-2 border-terracotta bg-white shadow-sm'
                          : 'border border-sand bg-porcelain hover:border-terracotta/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold text-espresso">
                          {lang === 'zh-HK' ? '單色' : 'Single Color'}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-taupe">
                          +HK${FLOWER_SINGLE_PRICE}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => updateAddon({ flowerColorMode: 'double' })}
                      className={`px-2.5 py-1.5 rounded-lg text-left transition ${
                        isDoubleFlower
                          ? 'border-2 border-terracotta bg-white shadow-sm'
                          : 'border border-sand bg-porcelain hover:border-terracotta/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold text-espresso">
                          {lang === 'zh-HK' ? '雙色' : 'Double Color'}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          +HK${FLOWER_DOUBLE_PRICE}
                        </span>
                      </div>
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] text-taupe font-medium">
                      {isDoubleFlower
                        ? lang === 'zh-HK'
                          ? '花朵顏色 1（主色）'
                          : 'Flower Color 1 (Primary)'
                        : lang === 'zh-HK'
                          ? '花朵顏色'
                          : 'Flower Color'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {FLOWER_SWATCHES.map((sw) => {
                        const active = flowerColor1.toLowerCase() === sw.hex.toLowerCase();
                        const label = lang === 'zh-HK' ? sw.zhName : sw.name;
                        return (
                          <button
                            key={`flower-c1-${sw.hex}`}
                            type="button"
                            onClick={() => updateAddon({ flowerColor1: sw.hex })}
                            className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-semibold transition ${
                              active
                                ? 'border-2 border-terracotta bg-white text-espresso shadow-sm'
                                : 'border border-sand bg-white/80 text-taupe hover:border-terracotta/60'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-espresso/20 shrink-0"
                              style={{ background: sw.hex }}
                            />
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {isDoubleFlower && (
                    <div className="space-y-1">
                      <span className="block text-[11px] text-taupe font-medium">
                        {lang === 'zh-HK' ? '花朵顏色 2（配色）' : 'Flower Color 2 (Accent)'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {FLOWER_SWATCHES.map((sw) => {
                          const active = flowerColor2.toLowerCase() === sw.hex.toLowerCase();
                          const label = lang === 'zh-HK' ? sw.zhName : sw.name;
                          return (
                            <button
                              key={`flower-c2-${sw.hex}`}
                              type="button"
                              onClick={() => updateAddon({ flowerColor2: sw.hex })}
                              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-semibold transition ${
                                active
                                  ? 'border-2 border-terracotta bg-white text-espresso shadow-sm'
                                  : 'border border-sand bg-white/80 text-taupe hover:border-terracotta/60'
                              }`}
                            >
                              <span
                                className="w-3 h-3 rounded-full border border-espresso/20 shrink-0"
                                style={{ background: sw.hex }}
                              />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Satin Ribbon Bow Decoration */}
            <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.bow}
                    onChange={(e) =>
                      updateAddon({
                        bow: e.target.checked,
                        bowColor: state.addons.bowColor || '#1B3A63',
                      })
                    }
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    {getText(lang, 'addonBowLabel')}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">+HK$40</span>
              </label>

              {state.addons.bow && (
                <div className="space-y-2 pt-2 border-t border-sand/60">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-taupe font-medium">
                      {getText(lang, 'ribbonColorLabel')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-espresso">
                      <span
                        className="w-3 h-3 rounded-full border border-espresso/20 shrink-0"
                        style={{ background: state.addons.bowColor }}
                      />
                      <span>{activeBowLabel}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-11 gap-1.5">
                    {RIBBON_BOW_SWATCHES.map((sw) => {
                      const active =
                        String(state.addons.bowColor || '').toLowerCase() === sw.hex.toLowerCase();
                      const label = lang === 'zh-HK' ? sw.zhName : sw.name;
                      return (
                        <button
                          key={`bow-ribbon-${sw.hex}`}
                          type="button"
                          title={`${label} (${sw.hex})`}
                          aria-label={label}
                          onClick={() => updateAddon({ bowColor: sw.hex })}
                          className={`relative w-6 h-6 rounded-full border transition hover:scale-110 ${
                            active
                              ? 'border-terracotta ring-2 ring-terracotta ring-offset-1 scale-105'
                              : 'border-espresso/20'
                          }`}
                          style={{
                            background: `linear-gradient(135deg, ${sw.hex} 0%, ${sw.hex} 58%, rgba(255,255,255,0.42) 76%, ${sw.hex} 100%)`,
                          }}
                        />
                      );
                    })}
                  </div>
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

      <footer className="sticky bottom-0 md:fixed md:bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand shadow-[0_-6px_24px_rgba(43,38,35,0.08)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-wrap items-center justify-between gap-2.5">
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
              disabled={isAddingToCart}
              onClick={onAddToCart}
              className="touch-manipulation min-h-[44px] inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-espresso hover:bg-espresso/90 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-wait"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>
                {isAddingToCart
                  ? lang === 'zh-HK'
                    ? '加入中…'
                    : 'Adding…'
                  : getText(lang, 'addToCartBtn')}
              </span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
