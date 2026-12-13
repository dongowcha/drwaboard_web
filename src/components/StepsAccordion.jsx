import { useEffect, useState } from 'react';
import { ChevronDown, Lock } from 'lucide-react';
import {
  BUTTERCREAM_PALETTE,
  CURATED_FONTS,
  FLAVOURS,
  HEART_SWATCHES,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
  TEXT_SWATCHES,
  WHITE_HEX,
  ZONES,
} from '../constants/cakeOptions.js';
import { getLocalizedColorName, getText, TRANSLATIONS } from '../i18n/translations.js';
import {
  getColorName,
  getDaysInMonth,
  toIsoDate,
} from '../utils/colorAndFormat.js';
import MiniColorControl from './MiniColorControl.jsx';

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

function getSimpleSwatchName(lang, hex, fallbackName) {
  const lower = String(hex || '').trim().toLowerCase();
  const preset = SIMPLIFIED_SWATCH_LABELS[lower];
  if (preset) {
    return lang === 'zh-HK' ? preset.zh : preset.en;
  }
  const localized = String(getLocalizedColorName(lang, hex, fallbackName || getColorName(hex)) || '');
  const parts = localized.trim().split(/\s+/);
  return parts[parts.length - 1] || localized;
}

export default function StepsAccordion({
  state,
  setState,
  pricing,
  activeFlavour,
  isHeart = false,
  isRoundA,
  isRoundB = false,
  isStyleASingle,
  isStyleAMulti,
  isHeartSingle = false,
  isHeartMulti = false,
  isMultiColor,
  tintedColors,
  extraColorCount,
  extraColorCost,
  effectiveBaseColor,
  effectiveMiddleColor,
  onShapeChange,
  onPipingPreset,
  onStyleAColorOption,
  onHeartColorOption,
  onPaintZone,
  onSelectSwatch,
  onApplySingleColorPreset,
  onUpdateCalendar,
  onQuickDateChange,
  onPhotoUpload,
  lang = 'en',
}) {
  const [activeStep, setActiveStep] = useState(1);
  const [pickerZoneId, setPickerZoneId] = useState(null);

  useEffect(() => {
    if (activeStep !== 3) setPickerZoneId(null);
  }, [activeStep]);

  const toggleStep = (stepNum) => setActiveStep((prev) => (prev === stepNum ? null : stepNum));
  const isHeartShape = isHeart || state.shape === 'heart';
  const isSingleColorMode = isStyleASingle || isHeartSingle;
  const isMultiColorPaidMode = isStyleAMulti || isHeartMulti;
  const noSideSwag = Boolean(state.addons?.noSideSwag);

  const shapeTitle = isHeartShape
    ? getText(lang, 'shapeHeartTitle')
    : getText(lang, 'shapeRoundTitle');
  const daysInSelectedMonth = getDaysInMonth(state.calendar.year, state.calendar.month);
  const monthNames = (TRANSLATIONS[lang] || TRANSLATIONS.en).months;
  const activeColorLabel = state.activeColor
    ? getSimpleSwatchName(lang, state.activeColor, state.activeColorName)
    : lang === 'zh-HK'
      ? '未選顏色'
      : 'None';
  const crownColorLabel = getSimpleSwatchName(
    lang,
    state.zones.crown,
    getColorName(state.zones.crown)
  );

  const getLayerLabel = (zoneId, fallback) => {
    if (isHeartShape && !isHeartSingle) {
      if (zoneId === 'base') {
        return lang === 'zh-HK' ? '蛋糕身及下層垂飾' : 'Body & Lower Swag';
      }
      if (zoneId === 'middle') {
        return lang === 'zh-HK' ? '中層及上層垂飾' : 'Middle & Upper Swag';
      }
    }
    const map = {
      crown: getText(lang, 'layerCrownLabel'),
      middle: getText(lang, 'layerMiddleLabel'),
      rim: getText(lang, 'layerRimLabel'),
      bottom: getText(lang, 'layerBottomLabel'),
      base: getText(lang, 'zoneBase'),
      swags: getText(lang, 'zoneSwags'),
    };
    return map[zoneId] || fallback;
  };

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
  const step4SummaryBadge =
    state.topMode === 'calendar'
      ? `${monthNames[state.calendar.month]} ${state.calendar.day}`
      : state.topMode === 'message'
        ? getText(lang, 'tabMessage')
        : getText(lang, 'tabPhoto');

  const visibleZones = isHeartShape ? ZONES.filter((z) => z.id !== 'swags') : ZONES;

  const handleToggleNoSideSwag = (checked) => {
    setState((prev) => ({
      ...prev,
      addons: {
        ...prev.addons,
        noSideSwag: checked,
      },
    }));
  };

  // Opens the swatch panel right under the clicked zone box without applying any existing color
  const handleZoneBoxClick = (zoneId) => {
    setPickerZoneId((prev) => (prev === zoneId ? null : zoneId));
  };

  // Applies the newly picked swatch to the targeted zone (or deselects if clicking the same swatch)
  const handlePickSwatchForZone = (sw, targetZoneId) => {
    const isSame =
      String(state.activeColor || '').trim().toLowerCase() === sw.hex.trim().toLowerCase();
    const simpleName = getSimpleSwatchName(lang, sw.hex, sw.name);
    onSelectSwatch?.(sw.hex, simpleName);
    if (!isSame && targetZoneId) {
      onPaintZone?.(targetZoneId, sw.hex);
    }
    setPickerZoneId(null);
  };

  // Row-first, then column swatch grid popped out directly beneath the zone box
  const renderPopoutSwatchPicker = (zoneId) => {
    if (!zoneId || pickerZoneId !== zoneId) return null;
    const currentZoneHex =
      zoneId === 'middle' ? effectiveMiddleColor : state.zones[zoneId] || state.activeColor;
    const zoneLabel =
      isSingleColorMode || isRoundB
        ? lang === 'zh-HK'
          ? '群組顏色'
          : 'Grouped Zone'
        : getLayerLabel(zoneId, zoneId);

    return (
      <div className="p-2.5 rounded-xl border border-terracotta/50 bg-cream/95 space-y-2 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-espresso truncate">
            {lang === 'zh-HK' ? `色板 — ${zoneLabel}` : `Swatches — ${zoneLabel}`}
          </span>
          <button
            type="button"
            onClick={() => setPickerZoneId(null)}
            className="text-[10px] font-semibold text-taupe hover:text-espresso shrink-0"
          >
            {lang === 'zh-HK' ? '關閉' : 'Close'}
          </button>
        </div>

        <div className="grid grid-flow-row grid-cols-4 gap-1.5">
          {BUTTERCREAM_PALETTE.map((sw) => {
            const isSelected =
              String(currentZoneHex || '').toLowerCase() === sw.hex.toLowerCase();
            const label = getSimpleSwatchName(lang, sw.hex, sw.name);
            return (
              <button
                key={`zone-pop-${zoneId}-${sw.hex}`}
                type="button"
                title={label}
                aria-label={label}
                onClick={() => handlePickSwatchForZone(sw, zoneId)}
                className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg border text-left transition ${
                  isSelected
                    ? 'border-terracotta bg-white ring-1 ring-terracotta shadow-sm'
                    : 'border-sand/80 bg-white/80 hover:border-terracotta/70 hover:bg-white'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                  style={{ background: sw.hex }}
                />
                <span className="text-[9px] font-medium text-espresso truncate">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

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
          <div className="p-3.5 space-y-3.5">
            {isHeartShape ? (
              <div className="space-y-2">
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

                {/* Heart Single Color / Multi-Color Option */}
                <div className="p-2.5 rounded-xl bg-cream/65 border border-sand space-y-2">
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

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onHeartColorOption?.('single')}
                      className={`text-left p-2 rounded-xl transition ${
                        isHeartSingle
                          ? 'border-2 border-terracotta bg-white shadow-sm'
                          : 'border border-sand bg-porcelain hover:border-terracotta/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold text-espresso">
                          {getText(lang, 'styleASingleBtn')}
                        </span>
                        <span className="font-mono text-[9px] font-bold text-taupe">
                          {getText(lang, 'includedTag')}
                        </span>
                      </div>
                      <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                        {lang === 'zh-HK'
                          ? '頂冠、邊緣、底邊及下垂飾同色（貝殼嘴）；蛋糕身、中層及上垂飾鎖定白色'
                          : 'Crown, rim, border & lower swag match (Shell); body, middle & upper swag locked white'}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onHeartColorOption?.('multi')}
                      className={`text-left p-2 rounded-xl transition ${
                        isHeartMulti
                          ? 'border-2 border-terracotta bg-white shadow-sm'
                          : 'border border-sand bg-porcelain hover:border-terracotta/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold text-espresso">
                          {getText(lang, 'styleAMultiBtn')}
                        </span>
                        <span className="font-mono text-[9px] font-bold text-terracotta">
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
                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-sand/70 text-[10px]">
                      <div className="flex items-center gap-1 flex-wrap">
                        {tintedColors.length === 0 ? (
                          <span className="font-mono text-taupe">
                            {getText(lang, 'whiteOnlyTag', STYLE_A_EXTRA_COLOR_PRICE)}
                          </span>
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
                        {getText(lang, 'styleAOptionLabel')}
                      </span>
                      {isStyleAMulti && (
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          {getText(lang, 'styleAMultiCountCost', tintedColors.length, extraColorCost)}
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
                          <span className="text-[11px] font-bold text-espresso">
                            {getText(lang, 'styleASingleBtn')}
                          </span>
                          <span className="font-mono text-[9px] font-bold text-taupe">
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
                        className={`text-left p-2 rounded-xl transition ${
                          isStyleAMulti
                            ? 'border-2 border-terracotta bg-white shadow-sm'
                            : 'border border-sand bg-porcelain hover:border-terracotta/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-espresso">
                            {getText(lang, 'styleAMultiBtn')}
                          </span>
                          <span className="font-mono text-[9px] font-bold text-terracotta">
                            {getText(lang, 'perExtraColorTag', STYLE_A_EXTRA_COLOR_PRICE)}
                          </span>
                        </div>
                        <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                          {getText(lang, 'styleAMultiDesc')}
                        </p>
                      </button>
                    </div>

                    {isStyleAMulti && (
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-sand/70 text-[10px]">
                        <div className="flex items-center gap-1 flex-wrap">
                          {tintedColors.length === 0 ? (
                            <span className="font-mono text-taupe">
                              {getText(lang, 'whiteOnlyTag', STYLE_A_EXTRA_COLOR_PRICE)}
                            </span>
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
              <label className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-sand bg-porcelain/70 hover:border-terracotta/60 cursor-pointer transition">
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

            <div className="pt-2.5 border-t border-sand/80 space-y-2">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                  {getText(lang, 'zoneColoursLabel')}
                </span>
                <button
                  type="button"
                  onClick={onApplySingleColorPreset}
                  className="px-2 py-1 rounded-lg border border-sand bg-porcelain hover:border-terracotta hover:bg-terracotta-soft/40 text-[10px] font-semibold text-espresso transition"
                >
                  {isSingleColorMode || isRoundB
                    ? getText(lang, 'paintGroupedBtn', activeColorLabel)
                    : getText(lang, 'paintAllBtn', activeColorLabel)}
                </button>
              </div>

              {isSingleColorMode ? (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleZoneBoxClick('crown')}
                    aria-expanded={pickerZoneId === 'crown'}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border-2 transition text-left ${
                      pickerZoneId === 'crown'
                        ? 'border-terracotta bg-terracotta-soft/50'
                        : 'border-terracotta/50 bg-terracotta-soft/35 hover:border-terracotta'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold text-espresso">
                        {isHeartSingle
                          ? lang === 'zh-HK'
                            ? '群組顏色（頂冠／邊緣／底邊及下垂飾）'
                            : 'Grouped Color (Crown, Rim, Border & Lower Swag)'
                          : getText(lang, 'groupedZonesTitle')}
                      </span>
                      <span className="block text-[9px] text-taupe">
                        {lang === 'zh-HK'
                          ? '點選以開啟色板並套用顏色'
                          : 'Tap box to open swatch panel below'}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/80 border border-sand shrink-0">
                      <span className="text-[10px] font-mono text-espresso font-semibold">
                        {crownColorLabel}
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20"
                        style={{ background: state.zones.crown }}
                      />
                    </span>
                  </button>

                  {renderPopoutSwatchPicker('crown')}

                  {isHeartSingle ? (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-taupe truncate">
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">
                          {lang === 'zh-HK'
                            ? '蛋糕身、中層唧花及上層垂飾（白色）'
                            : 'Cake Body, Middle Piping & Upper Swag (White)'}
                        </span>
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                        style={{ background: WHITE_HEX }}
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                          <Lock className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{getText(lang, 'autoPaleLabel')}</span>
                        </span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                          style={{ background: effectiveBaseColor }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                          <Lock className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{getText(lang, 'midAndSwagsLabel')}</span>
                        </span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                          style={{ background: WHITE_HEX }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : isRoundB ? (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleZoneBoxClick('crown')}
                    aria-expanded={pickerZoneId === 'crown'}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border-2 transition text-left ${
                      pickerZoneId === 'crown'
                        ? 'border-terracotta bg-terracotta-soft/50'
                        : 'border-terracotta/50 bg-terracotta-soft/35 hover:border-terracotta'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold text-espresso">
                        {lang === 'zh-HK'
                          ? '群組唧花（頂冠／邊緣／底邊及垂線）'
                          : 'Grouped Piping (Crown, Rim, Border & Strings)'}
                      </span>
                      <span className="block text-[9px] text-taupe">
                        {lang === 'zh-HK'
                          ? '點選以開啟色板並套用顏色'
                          : 'Tap box to open swatch panel below'}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/80 border border-sand shrink-0">
                      <span className="text-[10px] font-mono text-espresso font-semibold">
                        {crownColorLabel}
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20"
                        style={{ background: state.zones.crown }}
                      />
                    </span>
                  </button>

                  {renderPopoutSwatchPicker('crown')}

                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">
                          {lang === 'zh-HK'
                            ? '蛋糕身／上垂飾／貝殼／珍珠'
                            : 'Body, Swag, Shells & Pearls'}
                        </span>
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                        style={{ background: WHITE_HEX }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">
                          {lang === 'zh-HK' ? '中層唧花（白色）' : 'Middle (White)'}
                        </span>
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                        style={{ background: WHITE_HEX }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    {visibleZones.map((z) => {
                      const zLabel = getLayerLabel(z.id, z.label);
                      const zoneHex =
                        z.id === 'middle' ? effectiveMiddleColor : state.zones[z.id];
                      const isOpen = pickerZoneId === z.id;
                      const swatchText = getSimpleSwatchName(lang, zoneHex, getColorName(zoneHex));
                      return (
                        <div key={z.id} className="space-y-1.5">
                          <button
                            type="button"
                            onClick={() => handleZoneBoxClick(z.id)}
                            aria-expanded={isOpen}
                            className={`w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-xl border transition text-left ${
                              isOpen
                                ? 'border-terracotta bg-terracotta-soft/40'
                                : 'border-sand bg-porcelain/70 hover:border-terracotta'
                            }`}
                          >
                            <span className="text-[11px] font-semibold text-espresso truncate">
                              {zLabel}
                            </span>
                            <span className="inline-flex items-center gap-1 shrink-0">
                              <span className="text-[9px] font-mono text-taupe truncate max-w-[44px]">
                                {swatchText}
                              </span>
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-espresso/25 shrink-0"
                                style={{ background: zoneHex }}
                              />
                            </span>
                          </button>
                          {renderPopoutSwatchPicker(z.id)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {isMultiColorPaidMode ? (
                <p className="text-[10px] px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                  {getText(lang, 'styleAMultiPricingNote', {
                    price: STYLE_A_EXTRA_COLOR_PRICE,
                    cost: extraColorCost,
                  })}
                </p>
              ) : !isSingleColorMode && !isRoundB && isMultiColor ? (
                <p className="text-[10px] px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                  {getText(lang, 'multiColorInquireNote')}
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
          <div className="p-3.5 space-y-4">
            <div className="space-y-2.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-taupe">
                {getText(lang, 'topWaferLayerLabel')}
              </span>

              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-cream border border-sand/80">
                {[
                  { id: 'calendar', label: getText(lang, 'tabCalendar') },
                  { id: 'message', label: getText(lang, 'tabMessage') },
                  { id: 'photo', label: getText(lang, 'tabPhoto') },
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
                      {getText(lang, 'quickDatePicker')}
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
                        {getText(lang, 'monthLabel')}
                      </label>
                      <select
                        value={state.calendar.month}
                        onChange={(e) => onUpdateCalendar({ month: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {monthNames.map((m, idx) => (
                          <option key={m} value={idx}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-4">
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'yearLabel')}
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
                        {getText(lang, 'dayLabel')}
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
                        <span className="text-rose-500">♡</span> {getText(lang, 'heartOnDateLabel')}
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
                      <span className="block text-[10px] text-taupe font-medium">
                        {getText(lang, 'heartColorLabel')}
                      </span>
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
                        {getText(lang, 'calendarFontLabel')}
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
                        {getText(lang, 'calendarTextColorLabel')}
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
                      {getText(lang, 'topMessageLabel')}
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
                      placeholder={getText(lang, 'topMessagePlaceholder')}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'messageFontLabel')}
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
                          {getText(lang, 'sizeLabel')}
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
                    <span className="block text-[10px] text-taupe font-medium">
                      {getText(lang, 'textColorLabel')}
                    </span>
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
                    {getText(lang, 'topPhotoHint')}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <label className="flex-1 text-center px-2.5 py-2 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-[11px] font-semibold text-espresso cursor-pointer transition truncate">
                      <span>{state.topImageName || getText(lang, 'chooseTopPhotoBtn')}</span>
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
                        {getText(lang, 'removeBtn')}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-sand">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                  {getText(lang, 'revealLayerLabel')}
                </span>
                <span className="text-[10px] text-terracotta font-semibold">
                  {getText(lang, 'revealShownBadge')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-cream border border-sand/80">
                {[
                  { id: 'message', label: getText(lang, 'tabRevealMessage') },
                  { id: 'photo', label: getText(lang, 'tabRevealPhoto') },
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
                      {getText(lang, 'revealMessageLabel')}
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
                      placeholder={getText(lang, 'revealMessagePlaceholder')}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'revealFontLabel')}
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
                          {getText(lang, 'sizeLabel')}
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
                      {getText(lang, 'revealTextColorLabel')}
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
                    {getText(lang, 'revealPhotoHint')}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <label className="flex-1 text-center px-2.5 py-2 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-[11px] font-semibold text-espresso cursor-pointer transition truncate">
                      <span>{state.revealImageName || getText(lang, 'chooseRevealPhotoBtn')}</span>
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
                        {getText(lang, 'removeBtn')}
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
