import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  FLAVOURS,
  FLOWER_DOUBLE_PRICE,
  FLOWER_SINGLE_PRICE,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
} from '../constants/cakeOptions.js';
import { getText, TRANSLATIONS } from '../i18n/translations.js';
import { getColorName } from '../utils/colorAndFormat.js';

const SIMPLIFIED_SWATCH_LABELS = {
  '#ffffff': { en: 'White', zh: '白色' },
  '#f7c8d6': { en: 'Pink', zh: '粉紅' },
  '#fce9a8': { en: 'Yellow', zh: '黃色' },
  '#bfddf0': { en: 'Light Blue', zh: '淺藍' },
  '#d8c2e8': { en: 'Lilac', zh: '粉紫' },
  '#5a463f': { en: 'Brown', zh: '啡色' },
  '#2b2623': { en: 'Black', zh: '黑色' },
  '#e05a73': { en: 'Rose', zh: '玫瑰紅' },
  '#e88da1': { en: 'Blush', zh: '胭脂粉' },
  '#7fa8d9': { en: 'Sky Blue', zh: '天藍' },
  '#a87cc9': { en: 'Purple', zh: '紫色' },
  '#c86d51': { en: 'Terracotta', zh: '陶土色' },
};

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
  const lower = safeHex.toLowerCase();
  const preset = SIMPLIFIED_SWATCH_LABELS[lower];
  if (preset) {
    return lang === 'zh-HK' ? preset.zh : preset.en;
  }
  const rawFallback = toSafeText(fallbackName) || getColorName(safeHex) || '';
  const parts = rawFallback.trim().split(/\s+/).filter(Boolean);
  return parts[parts.length - 1] || '';
}

function getLabelWithFallback(lang, key, fallbackEn, fallbackZh) {
  const val = toSafeText(getText(lang, key));
  if (val && val !== key) return val;
  return lang === 'zh-HK' ? fallbackZh : fallbackEn;
}

