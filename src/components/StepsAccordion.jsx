import { useState } from 'react';
import { ChevronDown, Lock } from 'lucide-react';
import {
  BORDER_LAYER_TABS,
  BORDER_STYLES,
  CURATED_FONTS,
  FLAVOURS,
  HEART_SWATCHES,
  MONTH_NAMES,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
  TEXT_SWATCHES,
  WHITE_HEX,
  ZONES,
} from '../constants/cakeOptions.js';
import {
  getBorderMeta,
  getColorName,
  getDaysInMonth,
  toIsoDate,
} from '../utils/colorAndFormat.js';
import { BorderStyleThumbnail } from '../utils/svgPiping.jsx';
import MiniColorControl from './MiniColorControl.jsx';

export default function StepsAccordion({
  state,
  setState,
  pricing,
  activeFlavour,
  isRoundA,
  isStyleASingle,
  isStyleAMulti,
  isNozzleLocked,
  isMultiColor,
  tintedColors,
  extraColorCount,
  extraColorCost,
  effectiveBaseColor,
  effectiveMiddleColor,
  onShapeChange,
  onPipingPreset,
  onStyleAColorOption,
  onPaintZone,
  onApplySingleColorPreset,
  onUpdateCalendar,
  onQuickDateChange,
  onPhotoUpload,
}) {
  const [activeStep, setActiveStep] = useState(3);
  const [activeBorderTab, setActiveBorderTab] = useState('crownStyle');

  const toggleStep = (stepNum) => setActiveStep((prev) => (prev === stepNum ? null : stepNum));
  const shapeTitle = state.shape === 'heart' ? 'Heart' : 'Round';
  const daysInSelectedMonth = getDaysInMonth(state.calendar.year, state.calendar.month);

  const activeLayerMeta =
    BORDER_LAYER_TABS.find((t) => t.key === activeBorderTab) || BORDER_LAYER_TABS[0];

  const step1SummaryBadge = `${shapeTitle} ${state.size} • HK$${pricing.basePrice.toLocaleString()}`;
  const step2SummaryBadge = activeFlavour.name;
  const step3SummaryBadge =
    state.shape === 'heart'
      ? 'Heart Piping'
      : isStyleASingle
        ? 'Style A • Single'
        : isStyleAMulti
          ? 'Style A • Multi'
          : 'Style B • Lambeth';
  const step4SummaryBadge =
    state.topMode === 'calendar'
      ? `${MONTH_NAMES[state.calendar.month].slice(0, 3)} ${state.calendar.day}`
      : state.topMode === 'message'
        ? 'Message'
        : 'Photo';

  return (
    <aside className="order-2 xl:order-1 flex flex-col gap-2 xl:max-h-[580px] xl:overflow-y-auto xl:pr-0.5">
      {/* STEP 1 */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0">
        <button
          type="button"
          aria-expanded={activeStep === 1}
          onClick={() => toggleStep(1)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
            activeStep === 1 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-serif text-sm sm:text-base font-bold text-espresso truncate">
              Step 1. Shape &amp; Size
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[11px] font-semibold text-terracotta">
              {step1SummaryBadge}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-taupe transition-transform duration-200 ${
                activeStep === 1 ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {activeStep === 1 && (
          <div className="p-3.5 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onShapeChange('round')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-semibold text-xs transition ${
                  state.shape === 'round'
                    ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso'
                    : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-amber-400 border border-amber-500/40 inline-block" />
                <span>Round Shape</span>
              </button>
              <button
                type="button"
                onClick={() => onShapeChange('heart')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-semibold text-xs transition ${
                  state.shape === 'heart'
                    ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso'
                    : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                }`}
              >
                <span className="text-rose-400 text-sm leading-none">♥</span>
                <span>Heart Shape</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {SIZES[state.shape].map((s) => {
                const active = s.id === state.size;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, size: s.id }))}
                    className={`text-left p-2 rounded-xl transition ${
                      active
                        ? 'border-2 border-terracotta bg-terracotta-soft/55'
                        : 'border border-sand bg-porcelain hover:border-terracotta/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-sm font-bold text-espresso">{s.label}</span>
                      <span className="font-mono text-[11px] font-bold text-terracotta">
                        HK${s.price.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[10px] text-taupe mt-0.5 capitalize">{s.serves}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* STEP 2 */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0">
        <button
          type="button"
          aria-expanded={activeStep === 2}
          onClick={() => toggleStep(2)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
            activeStep === 2 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-serif text-sm sm:text-base font-bold text-espresso truncate">
              Step 2. Cake Flavour
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold text-taupe truncate max-w-[120px]">
              {step2SummaryBadge}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-taupe transition-transform duration-200 ${
                activeStep === 2 ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {activeStep === 2 && (
          <div className="p-3.5 space-y-2">
            {FLAVOURS.map((f, idx) => {
              const active = f.id === state.flavour;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, flavour: f.id }))}
                  className={`w-full text-left p-2.5 rounded-xl transition ${
                    active
                      ? 'border-2 border-terracotta bg-terracotta-soft/55'
                      : 'border border-sand bg-porcelain hover:border-terracotta/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-espresso">
                      {idx + 1}. {f.name}
                    </span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        active ? 'border-terracotta bg-terracotta' : 'border-sand bg-white'
                      }`}
                    >
                      {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-taupe mt-0.5 leading-snug">{f.desc}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* STEP 3 */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0">
        <button
          type="button"
          aria-expanded={activeStep === 3}
          onClick={() => toggleStep(3)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
            activeStep === 3 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-serif text-sm sm:text-base font-bold text-espresso truncate">
              Step 3. Piping Layers &amp; Colours
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold text-taupe truncate max-w-[130px]">
              {step3SummaryBadge}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-taupe transition-transform duration-200 ${
                activeStep === 3 ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {activeStep === 3 && (
          <div className="p-3.5 space-y-3.5">
            {state.shape === 'heart' ? (
              <div className="p-2.5 rounded-xl bg-[#F9E6EB]/65 border border-[#C97B8B]/40 flex items-start gap-2">
                <span className="text-rose-500 text-base leading-none mt-0.5">♥</span>
                <div>
                  <p className="text-xs font-bold text-espresso">
                    Heart Side Swags: Fixed Double-Tier #32
                  </p>
                  <p className="text-[11px] text-taupe mt-0.5">
                    Customize Crown, Middle, Rim, and Bottom Border nozzles below.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: 'A',
                      title: 'Round Style A',
                      desc: 'Fixed Shell (#21) borders + fluted swags.',
                    },
                    {
                      id: 'B',
                      title: 'Round Style B',
                      desc: 'Tall Lambeth: #28 / E08 borders & #3 stringwork.',
                    },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onPipingPreset(st.id)}
                      className={`text-left p-2.5 rounded-xl transition ${
                        state.pipingStyle === st.id
                          ? 'border-2 border-terracotta bg-terracotta-soft/55'
                          : 'border border-sand bg-porcelain hover:border-terracotta/50'
                      }`}
                    >
                      <p className="text-xs font-bold text-espresso">{st.title}</p>
                      <p className="text-[10px] text-taupe mt-0.5 leading-snug">{st.desc}</p>
                    </button>
                  ))}
                </div>

                {isRoundA && (
                  <div className="p-2.5 rounded-xl bg-cream/65 border border-sand space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                        Style A Option
                      </span>
                      {isStyleAMulti && (
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          {extraColorCount > 0
                            ? `${tintedColors.length} colours (+HK$${extraColorCost})`
                            : `${tintedColors.length || 1} colour (+HK$0)`}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onStyleAColorOption('single')}
                        className={`text-left p-2 rounded-xl transition ${
                          isStyleASingle
                            ? 'border-2 border-terracotta bg-white shadow-sm'
                            : 'border border-sand bg-porcelain hover:border-terracotta/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-espresso">Single Color</span>
                          <span className="font-mono text-[9px] font-bold text-taupe">Incl.</span>
                        </div>
                        <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                          Shell fixed. Base auto pale; Middle &amp; Swags white.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onStyleAColorOption('multi')}
                        className={`text-left p-2 rounded-xl transition ${
                          isStyleAMulti
                            ? 'border-2 border-terracotta bg-white shadow-sm'
                            : 'border border-sand bg-porcelain hover:border-terracotta/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-espresso">Multi-Color</span>
                          <span className="font-mono text-[9px] font-bold text-terracotta">
                            +$20/clr
                          </span>
                        </div>
                        <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                          Shell fixed. Unlock all zones (+$20 per extra colour).
                        </p>
                      </button>
                    </div>

                    {isStyleAMulti && (
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-sand/70 text-[10px]">
                        <div className="flex items-center gap-1 flex-wrap">
                          {tintedColors.length === 0 ? (
                            <span className="font-mono text-taupe">White only (+HK$0)</span>
                          ) : (
                            tintedColors.map((hex) => (
                              <span
                                key={hex}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white border border-sand text-[9px] font-medium text-espresso"
                              >
                                <span
                                  className="w-2 h-2 rounded-full border border-espresso/20"
                                  style={{ background: hex }}
                                />
                                {getColorName(hex)}
                              </span>
                            ))
                          )}
                        </div>
                        <span className="font-mono font-bold text-terracotta shrink-0">
                          {extraColorCount > 0 ? `+HK$${extraColorCost}` : '1st incl.'}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="pt-2.5 border-t border-sand/80 space-y-2">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe inline-flex items-center gap-1">
                  <span>Nozzle Style</span>
                  {isNozzleLocked && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-cream border border-sand text-[9px] font-semibold text-espresso normal-case">
                      <Lock className="w-2.5 h-2.5 text-terracotta" />
                      Shell #21
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-mono text-terracotta font-semibold">
                  {getBorderMeta(isNozzleLocked ? 'shell' : state[activeLayerMeta.key]).name} (
                  {getBorderMeta(isNozzleLocked ? 'shell' : state[activeLayerMeta.key]).nozzle})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {BORDER_LAYER_TABS.map((tab) => {
                  const isActive = activeBorderTab === tab.key;
                  const meta = getBorderMeta(isNozzleLocked ? 'shell' : state[tab.key]);
                  const dotColor =
                    tab.zoneId === 'middle' ? effectiveMiddleColor : state.zones[tab.zoneId];
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveBorderTab(tab.key)}
                      className={`px-2 py-1.5 rounded-xl text-left transition border ${
                        isActive
                          ? 'border-terracotta bg-espresso text-white shadow-sm'
                          : 'border-sand bg-cream/60 hover:border-terracotta/60 text-espresso'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold truncate">{tab.label}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                          style={{ background: dotColor }}
                        />
                      </div>
                      <div
                        className={`text-[9px] font-mono mt-0.5 truncate ${
                          isActive ? 'text-amber-100' : 'text-taupe'
                        }`}
                      >
                        {tab.sub} • {meta.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div
                className={`grid grid-cols-4 gap-1.5 ${
                  isNozzleLocked ? 'opacity-55 pointer-events-none select-none' : ''
                }`}
                aria-disabled={isNozzleLocked}
              >
                {BORDER_STYLES.map((b) => {
                  const active = (isNozzleLocked ? 'shell' : state[activeLayerMeta.key]) === b.id;
                  const thumbColor =
                    activeLayerMeta.zoneId === 'middle'
                      ? effectiveMiddleColor
                      : state.zones[activeLayerMeta.zoneId];
                  return (
                    <button
                      key={b.id}
                      type="button"
                      disabled={isNozzleLocked}
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          [activeLayerMeta.key]: b.id,
                        }))
                      }
                      className={`p-1 rounded-xl text-center transition flex flex-col items-center ${
                        active
                          ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso shadow-sm'
                          : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                      }`}
                    >
                      <BorderStyleThumbnail style={b.id} color={thumbColor} />
                      <div className="text-[10px] font-bold leading-tight truncate w-full">
                        {b.name}
                      </div>
                      <div className="text-[8px] text-taupe font-mono mt-0.5 truncate w-full">
                        {b.nozzle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2.5 border-t border-sand/80 space-y-2">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                  Zone Colours
                </span>
                <button
                  type="button"
                  onClick={onApplySingleColorPreset}
                  className="px-2 py-1 rounded-lg border border-sand bg-porcelain hover:border-terracotta hover:bg-terracotta-soft/40 text-[10px] font-semibold text-espresso transition"
                >
                  {isStyleASingle
                    ? `Paint Grouped (${state.activeColorName})`
                    : `Paint All (${state.activeColorName})`}
                </button>
              </div>

              {isStyleASingle ? (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => onPaintZone('crown')}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border-2 border-terracotta/50 bg-terracotta-soft/35 hover:border-terracotta transition text-left"
                  >
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold text-espresso">
                        Crown + Rim + Bottom
                      </span>
                      <span className="block text-[9px] text-taupe">
                        Grouped &amp; auto-tints Cake Base
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono text-espresso font-semibold">
                        {getColorName(state.zones.crown)}
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20"
                        style={{ background: state.zones.crown }}
                      />
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span>Auto Pale</span>
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                        style={{ background: effectiveBaseColor }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span>Mid &amp; Swags</span>
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                        style={{ background: WHITE_HEX }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => onPaintZone(z.id)}
                      title={`Click to paint ${z.label} with ${state.activeColorName}`}
                      className="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-xl border border-sand bg-porcelain/70 hover:border-terracotta transition text-left"
                    >
                      <span className="text-[11px] font-semibold text-espresso truncate">
                        {z.label}
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                        style={{ background: state.zones[z.id] }}
                      />
                    </button>
                  ))}
                </div>
              )}

              {isStyleAMulti ? (
                <p className="text-[10px] px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                  1st colour included; each extra colour adds{' '}
                  <strong>+HK${STYLE_A_EXTRA_COLOR_PRICE}</strong> (now{' '}
                  <strong>+HK${extraColorCost}</strong>).
                </p>
              ) : !isStyleASingle && isMultiColor ? (
                <p className="text-[10px] px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                  Multi-color custom design — inquire Twenty Nine Cake Studio for a quote.
                </p>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {/* STEP 4 */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0">
        <button
          type="button"
          aria-expanded={activeStep === 4}
          onClick={() => toggleStep(4)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
            activeStep === 4 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-serif text-sm sm:text-base font-bold text-espresso truncate">
              Step 4. Burn Away Top &amp; Reveal
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold text-taupe truncate max-w-[110px]">
              {step4SummaryBadge}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-taupe transition-transform duration-200 ${
                activeStep === 4 ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {activeStep === 4 && (
          <div className="p-3.5 space-y-4">
            <div className="space-y-2.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-taupe">
                Top Wafer Paper Layer
              </span>

              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-cream border border-sand/80">
                {[
                  { id: 'calendar', label: 'Calendar' },
                  { id: 'message', label: 'Message' },
                  { id: 'photo', label: 'Photo' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, topMode: tab.id }))}
                    className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold transition ${
                      state.topMode === tab.id
                        ? 'bg-espresso text-white shadow-sm'
                        : 'text-taupe hover:text-espresso'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {state.topMode === 'calendar' && (
                <div className="p-3 rounded-xl bg-porcelain border border-sand space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-espresso mb-1">
                      Quick Date Picker
                    </label>
                    <input
                      type="date"
                      min="2024-01-01"
                      max="2030-12-31"
                      value={toIsoDate(
                        state.calendar.year,
                        state.calendar.month,
                        state.calendar.day
                      )}
                      onChange={(e) => onQuickDateChange(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-mono text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>

                  <div className="grid grid-cols-12 gap-1.5">
                    <div className="col-span-5">
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        Month
                      </label>
                      <select
                        value={state.calendar.month}
                        onChange={(e) => onUpdateCalendar({ month: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {MONTH_NAMES.map((m, idx) => (
                          <option key={m} value={idx}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-4">
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        Year
                      </label>
                      <select
                        value={state.calendar.year}
                        onChange={(e) => onUpdateCalendar({ year: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-mono font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-3">
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        Day
                      </label>
                      <select
                        value={state.calendar.day}
                        onChange={(e) => onUpdateCalendar({ day: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-mono font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {Array.from({ length: daysInSelectedMonth }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-sand/70 space-y-2">
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span className="text-[11px] font-semibold text-espresso inline-flex items-center gap-1">
                        <span className="text-rose-500">♡</span> Heart on special date
                      </span>
                      <input
                        type="checkbox"
                        checked={state.calendar.heartEnabled}
                        onChange={(e) => onUpdateCalendar({ heartEnabled: e.target.checked })}
                        className="w-3.5 h-3.5 rounded accent-terracotta"
                      />
                    </label>
                    <div
                      className={`space-y-1 ${
                        state.calendar.heartEnabled ? '' : 'opacity-40 pointer-events-none'
                      }`}
                    >
                      <span className="block text-[10px] text-taupe font-medium">Heart Colour</span>
                      <MiniColorControl
                        swatches={HEART_SWATCHES}
                        value={state.calendar.heartColor}
                        onChange={(heartColor) => onUpdateCalendar({ heartColor })}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-sand/70 space-y-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        Calendar Heading Font
                      </label>
                      <select
                        value={state.calendar.font}
                        onChange={(e) => onUpdateCalendar({ font: e.target.value })}
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {CURATED_FONTS.map((f) => (
                          <option key={f.name} value={f.name}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <span className="block text-[10px] text-taupe font-medium">
                        Calendar Text Colour
                      </span>
                      <MiniColorControl
                        swatches={TEXT_SWATCHES}
                        value={state.calendar.color}
                        onChange={(color) => onUpdateCalendar({ color })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {state.topMode === 'message' && (
                <div className="p-3 rounded-xl bg-porcelain border border-sand space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-espresso mb-1">
                      Top Wafer Message (Multi-line)
                    </label>
                    <textarea
                      rows={2}
                      value={state.topMsg.text}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          topMsg: { ...prev.topMsg, text: e.target.value },
                        }))
                      }
                      placeholder="Make a Wish!"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        Message Font
                      </label>
                      <select
                        value={state.topMsg.font}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            topMsg: { ...prev.topMsg, font: e.target.value },
                          }))
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {CURATED_FONTS.map((f) => (
                          <option key={f.name} value={f.name}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-taupe">
                          Size
                        </label>
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          {state.topMsg.size}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="11"
                        max="28"
                        value={state.topMsg.size}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            topMsg: { ...prev.topMsg, size: Number(e.target.value) },
                          }))
                        }
                        className="w-full h-1.5 mt-1 cursor-pointer accent-terracotta"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[10px] text-taupe font-medium">Text Colour</span>
                    <MiniColorControl
                      swatches={TEXT_SWATCHES}
                      value={state.topMsg.color}
                      onChange={(color) =>
                        setState((prev) => ({
                          ...prev,
                          topMsg: { ...prev.topMsg, color },
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              {state.topMode === 'photo' && (
                <div className="p-3 rounded-xl bg-porcelain border border-sand space-y-2">
                  <p className="text-[10px] text-taupe leading-snug">
                    Upload a custom photo for the top burn-away wafer paper (clipped inside the piping border).
                  </p>
                  <div className="flex items-center gap-1.5">
                    <label className="flex-1 text-center px-2.5 py-2 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-[11px] font-semibold text-espresso cursor-pointer transition truncate">
                      <span>{state.topImageName || 'Choose Top Photo…'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onPhotoUpload('top', f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {state.topImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setState((prev) => ({ ...prev, topImage: null, topImageName: '' }))
                        }
                        className="px-2.5 py-2 rounded-xl border border-sand bg-white text-[11px] font-semibold text-taupe hover:text-red-600 transition"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-sand">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                  Hidden Reveal Layer
                </span>
                <span className="text-[10px] text-terracotta font-semibold">
                  Shown when burned 🔥
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-cream border border-sand/80">
                {[
                  { id: 'message', label: 'Reveal Message' },
                  { id: 'photo', label: 'Reveal Photo' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, revealMode: tab.id }))}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition ${
                      state.revealMode === tab.id
                        ? 'bg-espresso text-white shadow-sm'
                        : 'text-taupe hover:text-espresso'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {state.revealMode === 'message' ? (
                <div className="p-3 rounded-xl bg-[#F9E6EB]/45 border border-sand space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-espresso mb-1">
                      Hidden Reveal Message
                    </label>
                    <textarea
                      rows={2}
                      value={state.revealMsg.text}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          revealMsg: { ...prev.revealMsg, text: e.target.value },
                        }))
                      }
                      placeholder="Happy Birthday!"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        Reveal Font
                      </label>
                      <select
                        value={state.revealMsg.font}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            revealMsg: { ...prev.revealMsg, font: e.target.value },
                          }))
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {CURATED_FONTS.map((f) => (
                          <option key={f.name} value={f.name}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-taupe">
                          Size
                        </label>
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          {state.revealMsg.size}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="11"
                        max="28"
                        value={state.revealMsg.size}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            revealMsg: { ...prev.revealMsg, size: Number(e.target.value) },
                          }))
                        }
                        className="w-full h-1.5 mt-1 cursor-pointer accent-terracotta"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[10px] text-taupe font-medium">
                      Reveal Text Colour
                    </span>
                    <MiniColorControl
                      swatches={TEXT_SWATCHES}
                      value={state.revealMsg.color}
                      onChange={(color) =>
                        setState((prev) => ({
                          ...prev,
                          revealMsg: { ...prev.revealMsg, color },
                        }))
                      }
                    />
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#F9E6EB]/45 border border-sand space-y-2">
                  <p className="text-[10px] text-taupe leading-snug">
                    Upload the hidden surprise photo revealed after the top paper burns away.
                  </p>
                  <div className="flex items-center gap-1.5">
                    <label className="flex-1 text-center px-2.5 py-2 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-[11px] font-semibold text-espresso cursor-pointer transition truncate">
                      <span>{state.revealImageName || 'Choose Reveal Photo…'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onPhotoUpload('reveal', f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {state.revealImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            revealImage: null,
                            revealImageName: '',
                          }))
                        }
                        className="px-2.5 py-2 rounded-xl border border-sand bg-white text-[11px] font-semibold text-taupe hover:text-red-600 transition"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
