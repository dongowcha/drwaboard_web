import { ShoppingCart } from 'lucide-react';
import { BOW_SWATCHES, CURATED_FONTS, TEXT_SWATCHES } from '../constants/cakeOptions.js';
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
}) {
  const updateAddon = (patch) =>
    setState((prev) => ({
      ...prev,
      addons: { ...prev.addons, ...patch },
    }));

  return (
    <>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-28">
        <div className="bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-editorial space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-espresso">Step 5. Add-Ons</h2>
            <span className="text-[11px] font-medium text-taupe">Optional upgrades</span>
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
                  Flower decoration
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
                    Bow / Ribbon decoration
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">+HK$40</span>
              </label>
              {state.addons.bow && (
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-sand/60">
                  <span className="text-[11px] text-taupe font-medium">Ribbon Colour</span>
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
                    Fondant plaque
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
                    placeholder="Plaque wording…"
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
                    Fondant alphabet on cake board
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">
                  {state.addons.alphabet ? `+HK$${pricing.letterCount * 12}` : '$12/letter'}
                </span>
              </label>
              {state.addons.alphabet && (
                <div className="space-y-2 pt-1.5 border-t border-sand/60">
                  <input
                    type="text"
                    value={state.addons.alphabetText}
                    maxLength={24}
                    onChange={(e) => updateAddon({ alphabetText: e.target.value })}
                    placeholder="Letters on front board…"
                    className="w-full px-3 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso uppercase tracking-wider focus:outline-none focus:border-terracotta"
                  />
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-[11px] text-taupe font-mono">
                      {pricing.letterCount} letters × HK$12 = HK${pricing.letterCount * 12}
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
                  Salty Caramel Sauce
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
                  Chocolate Ganache
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-terracotta">+HK$20</span>
            </label>
          </div>

          <div className="px-3 py-2 rounded-xl bg-cream/80 border border-sand text-xs text-taupe flex items-center gap-2">
            <span aria-hidden="true">🔥</span>
            <span>
              <strong className="text-espresso">Note:</strong> Burn away cake comes with a box of matches.
            </span>
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand shadow-[0_-6px_24px_rgba(43,38,35,0.08)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                Estimated Total
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-espresso leading-none mt-0.5">
                HK${pricing.total.toLocaleString()}
              </p>
            </div>
            <div className="hidden md:block h-8 w-px bg-sand" />
            <div className="hidden md:block text-xs text-taupe leading-snug truncate">
              <p className="font-semibold text-espresso truncate">
                {shapeTitle} {state.size} ({pricing.sizeObj.serves}) • {activeFlavour.name} • {styleLabel}
              </p>
              <p className="truncate">Top: {topLayerSummary} • Includes box of matches</p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onAddToCart}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
