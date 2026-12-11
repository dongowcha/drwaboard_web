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
  isAddingToCart = false,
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
