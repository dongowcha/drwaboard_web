import React from 'react';
import ReactDOM from 'react-dom/client';
import BurnAwayBoard from './BurnAwayBoard.jsx';
import './index.css';
{/* ===================== MOBILE-SAFE STICKY / DESKTOP-FROZEN FOOTER BAR ===================== */}
      <footer className="sticky bottom-0 md:fixed md:bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand shadow-[0_-6px_24px_rgba(43,38,35,0.08)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-wrap items-center justify-between gap-2.5">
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
              disabled={isAddingToCart}
              onClick={handleAddToWixCart}
              className="touch-manipulation min-h-[44px] inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-espresso hover:bg-espresso/90 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-wait"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>{isAddingToCart ? 'Adding…' : 'Add to Cart'}</span>
            </button>
          </div>
        </div>
      </footer>
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BurnAwayBoard />
  </React.StrictMode>
);