export default function StepsAccordion({
  state,
  setState,
  pricing,
  activeFlavour,
  isHeart = false,
  isRoundA,
  isStyleASingle,
  isStyleAMulti,
  isHeartSingle = false,
  isHeartMulti = false,
  tintedColors,
  extraColorCount,
  extraColorCost,
  activeAddonOption,
  onSelectAddonOption,
  onShapeChange,
  onPipingPreset,
  onStyleAColorOption,
  onHeartColorOption,
  onStep4OpenChange,
  lang = 'en',
}) {
  const [activeStep, setActiveStep] = useState(1);

  const toggleStep = (stepNum) => {
    setActiveStep((prev) => {
      const next = prev === stepNum ? null : stepNum;
      onStep4OpenChange?.(next === 4);
      return next;
    });
  };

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
      ? lang === 'zh-HK'
        ? '心形 • 單色'
        : 'Heart • Single'
      : lang === 'zh-HK'
        ? '心形 • 多色'
        : 'Heart • Multi'
    : isStyleASingle
      ? getText(lang, 'step3BadgeStyleASingle')
      : isStyleAMulti
        ? getText(lang, 'step3BadgeStyleAMulti')
        : getText(lang, 'step3BadgeStyleB');
  const step4SummaryBadge = noBurnawayLayer
    ? lang === 'zh-HK'
      ? '無燒紙層'
      : 'No Burnaway'
    : state.topMode === 'calendar'
      ? `${monthNames[state.calendar.month]} ${state.calendar.day}`
      : state.topMode === 'message'
        ? getText(lang, 'tabMessage')
        : getText(lang, 'tabPhoto');
  const step5SummaryBadge =
    pricing.addonLabels.length > 0
      ? `+HK$${(pricing.total - pricing.basePrice - extraColorCost).toLocaleString()}`
      : lang === 'zh-HK'
        ? '無附加'
        : 'None';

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

  const handleAddonClick = (addonKey, isToggleAddon = false) => {
    onSelectAddonOption?.(addonKey);
    if (isToggleAddon) {
      setState((prev) => ({
        ...prev,
        addons: {
          ...prev.addons,
          [addonKey]: !prev.addons?.[addonKey],
        },
      }));
    }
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
      title: getLabelWithFallback(lang, 'flowerAddonTitle', 'Fresh Flowers', '鮮花裝飾'),
      desc: getLabelWithFallback(
        lang,
        'flowerAddonDesc',
        'Single or double-tone floral arrangement',
        '單色或雙色鮮花點綴'
      ),
      isToggle: true,
    },
    {
      key: 'bow',
      enabled: Boolean(state.addons?.bow),
      priceText: '+HK$40',
      title: getLabelWithFallback(lang, 'bowAddonTitle', 'Satin Bow', '絲帶蝴蝶結'),
      desc: getLabelWithFallback(
        lang,
        'bowAddonDesc',
        'Front & side satin ribbon bows',
        '正面及側邊緞帶蝴蝶結'
      ),
      isToggle: true,
    },
    {
      key: 'alphabet',
      enabled: Boolean(state.addons?.alphabet),
      priceText: getLabelWithFallback(lang, 'perLetterPrice', 'HK$12 / letter', '每字 HK$12'),
      title: getLabelWithFallback(lang, 'alphabetAddonTitle', 'Alphabet Letters', '英文字母裝飾'),
      desc: getLabelWithFallback(
        lang,
        'alphabetAddonDesc',
        'Custom message letters on the board',
        '蛋糕盤自訂字母文字'
      ),
      isToggle: true,
    },
    {
      key: 'caramel',
      enabled: Boolean(state.addons?.caramel),
      priceText: '+HK$20',
      title: getLabelWithFallback(lang, 'caramelAddonTitle', 'Caramel', '焦糖'),
      desc: getLabelWithFallback(
        lang,
        'caramelAddonDesc',
        'Sweet caramel layer accent',
        '香滑焦糖風味層次'
      ),
      isToggle: true,
    },
    {
      key: 'ganache',
      enabled: Boolean(state.addons?.ganache),
      priceText: '+HK$20',
      title: getLabelWithFallback(lang, 'ganacheAddonTitle', 'Ganache', '朱古力甘納許'),
      desc: getLabelWithFallback(
        lang,
        'ganacheAddonDesc',
        'Rich chocolate ganache accent',
        '濃郁朱古力甘納許風味'
      ),
      isToggle: true,
    },
  ];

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
              {getText(lang, 'step1Title')}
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
                <span>{getText(lang, 'roundShapeBtn')}</span>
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
                    <p className="text-[10px] text-taupe mt-0.5 capitalize">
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
              {getText(lang, 'step2Title')}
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
              const fName = getText(lang, `flavourNames.${f.id}`) || f.name;
              const fDesc = getText(lang, `flavourDescs.${f.id}`) || f.desc;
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
                      {idx + 1}. {fName}
                    </span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        active ? 'border-terracotta bg-terracotta' : 'border-sand bg-white'
                      }`}
                    >
                      {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-taupe mt-0.5 leading-snug">{fDesc}</p>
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
              {getText(lang, 'step3Title')}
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
          <div className="p-3.5 space-y-3">
            {isHeartShape ? (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-[#F9E6EB]/65 border border-[#C97B8B]/40 flex items-start gap-2">
                  <span className="text-rose-500 text-base leading-none mt-0.5">♥</span>
                  <div>
                    <p className="text-xs font-bold text-espresso">
                      {getText(lang, 'heartSwagsNoticeTitle')}
                    </p>
                    <p className="text-[11px] text-taupe mt-0.5">
                      {getText(lang, 'heartSwagsNoticeDesc')}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                      {lang === 'zh-HK' ? '心形配色方案' : 'Heart Color Option'}
                    </span>
                    {isHeartMulti && (
                      <span className="font-mono text-[10px] font-bold text-terracotta">
                        {getText(lang, 'styleAMultiCountCost', tintedColors.length, extraColorCost)}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onHeartColorOption?.('single')}
                      className={`text-left p-2.5 rounded-xl transition ${
                        isHeartSingle
                          ? 'border-2 border-terracotta bg-terracotta-soft/55'
                          : 'border border-sand bg-porcelain hover:border-terracotta/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-espresso">
                          {getText(lang, 'styleASingleBtn')}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-taupe">
                          {getText(lang, 'includedTag')}
                        </span>
                      </div>
                      <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                        {lang === 'zh-HK'
                          ? '頂冠、邊緣、底邊及下垂飾同色；蛋糕身、中層及上垂飾鎖定白色'
                          : 'Crown, rim, border & lower swag match; body, middle & upper swag locked white'}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onHeartColorOption?.('multi')}
                      className={`text-left p-2.5 rounded-xl transition ${
                        isHeartMulti
                          ? 'border-2 border-terracotta bg-terracotta-soft/55'
                          : 'border border-sand bg-porcelain hover:border-terracotta/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-espresso">
                          {getText(lang, 'styleAMultiBtn')}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          {getText(lang, 'perExtraColorTag', STYLE_A_EXTRA_COLOR_PRICE)}
                        </span>
                      </div>
                      <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                        {lang === 'zh-HK'
                          ? '自由配搭蛋糕身、中層及各邊緣裱花顏色'
                          : 'Paint body & lower swag, middle & upper swag, and each border freely'}
                      </p>
                    </button>
                  </div>

                  {isHeartMulti && (
                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 text-[10px]">
                      <div className="flex items-center gap-1 flex-wrap">
                        {tintedColors.length === 0 ? (
                          <span className="font-mono text-taupe">
                            {getText(lang, 'whiteOnlyTag', STYLE_A_EXTRA_COLOR_PRICE)}
                          </span>
                        ) : (
                          tintedColors.map((hex) => (
                            <span
                              key={hex}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-porcelain border border-sand text-[9px] font-medium text-espresso"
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
              <div className="space-y-2.5">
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
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                        {getText(lang, 'styleAOptionLabel')}
                      </span>
                      {isStyleAMulti && (
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          {getText(lang, 'styleAMultiCountCost', tintedColors.length, extraColorCost)}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onStyleAColorOption('single')}
                        className={`text-left p-2.5 rounded-xl transition ${
                          isStyleASingle
                            ? 'border-2 border-terracotta bg-terracotta-soft/55'
                            : 'border border-sand bg-porcelain hover:border-terracotta/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-espresso">
                            {getText(lang, 'styleASingleBtn')}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-taupe">
                            {getText(lang, 'includedTag')}
                          </span>
                        </div>
                        <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                          {getText(lang, 'styleASingleDesc')}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onStyleAColorOption('multi')}
                        className={`text-left p-2.5 rounded-xl transition ${
                          isStyleAMulti
                            ? 'border-2 border-terracotta bg-terracotta-soft/55'
                            : 'border border-sand bg-porcelain hover:border-terracotta/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-espresso">
                            {getText(lang, 'styleAMultiBtn')}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-terracotta">
                            {getText(lang, 'perExtraColorTag', STYLE_A_EXTRA_COLOR_PRICE)}
                          </span>
                        </div>
                        <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                          {getText(lang, 'styleAMultiDesc')}
                        </p>
                      </button>
                    </div>

                    {isStyleAMulti && (
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 text-[10px]">
                        <div className="flex items-center gap-1 flex-wrap">
                          {tintedColors.length === 0 ? (
                            <span className="font-mono text-taupe">
                              {getText(lang, 'whiteOnlyTag', STYLE_A_EXTRA_COLOR_PRICE)}
                            </span>
                          ) : (
                            tintedColors.map((hex) => (
                              <span
                                key={hex}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-porcelain border border-sand text-[9px] font-medium text-espresso"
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
              <label className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-sand bg-porcelain hover:border-terracotta/50 cursor-pointer transition">
                <span className="text-xs font-semibold text-espresso">
                  {lang === 'zh-HK' ? '不要側邊垂飾' : 'No side swag'}
                </span>
                <input
                  type="checkbox"
                  checked={noSideSwag}
                  onChange={(e) => handleToggleNoSideSwag(e.target.checked)}
                  className="w-4 h-4 rounded accent-terracotta"
                />
              </label>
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
              {getText(lang, 'step4Title')}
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
          <div className="p-3.5 space-y-2.5">
            <label className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-sand bg-porcelain hover:border-terracotta/50 cursor-pointer transition">
              <span className="text-xs font-semibold text-espresso">
                {lang === 'zh-HK' ? '無燒紙層' : 'No Burnaway Layer'}
              </span>
              <input
                type="checkbox"
                checked={noBurnawayLayer}
                onChange={(e) => handleToggleNoBurnawayLayer(e.target.checked)}
                className="w-4 h-4 rounded accent-terracotta"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={noBurnawayLayer}
                onClick={() => handleSelectStep4Layer('top')}
                className={`text-left p-2.5 rounded-xl transition ${
                  noBurnawayLayer
                    ? 'border border-sand bg-porcelain/60 opacity-45 cursor-not-allowed'
                    : activeLayerTab === 'top'
                      ? 'border-2 border-terracotta bg-terracotta-soft/55'
                      : 'border border-sand bg-porcelain hover:border-terracotta/50'
                }`}
              >
                <p className="text-xs font-bold text-espresso">
                  {lang === 'zh-HK' ? '頂層糯米紙' : 'Top Layer'}
                </p>
                <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                  {lang === 'zh-HK' ? '設定表面日曆、文字或圖片' : 'Calendar, message or photo on top'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectStep4Layer('reveal')}
                className={`text-left p-2.5 rounded-xl transition ${
                  activeLayerTab === 'reveal'
                    ? 'border-2 border-terracotta bg-terracotta-soft/55'
                    : 'border border-sand bg-porcelain hover:border-terracotta/50'
                }`}
              >
                <p className="text-xs font-bold text-espresso">
                  {lang === 'zh-HK' ? '底層揭示層' : 'Reveal Layer'}
                </p>
                <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                  {lang === 'zh-HK' ? '設定燒紙後顯現的文字或圖片' : 'Hidden message or photo underneath'}
                </p>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STEP 5 */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0">
        <button
          type="button"
          aria-expanded={activeStep === 5}
          onClick={() => toggleStep(5)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
            activeStep === 5 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-serif text-sm sm:text-base font-bold text-espresso truncate">
              {getLabelWithFallback(lang, 'step5Title', 'Add-ons', '附加選項')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[11px] font-semibold text-terracotta">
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
          <div className="p-3.5 space-y-2">
            {addonCards.map((item) => {
              const isSelectedForPanel = activeAddonOption === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleAddonClick(item.key, item.isToggle)}
                  className={`w-full text-left p-2.5 rounded-xl transition ${
                    item.enabled || isSelectedForPanel
                      ? 'border-2 border-terracotta bg-terracotta-soft/55'
                      : 'border border-sand bg-porcelain hover:border-terracotta/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-espresso">{item.title}</span>
                    <span className="font-mono text-[10px] font-bold text-terracotta shrink-0">
                      {item.priceText}
                    </span>
                  </div>
                  <p className="text-[10px] text-taupe mt-0.5 leading-snug">{item.desc}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
