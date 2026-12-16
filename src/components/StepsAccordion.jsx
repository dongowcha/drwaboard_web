import { ChevronDown } from 'lucide-react';
import {
  FLAVOURS,
  FLOWER_DOUBLE_PRICE,
  FLOWER_SINGLE_PRICE,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
} from '../constants/cakeOptions.js';
import { getLocalizedColorName, getText, TRANSLATIONS } from '../i18n/translations.js';
import { getColorName } from '../utils/colorAndFormat.js';
import AddonOptionDetails from './AddonOptionDetails.jsx';
import ExtrasPicker from './ExtrasPicker.jsx';

function toSafeText(val) {
  if (val == null) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (typeof val === 'object') {
    return toSafeText(val.name ?? val.label ?? val.title ?? val.text ?? '');
  }
  return '';
}

function getSimpleSwatchName(lang, hex, fallbackName) {
  const safeHex = toSafeText(hex).trim();
  if (!safeHex) return '';
  return getLocalizedColorName(lang, safeHex, toSafeText(fallbackName) || getColorName(safeHex));
}

export default function StepsAccordion({
  state,
  setState,
  pricing,
  activeFlavour,
  activeStep = 1,
  onStepChange,
  isHeart = false,
  isRoundA,
  isStyleASingle,
  isStyleAMulti,
  isHeartSingle = false,
  isHeartMulti = false,
  tintedColors,
  extraColorCount,
  extraColorCost,
  onShapeChange,
  onPipingPreset,
  onStyleAColorOption,
  onHeartColorOption,
  lang = 'en',
}) {
  const toggleStep = (stepNum) => {
    // On mobile the progress bar drives steps, so a step header never collapses to nothing.
    if (window.matchMedia('(max-width: 639px)').matches) {
      onStepChange?.(stepNum);
      return;
    }
    onStepChange?.((prev) => (prev === stepNum ? null : stepNum));
  };
  const cardClass = (stepNum) =>
    `bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0 ${
      activeStep === stepNum ? '' : 'hidden sm:block'
    }`;

  const isHeartShape = isHeart || state.shape === 'heart';
  const noSideSwag = Boolean(state.addons?.noSideSwag);
  const noBurnawayLayer = Boolean(state.addons?.noBurnawayLayer);
  const activeLayerTab = noBurnawayLayer ? 'reveal' : state.step4LayerTab || 'top';

  const shapeTitle = isHeartShape
    ? getText(lang, 'shapeHeartTitle')
    : getText(lang, 'shapeRoundTitle');
  const rawMonths = (TRANSLATIONS[lang] || TRANSLATIONS.en)?.months;
  const monthNames = Array.isArray(rawMonths)
    ? rawMonths.map((m, idx) => toSafeText(m) || String(idx + 1))
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const flavourDisplayName = getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;

  const step1SummaryBadge = `${shapeTitle} ${state.size} • HK$${pricing.basePrice.toLocaleString()}`;
  const step2SummaryBadge = flavourDisplayName;
  const step3SummaryBadge = isHeartShape
    ? isHeartSingle
      ? getText(lang, 'step3BadgeHeartSingle')
      : getText(lang, 'step3BadgeHeartMulti')
    : isStyleASingle
      ? getText(lang, 'step3BadgeStyleASingle')
      : isStyleAMulti
        ? getText(lang, 'step3BadgeStyleAMulti')
        : getText(lang, 'step3BadgeStyleB');
  const step4SummaryBadge = noBurnawayLayer
    ? getText(lang, 'noBurnawayShortBadge')
    : state.topMode === 'calendar'
      ? `${monthNames[state.calendar.month]} ${state.calendar.day}`
      : state.topMode === 'message'
        ? getText(lang, 'tabMessage')
        : getText(lang, 'tabPhoto');
  const hasAnyStep5Addon = Boolean(
    state.addons?.flower ||
      state.addons?.bow ||
      state.addons?.alphabet ||
      state.addons?.caramel ||
      state.addons?.ganache
  );
  const step5AddonsCost = Math.max(0, pricing.total - pricing.basePrice - extraColorCost);
  const step5SummaryBadge = hasAnyStep5Addon
    ? `+HK$${step5AddonsCost.toLocaleString()}`
    : getText(lang, 'step5NoneBadge');

  const handleToggleNoSideSwag = (checked) => {
    setState((prev) => ({
      ...prev,
      addons: {
        ...prev.addons,
        noSideSwag: checked,
      },
    }));
  };

  const handleToggleNoBurnawayLayer = (checked) => {
    setState((prev) => ({
      ...prev,
      step4LayerTab: checked ? 'reveal' : prev.step4LayerTab || 'top',
      addons: {
        ...prev.addons,
        noBurnawayLayer: checked,
      },
    }));
  };

  const handleSelectStep4Layer = (layerTab) => {
    if (layerTab === 'top' && noBurnawayLayer) return;
    setState((prev) => ({
      ...prev,
      step4LayerTab: layerTab,
    }));
  };

  const handleToggleAddon = (addonKey, checked) => {
    setState((prev) => ({
      ...prev,
      addons: {
        ...prev.addons,
        [addonKey]: checked,
      },
    }));
  };

  const flowerPriceLabel =
    state.addons?.flowerColorMode === 'double'
      ? `+HK$${FLOWER_DOUBLE_PRICE}`
      : `+HK$${FLOWER_SINGLE_PRICE}`;

  const addonCards = [
    {
      key: 'flower',
      enabled: Boolean(state.addons?.flower),
      priceText: flowerPriceLabel,
      title: getText(lang, 'flowerAddonTitle'),
      desc: getText(lang, 'flowerAddonDesc'),
    },
    {
      key: 'bow',
      enabled: Boolean(state.addons?.bow),
      priceText: '+HK$40',
      title: getText(lang, 'bowAddonTitle'),
      desc: getText(lang, 'bowAddonDesc'),
    },
    {
      key: 'alphabet',
      enabled: Boolean(state.addons?.alphabet),
      priceText: getText(lang, 'perLetterPrice'),
      title: getText(lang, 'alphabetAddonTitle'),
      desc: getText(lang, 'alphabetAddonDesc'),
    },
    {
      key: 'caramel',
      enabled: Boolean(state.addons?.caramel),
      priceText: '+HK$20',
      title: getText(lang, 'caramelAddonTitle'),
      desc: getText(lang, 'caramelAddonDesc'),
    },
    {
      key: 'ganache',
      enabled: Boolean(state.addons?.ganache),
      priceText: '+HK$20',
      title: getText(lang, 'ganacheAddonTitle'),
      desc: getText(lang, 'ganacheAddonDesc'),
    },
  ];

  return (
    <aside className="order-2 xl:order-1 flex flex-col gap-2 xl:h-full xl:min-h-0 xl:overflow-y-auto xl:pr-0.5">
      {/* STEP 1 */}
      <div className={cardClass(1)}>
        <button
          type="button"
          aria-expanded={activeStep === 1}
          onClick={() => toggleStep(1)}
          className={`w-full min-h-[32px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 flex items-center justify-between gap-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-terracotta ${
            activeStep === 1 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-sm xl:text-[11px] font-bold text-espresso leading-snug">
              {getText(lang, 'step1Title')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[8.5px] font-semibold text-terracotta px-2 py-0.5 rounded-full bg-terracotta-soft/40 border border-terracotta/20 whitespace-nowrap">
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
          <div className="p-2.5 sm:p-3.5 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onShapeChange('round')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-semibold text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                  state.shape === 'round'
                    ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso'
                    : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-amber-400 border border-amber-500/40 inline-block" />
                <span>{getText(lang, 'roundShapeBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => onShapeChange('heart')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-semibold text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                  state.shape === 'heart'
                    ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso'
                    : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                }`}
              >
                <span className="text-rose-400 text-sm leading-none">♥</span>
                <span>{getText(lang, 'heartShapeBtn')}</span>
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
                    className={`text-left p-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                      active
                        ? 'border-2 border-terracotta bg-terracotta-soft/55'
                        : 'border border-sand bg-porcelain hover:border-terracotta/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-sm font-bold text-espresso">{s.label}</span>
                      <span className="font-mono text-[9.5px] font-bold text-terracotta">
                        HK${s.price.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[8px] text-taupe mt-0.5 capitalize">
                      {getText(lang, 'servesLabel', s.serves)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* STEP 2 */}
      <div className={cardClass(2)}>
        <button
          type="button"
          aria-expanded={activeStep === 2}
          onClick={() => toggleStep(2)}
          className={`w-full min-h-[32px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 flex items-center justify-between gap-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-terracotta ${
            activeStep === 2 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-sm xl:text-[11px] font-bold text-espresso leading-snug">
              {getText(lang, 'step2Title')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[8.5px] font-semibold text-taupe px-2 py-0.5 rounded-full bg-porcelain border border-sand/80 truncate max-w-[116px]">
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
          <div className="p-2.5 sm:p-3.5 space-y-2">
            {FLAVOURS.map((f, idx) => {
              const active = f.id === state.flavour;
              const fName = getText(lang, `flavourNames.${f.id}`) || f.name;
              const fDesc = getText(lang, `flavourDescs.${f.id}`) || f.desc;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, flavour: f.id }))}
                  className={`w-full text-left p-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                    active
                      ? 'border-2 border-terracotta bg-terracotta-soft/55'
                      : 'border border-sand bg-porcelain hover:border-terracotta/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-espresso">
                      {idx + 1}. {fName}
                      {f.surcharge ? (
                        <span className="ml-1.5 font-mono text-[8px] text-terracotta">+HK${f.surcharge}</span>
                      ) : null}
                    </span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        active ? 'border-terracotta bg-terracotta' : 'border-sand bg-white'
                      }`}
                    >
                      {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-taupe mt-0.5 leading-snug">{fDesc}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* STEP 3 */}
      <div className={cardClass(3)}>
        <button
          type="button"
          aria-expanded={activeStep === 3}
          onClick={() => toggleStep(3)}
          className={`w-full min-h-[32px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 flex items-center justify-between gap-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-terracotta ${
            activeStep === 3 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-sm xl:text-[11px] font-bold text-espresso leading-snug">
              {getText(lang, 'step3Title')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[8.5px] font-semibold text-taupe px-2 py-0.5 rounded-full bg-porcelain border border-sand/80 truncate max-w-[116px]">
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
          <div className="p-2.5 sm:p-3.5 space-y-2">
            {isHeartShape ? (
              <div className="space-y-2">
                <div className="p-2 rounded-xl bg-[#F9E6EB]/65 border border-[#C97B8B]/40 flex items-start gap-2">
                  <span className="text-rose-500 text-base leading-none mt-0.5">♥</span>
                  <div>
                    <p className="text-xs font-bold text-espresso">
                      {getText(lang, 'heartSwagsNoticeTitle')}
                    </p>
                    <p className="text-[9.5px] text-taupe mt-0.5">
                      {getText(lang, 'heartSwagsNoticeDesc')}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[8px] font-bold uppercase tracking-wider text-taupe">
                      {getText(lang, 'heartColorOptionLabel')}
                    </span>
                    {isHeartMulti && (
                      <span className="font-mono text-[8px] font-bold text-terracotta">
                        {getText(lang, 'styleAMultiCountCost', tintedColors.length, extraColorCost)}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onHeartColorOption?.('single')}
                      className={`text-left p-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                        isHeartSingle
                          ? 'border-2 border-terracotta bg-terracotta-soft/55'
                          : 'border border-sand bg-porcelain hover:border-terracotta/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-espresso">
                          {getText(lang, 'styleASingleBtn')}
                        </span>
                        <span className="font-mono text-[8px] font-bold text-taupe">
                          {getText(lang, 'includedTag')}
                        </span>
                      </div>
                      <p className="text-[8px] text-taupe mt-0.5 leading-snug">
                        {getText(lang, 'heartSingleDesc')}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onHeartColorOption?.('multi')}
                      className={`text-left p-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                        isHeartMulti
                          ? 'border-2 border-terracotta bg-terracotta-soft/55'
                          : 'border border-sand bg-porcelain hover:border-terracotta/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-espresso">
                          {getText(lang, 'styleAMultiBtn')}
                        </span>
                        <span className="font-mono text-[8px] font-bold text-terracotta">
                          {getText(lang, 'perExtraColorTag', STYLE_A_EXTRA_COLOR_PRICE)}
                        </span>
                      </div>
                      <p className="text-[8px] text-taupe mt-0.5 leading-snug">
                        {getText(lang, 'heartMultiDesc')}
                      </p>
                    </button>
                  </div>

                  {isHeartMulti && (
                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 text-[8px]">
                      <div className="flex items-center gap-1 flex-wrap">
                        {tintedColors.length === 0 ? (
                          <span className="font-mono text-taupe">
                            {getText(lang, 'whiteOnlyTag', STYLE_A_EXTRA_COLOR_PRICE)}
                          </span>
                        ) : (
                          tintedColors.map((hex) => (
                            <span
                              key={hex}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-porcelain border border-sand text-[8px] font-medium text-espresso"
                            >
                              <span
                                className="w-2 h-2 rounded-full border border-espresso/20"
                                style={{ background: hex }}
                              />
                              {getSimpleSwatchName(lang, hex, getColorName(hex))}
                            </span>
                          ))
                        )}
                      </div>
                      <span className="font-mono font-bold text-terracotta shrink-0">
                        {extraColorCount > 0
                          ? `+HK$${extraColorCost}`
                          : getText(lang, 'firstColorInclTag')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: 'A',
                      title: getText(lang, 'roundStyleATitle'),
                      desc: getText(lang, 'roundStyleADesc'),
                    },
                    {
                      id: 'B',
                      title: getText(lang, 'roundStyleBTitle'),
                      desc: getText(lang, 'roundStyleBDesc'),
                    },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onPipingPreset(st.id)}
                      className={`text-left p-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                        state.pipingStyle === st.id
                          ? 'border-2 border-terracotta bg-terracotta-soft/55'
                          : 'border border-sand bg-porcelain hover:border-terracotta/50'
                      }`}
                    >
                      <p className="text-xs font-bold text-espresso">{st.title}</p>
                      <p className="text-[8px] text-taupe mt-0.5 leading-snug">{st.desc}</p>
                    </button>
                  ))}
                </div>

                {isRoundA && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[8px] font-bold uppercase tracking-wider text-taupe">
                        {getText(lang, 'styleAOptionLabel')}
                      </span>
                      {isStyleAMulti && (
                        <span className="font-mono text-[8px] font-bold text-terracotta">
                          {getText(lang, 'styleAMultiCountCost', tintedColors.length, extraColorCost)}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onStyleAColorOption('single')}
                        className={`text-left p-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                          isStyleASingle
                            ? 'border-2 border-terracotta bg-terracotta-soft/55'
                            : 'border border-sand bg-porcelain hover:border-terracotta/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-espresso">
                            {getText(lang, 'styleASingleBtn')}
                          </span>
                          <span className="font-mono text-[8px] font-bold text-taupe">
                            {getText(lang, 'includedTag')}
                          </span>
                        </div>
                        <p className="text-[8px] text-taupe mt-0.5 leading-snug">
                          {getText(lang, 'styleASingleDesc')}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onStyleAColorOption('multi')}
                        className={`text-left p-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                          isStyleAMulti
                            ? 'border-2 border-terracotta bg-terracotta-soft/55'
                            : 'border border-sand bg-porcelain hover:border-terracotta/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-espresso">
                            {getText(lang, 'styleAMultiBtn')}
                          </span>
                          <span className="font-mono text-[8px] font-bold text-terracotta">
                            {getText(lang, 'perExtraColorTag', STYLE_A_EXTRA_COLOR_PRICE)}
                          </span>
                        </div>
                        <p className="text-[8px] text-taupe mt-0.5 leading-snug">
                          {getText(lang, 'styleAMultiDesc')}
                        </p>
                      </button>
                    </div>

                    {isStyleAMulti && (
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 text-[8px]">
                        <div className="flex items-center gap-1 flex-wrap">
                          {tintedColors.length === 0 ? (
                            <span className="font-mono text-taupe">
                              {getText(lang, 'whiteOnlyTag', STYLE_A_EXTRA_COLOR_PRICE)}
                            </span>
                          ) : (
                            tintedColors.map((hex) => (
                              <span
                                key={hex}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-porcelain border border-sand text-[8px] font-medium text-espresso"
                              >
                                <span
                                  className="w-2 h-2 rounded-full border border-espresso/20"
                                  style={{ background: hex }}
                                />
                                {getSimpleSwatchName(lang, hex, getColorName(hex))}
                              </span>
                            ))
                          )}
                        </div>
                        <span className="font-mono font-bold text-terracotta shrink-0">
                          {extraColorCount > 0
                            ? `+HK$${extraColorCost}`
                            : getText(lang, 'firstColorInclTag')}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* No side swag checkbox */}
            <div className="pt-2.5 border-t border-sand/80">
              <label className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-sand bg-porcelain hover:border-terracotta/50 cursor-pointer transition focus-within:ring-2 focus-within:ring-terracotta">
                <span className="text-xs font-semibold text-espresso">
                  {getText(lang, 'noSideSwagLabel')}
                </span>
                <input
                  type="checkbox"
                  checked={noSideSwag}
                  onChange={(e) => handleToggleNoSideSwag(e.target.checked)}
                  className="w-4 h-4 rounded accent-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* STEP 4 */}
      <div className={cardClass(4)}>
        <button
          type="button"
          aria-expanded={activeStep === 4}
          onClick={() => toggleStep(4)}
          className={`w-full min-h-[32px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 flex items-center justify-between gap-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-terracotta ${
            activeStep === 4 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-sm xl:text-[11px] font-bold text-espresso leading-snug">
              {getText(lang, 'step4Title')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[8.5px] font-semibold text-taupe px-2 py-0.5 rounded-full bg-porcelain border border-sand/80 truncate max-w-[108px]">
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
          <div className="p-2.5 sm:p-3.5 space-y-2">
            <label className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-sand bg-porcelain hover:border-terracotta/50 cursor-pointer transition focus-within:ring-2 focus-within:ring-terracotta">
              <span className="text-xs font-semibold text-espresso">
                {getText(lang, 'noBurnawayLayerLabel')}
              </span>
              <input
                type="checkbox"
                checked={noBurnawayLayer}
                onChange={(e) => handleToggleNoBurnawayLayer(e.target.checked)}
                className="w-4 h-4 rounded accent-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={noBurnawayLayer}
                onClick={() => handleSelectStep4Layer('top')}
                className={`text-left p-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                  noBurnawayLayer
                    ? 'border border-sand bg-porcelain/60 opacity-45 cursor-not-allowed'
                    : activeLayerTab === 'top'
                      ? 'border-2 border-terracotta bg-terracotta-soft/55'
                      : 'border border-sand bg-porcelain hover:border-terracotta/50'
                }`}
              >
                <p className="text-xs font-bold text-espresso">
                  {getText(lang, 'topLayerCardTitle')}
                </p>
                <p className="text-[8px] text-taupe mt-0.5 leading-snug">
                  {getText(lang, 'topLayerCardDesc')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectStep4Layer('reveal')}
                className={`text-left p-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                  activeLayerTab === 'reveal'
                    ? 'border-2 border-terracotta bg-terracotta-soft/55'
                    : 'border border-sand bg-porcelain hover:border-terracotta/50'
                }`}
              >
                <p className="text-xs font-bold text-espresso">
                  {getText(lang, 'revealLayerCardTitle')}
                </p>
                <p className="text-[8px] text-taupe mt-0.5 leading-snug">
                  {getText(lang, 'revealLayerCardDesc')}
                </p>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STEP 5 */}
      <div className={cardClass(5)}>
        <button
          type="button"
          aria-expanded={activeStep === 5}
          onClick={() => toggleStep(5)}
          className={`w-full min-h-[32px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 flex items-center justify-between gap-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-terracotta ${
            activeStep === 5 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-sm xl:text-[11px] font-bold text-espresso leading-snug">
              {getText(lang, 'step5Title')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[8.5px] font-semibold text-terracotta px-2 py-0.5 rounded-full bg-terracotta-soft/40 border border-terracotta/20 whitespace-nowrap">
              {step5SummaryBadge}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-taupe transition-transform duration-200 ${
                activeStep === 5 ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {activeStep === 5 && (
          <div className="p-2.5 sm:p-3.5 space-y-2">
            <ExtrasPicker extras={state.addons?.extras || []} setState={setState} lang={lang} />
            {addonCards.map((item) => (
              <div key={item.key} className="space-y-1.5">
              <label
                className={`flex items-start gap-2 w-full text-left p-2 rounded-xl cursor-pointer transition focus-within:ring-2 focus-within:ring-terracotta ${
                  item.enabled
                    ? 'border-2 border-terracotta bg-terracotta-soft/55'
                    : 'border border-sand bg-porcelain hover:border-terracotta/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(e) => handleToggleAddon(item.key, e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-terracotta shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-espresso">{item.title}</span>
                    <span className="font-mono text-[8px] font-bold text-terracotta shrink-0">
                      {item.priceText}
                    </span>
                  </div>
                  <p className="text-[8px] text-taupe mt-0.5 leading-snug">{item.desc}</p>
                </div>
              </label>
              {item.enabled && (
                <div className="sm:hidden p-2 rounded-xl bg-porcelain border border-sand">
                  <AddonOptionDetails
                    addonKey={item.key}
                    addons={state.addons}
                    setState={setState}
                    lang={lang}
                  />
                </div>
              )}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}