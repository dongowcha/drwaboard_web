import { Lock } from 'lucide-react';
import {
  BOW_SWATCHES,
  BUTTERCREAM_PALETTE,
  CURATED_FONTS,
  FLOWER_DOUBLE_PRICE,
  FLOWER_SINGLE_PRICE,
  FLOWER_SWATCHES,
  HEART_SWATCHES,
  STYLE_A_EXTRA_COLOR_PRICE,
  TEXT_SWATCHES,
  WHITE_HEX,
  ZONES,
} from '../constants/cakeOptions.js';
import { getLocalizedColorName, getText, TRANSLATIONS } from '../i18n/translations.js';
import { getColorName, getDaysInMonth, toIsoDate } from '../utils/colorAndFormat.js';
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
  const localized = toSafeText(getLocalizedColorName(lang, safeHex, rawFallback)) || rawFallback;
  const parts = localized.trim().split(/\s+/).filter(Boolean);
  return parts[parts.length - 1] || '';
}

export default function SwatchSidebar({
  state,
  setState,
  pricing,
  activeColor,
  onSelectSwatch,
  onPaintZone,
  onApplySingleColorPreset,
  onUpdateCalendar,
  onQuickDateChange,
  onPhotoUpload,
  isStep4Open = false,
  activeAddonOption = null,
  onClearAddonOption,
  isHeart = false,
  isRoundB = false,
  isStyleASingle = false,
  isHeartSingle = false,
  isMultiColorPaidMode = false,
  isMultiColor = false,
  effectiveBaseColor,
  effectiveMiddleColor,
  extraColorCost = 0,
  lang = 'en',
}) {
  const normalizedActive = toSafeText(activeColor).trim().toLowerCase();
  const isHeartShape = isHeart || state?.shape === 'heart';
  const isSingleColorMode = isStyleASingle || isHeartSingle;
  const zones = state?.zones || {};
  const noBurnawayLayer = Boolean(state?.addons?.noBurnawayLayer);
  const selectedLayerTab =
    isStep4Open && (noBurnawayLayer || state?.step4LayerTab === 'reveal') ? 'reveal' : 'top';

  const daysInSelectedMonth = state?.calendar
    ? getDaysInMonth(state.calendar.year, state.calendar.month)
    : 31;
  const rawMonths = (TRANSLATIONS[lang] || TRANSLATIONS.en)?.months;
  const monthNames = Array.isArray(rawMonths)
    ? rawMonths.map((m, idx) => toSafeText(m) || String(idx + 1))
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const activeColorLabel = activeColor
    ? getSimpleSwatchName(lang, activeColor, state?.activeColorName)
    : lang === 'zh-HK'
      ? '未選顏色'
      : 'None';

  const crownColorLabel = getSimpleSwatchName(
    lang,
    zones.crown,
    getColorName(zones.crown)
  );

  const visibleZones = isHeartShape ? ZONES.filter((z) => z.id !== 'swags') : ZONES;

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
    return toSafeText(map[zoneId]) || toSafeText(fallback);
  };

  const handleZoneBoxClick = (zoneId) => {
    if (!activeColor) return;
    onPaintZone?.(zoneId, activeColor);
  };

  if (activeAddonOption && state) {
    const letterCount =
      pricing?.letterCount ??
      toSafeText(state.addons?.alphabetText).replace(/\s+/g, '').length;
    const letterCost = letterCount * 12;

    return (
      <div className="order-3 bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden min-w-0">
        <div className="px-2.5 py-1.5 bg-cream/60 border-b border-sand flex items-center justify-between gap-1 shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-taupe truncate">
            {toSafeText(getText(lang, 'step5Title')) || (lang === 'zh-HK' ? '附加選項' : 'Add-ons')}
          </span>
          <button
            type="button"
            onClick={() => onClearAddonOption?.()}
            className="text-[10px] font-semibold text-terracotta hover:underline shrink-0"
          >
            {lang === 'zh-HK' ? '返回色板' : 'Back to Swatches'}
          </button>
        </div>

        <div className="p-2.5 space-y-2.5 overflow-y-auto">
          {activeAddonOption === 'flower' && (
            <div className="p-2.5 rounded-xl bg-porcelain border border-sand space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                  {lang === 'zh-HK' ? '鮮花顏色模式' : 'Flower Color Mode'}
                </span>
                <span className="font-mono text-[10px] font-bold text-terracotta">
                  {state.addons.flowerColorMode === 'double'
                    ? `+HK$${FLOWER_DOUBLE_PRICE}`
                    : `+HK$${FLOWER_SINGLE_PRICE}`}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setState?.((prev) => ({
                      ...prev,
                      addons: { ...prev.addons, flower: true, flowerColorMode: 'single' },
                    }))
                  }
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition ${
                    (state.addons.flowerColorMode || 'single') === 'single'
                      ? 'bg-espresso text-white'
                      : 'bg-white border border-sand text-espresso'
                  }`}
                >
                  {lang === 'zh-HK'
                    ? `單色 (+HK$${FLOWER_SINGLE_PRICE})`
                    : `Single (+HK$${FLOWER_SINGLE_PRICE})`}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setState?.((prev) => ({
                      ...prev,
                      addons: { ...prev.addons, flower: true, flowerColorMode: 'double' },
                    }))
                  }
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition ${
                    state.addons.flowerColorMode === 'double'
                      ? 'bg-espresso text-white'
                      : 'bg-white border border-sand text-espresso'
                  }`}
                >
                  {lang === 'zh-HK'
                    ? `雙色 (+HK$${FLOWER_DOUBLE_PRICE})`
                    : `Double (+HK$${FLOWER_DOUBLE_PRICE})`}
                </button>
              </div>
              <div className="space-y-1">
                <span className="block text-[10px] text-taupe font-medium">
                  {state.addons.flowerColorMode === 'double'
                    ? lang === 'zh-HK'
                      ? '第一花色'
                      : 'First Flower Color'
                    : lang === 'zh-HK'
                      ? '花色'
                      : 'Flower Color'}
                </span>
                <MiniColorControl
                  swatches={FLOWER_SWATCHES}
                  value={state.addons.flowerColor1}
                  onChange={(hex) =>
                    setState?.((prev) => ({
                      ...prev,
                      addons: { ...prev.addons, flower: true, flowerColor1: hex },
                    }))
                  }
                />
              </div>
              {state.addons.flowerColorMode === 'double' && (
                <div className="space-y-1">
                  <span className="block text-[10px] text-taupe font-medium">
                    {lang === 'zh-HK' ? '第二花色' : 'Second Flower Color'}
                  </span>
                  <MiniColorControl
                    swatches={FLOWER_SWATCHES}
                    value={state.addons.flowerColor2 || WHITE_HEX}
                    onChange={(hex) =>
                      setState?.((prev) => ({
                        ...prev,
                        addons: { ...prev.addons, flower: true, flowerColor2: hex },
                      }))
                    }
                  />
                </div>
              )}
            </div>
          )}

          {activeAddonOption === 'bow' && (
            <div className="p-2.5 rounded-xl bg-porcelain border border-sand space-y-2">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-taupe">
                {toSafeText(getText(lang, 'bowColorLabel')) ||
                  (lang === 'zh-HK' ? '蝴蝶結顏色' : 'Bow Color')}
              </span>
              <MiniColorControl
                swatches={BOW_SWATCHES}
                value={state.addons.bowColor}
                onChange={(hex) =>
                  setState?.((prev) => ({
                    ...prev,
                    addons: { ...prev.addons, bow: true, bowColor: hex },
                  }))
                }
              />
            </div>
          )}

          {activeAddonOption === 'alphabet' && (
            <div className="p-2.5 rounded-xl bg-porcelain border border-sand space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-espresso">
                  {toSafeText(getText(lang, 'alphabetTextLabel')) ||
                    (lang === 'zh-HK' ? '字母文字' : 'Alphabet Text')}
                </label>
                <span className="font-mono text-[10px] font-bold text-terracotta">
                  {lang === 'zh-HK'
                    ? `${letterCount} 字 (+HK$${letterCost})`
                    : `${letterCount} letters (+HK$${letterCost})`}
                </span>
              </div>
              <input
                type="text"
                maxLength={24}
                value={toSafeText(state.addons.alphabetText)}
                onChange={(e) =>
                  setState?.((prev) => ({
                    ...prev,
                    addons: { ...prev.addons, alphabet: true, alphabetText: e.target.value },
                  }))
                }
                placeholder="HAPPY BDAY"
                className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-mono uppercase text-espresso focus:outline-none focus:border-terracotta"
              />
              <div className="space-y-1">
                <span className="block text-[10px] text-taupe font-medium">
                  {toSafeText(getText(lang, 'letterColorLabel')) ||
                    (lang === 'zh-HK' ? '字母顏色' : 'Letter Color')}
                </span>
                <MiniColorControl
                  swatches={TEXT_SWATCHES}
                  value={state.addons.alphabetColor}
                  onChange={(hex) =>
                    setState?.((prev) => ({
                      ...prev,
                      addons: { ...prev.addons, alphabet: true, alphabetColor: hex },
                    }))
                  }
                />
              </div>
            </div>
          )}

          {(activeAddonOption === 'caramel' || activeAddonOption === 'ganache') && (
            <div className="p-2.5 rounded-xl bg-porcelain border border-sand space-y-1.5">
              <p className="text-xs font-bold text-espresso">
                {activeAddonOption === 'caramel'
                  ? toSafeText(getText(lang, 'caramelAddonTitle')) ||
                    (lang === 'zh-HK' ? '焦糖夾心／淋醬' : 'Caramel Drip / Filling')
                  : toSafeText(getText(lang, 'ganacheAddonTitle')) ||
                    (lang === 'zh-HK' ? '朱古力甘納許' : 'Chocolate Ganache')}
              </p>
              <p className="text-[10px] text-taupe leading-snug">
                {activeAddonOption === 'caramel'
                  ? toSafeText(getText(lang, 'caramelAddonDesc')) ||
                    (lang === 'zh-HK' ? '增加焦糖風味層次' : 'Rich caramel flavour accent')
                  : toSafeText(getText(lang, 'ganacheAddonDesc')) ||
                    (lang === 'zh-HK' ? '增加濃郁朱古力風味' : 'Smooth chocolate ganache accent')}
              </p>
              <p className="text-[10px] font-semibold text-terracotta">
                {state.addons[activeAddonOption]
                  ? lang === 'zh-HK'
                    ? '已加入 (+HK$20)'
                    : 'Included (+HK$20)'
                  : lang === 'zh-HK'
                    ? '未啟用 — 點選左側項目以加入'
                    : 'Off — click item on left to toggle on'}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isStep4Open && state) {
    return (
      <div className="order-3 bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden min-w-0">
        <div className="px-2.5 py-1.5 bg-cream/60 border-b border-sand flex items-center justify-between gap-1 shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-taupe truncate">
            {selectedLayerTab === 'top'
              ? lang === 'zh-HK'
                ? '頂層糯米紙設定'
                : 'Top Wafer Paper Layer'
              : lang === 'zh-HK'
                ? '底層揭示層設定'
                : 'Reveal Layer'}
          </span>
        </div>

        <div className="p-2.5 space-y-3 overflow-y-auto">
          {selectedLayerTab === 'top' && !noBurnawayLayer ? (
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
                    onClick={() => setState?.((prev) => ({ ...prev, topMode: tab.id }))}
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
                <div className="p-2.5 rounded-xl bg-porcelain border border-sand space-y-2.5">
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
                      onChange={(e) => onQuickDateChange?.(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-xs font-mono text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>

                  <div className="grid grid-cols-12 gap-1.5">
                    <div className="col-span-5">
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'monthLabel')}
                      </label>
                      <select
                        value={state.calendar.month}
                        onChange={(e) => onUpdateCalendar?.({ month: Number(e.target.value) })}
                        className="w-full px-1.5 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {monthNames.map((m, idx) => (
                          <option key={`${idx}-${m}`} value={idx}>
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
                        onChange={(e) => onUpdateCalendar?.({ year: Number(e.target.value) })}
                        className="w-full px-1.5 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-mono font-semibold text-espresso focus:outline-none focus:border-terracotta"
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
                        onChange={(e) => onUpdateCalendar?.({ day: Number(e.target.value) })}
                        className="w-full px-1.5 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-mono font-semibold text-espresso focus:outline-none focus:border-terracotta"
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
                        onChange={(e) => onUpdateCalendar?.({ heartEnabled: e.target.checked })}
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
                        onChange={(heartColor) => onUpdateCalendar?.({ heartColor })}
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
                        onChange={(e) => onUpdateCalendar?.({ font: e.target.value })}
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
                        onChange={(color) => onUpdateCalendar?.({ color })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {state.topMode === 'message' && (
                <div className="p-2.5 rounded-xl bg-porcelain border border-sand space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-espresso mb-1">
                      {getText(lang, 'topMessageLabel')}
                    </label>
                    <textarea
                      rows={2}
                      value={toSafeText(state.topMsg.text)}
                      onChange={(e) =>
                        setState?.((prev) => ({
                          ...prev,
                          topMsg: { ...prev.topMsg, text: e.target.value },
                        }))
                      }
                      placeholder={getText(lang, 'topMessagePlaceholder')}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'messageFontLabel')}
                      </label>
                      <select
                        value={state.topMsg.font}
                        onChange={(e) =>
                          setState?.((prev) => ({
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
                          setState?.((prev) => ({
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
                        setState?.((prev) => ({
                          ...prev,
                          topMsg: { ...prev.topMsg, color },
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              {state.topMode === 'photo' && (
                <div className="p-2.5 rounded-xl bg-porcelain border border-sand space-y-2">
                  <p className="text-[10px] text-taupe leading-snug">
                    {getText(lang, 'topPhotoHint')}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <label className="flex-1 text-center px-2.5 py-2 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-[11px] font-semibold text-espresso cursor-pointer transition truncate">
                      <span>{toSafeText(state.topImageName) || getText(lang, 'chooseTopPhotoBtn')}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onPhotoUpload?.('top', f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {state.topImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setState?.((prev) => ({ ...prev, topImage: null, topImageName: '' }))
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
          ) : (
            <div className="space-y-2.5">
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
                    onClick={() => setState?.((prev) => ({ ...prev, revealMode: tab.id }))}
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
                <div className="p-2.5 rounded-xl bg-[#F9E6EB]/45 border border-sand space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-espresso mb-1">
                      {getText(lang, 'revealMessageLabel')}
                    </label>
                    <textarea
                      rows={2}
                      value={toSafeText(state.revealMsg.text)}
                      onChange={(e) =>
                        setState?.((prev) => ({
                          ...prev,
                          revealMsg: { ...prev.revealMsg, text: e.target.value },
                        }))
                      }
                      placeholder={getText(lang, 'revealMessagePlaceholder')}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'revealFontLabel')}
                      </label>
                      <select
                        value={state.revealMsg.font}
                        onChange={(e) =>
                          setState?.((prev) => ({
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
                          setState?.((prev) => ({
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
                        setState?.((prev) => ({
                          ...prev,
                          revealMsg: { ...prev.revealMsg, color },
                        }))
                      }
                    />
                  </div>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-[#F9E6EB]/45 border border-sand space-y-2">
                  <p className="text-[10px] text-taupe leading-snug">
                    {getText(lang, 'revealPhotoHint')}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <label className="flex-1 text-center px-2.5 py-2 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-[11px] font-semibold text-espresso cursor-pointer transition truncate">
                      <span>
                        {toSafeText(state.revealImageName) || getText(lang, 'chooseRevealPhotoBtn')}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onPhotoUpload?.('reveal', f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {state.revealImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setState?.((prev) => ({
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
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="order-3 bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden min-w-0">
      <div className="px-2.5 py-1.5 bg-cream/60 border-b border-sand flex items-center justify-between gap-1 shrink-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-taupe truncate">
          {getText(lang, 'swatchesTitle')}
        </span>
      </div>

      <div className="p-2 space-y-3 overflow-y-auto">
        {state && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                {getText(lang, 'zoneColoursLabel')}
              </span>
              <button
                type="button"
                disabled={!activeColor}
                onClick={onApplySingleColorPreset}
                className="px-2 py-1 rounded-lg border border-sand bg-porcelain hover:border-terracotta hover:bg-terracotta-soft/40 disabled:opacity-45 disabled:cursor-not-allowed text-[10px] font-semibold text-espresso transition"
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
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border-2 border-terracotta/50 bg-terracotta-soft/35 hover:border-terracotta transition text-left"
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
                      {activeColor
                        ? lang === 'zh-HK'
                          ? `點選以套用 ${activeColorLabel}`
                          : `Click to apply ${activeColorLabel}`
                        : lang === 'zh-HK'
                          ? '請先選取下方色票'
                          : 'Select a swatch below first'}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/80 border border-sand shrink-0">
                    <span className="text-[10px] font-mono text-espresso font-semibold">
                      {crownColorLabel}
                    </span>
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-espresso/20"
                      style={{ background: zones.crown }}
                    />
                  </span>
                </button>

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
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border-2 border-terracotta/50 bg-terracotta-soft/35 hover:border-terracotta transition text-left"
                >
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] font-bold text-espresso">
                      {lang === 'zh-HK'
                        ? '群組唧花（頂冠／邊緣／底邊及垂線）'
                        : 'Grouped Piping (Crown, Rim, Border & Strings)'}
                    </span>
                    <span className="block text-[9px] text-taupe">
                      {activeColor
                        ? lang === 'zh-HK'
                          ? `點選以套用 ${activeColorLabel}`
                          : `Click to apply ${activeColorLabel}`
                        : lang === 'zh-HK'
                          ? '請先選取下方色票'
                          : 'Select a swatch below first'}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/80 border border-sand shrink-0">
                    <span className="text-[10px] font-mono text-espresso font-semibold">
                      {crownColorLabel}
                    </span>
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-espresso/20"
                      style={{ background: zones.crown }}
                    />
                  </span>
                </button>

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
              <div className="grid grid-cols-2 gap-1.5">
                {visibleZones.map((z) => {
                  const zLabel = getLayerLabel(z.id, z.label);
                  const zoneHex = z.id === 'middle' ? effectiveMiddleColor : zones[z.id];
                  const swatchText = getSimpleSwatchName(lang, zoneHex, getColorName(zoneHex));
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => handleZoneBoxClick(z.id)}
                      title={
                        activeColor
                          ? getText(lang, 'paintZoneTitle', zLabel, activeColorLabel)
                          : lang === 'zh-HK'
                            ? '請先選取色票'
                            : 'Select a swatch first'
                      }
                      className="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-xl border border-sand bg-porcelain/70 hover:border-terracotta transition text-left"
                    >
                      <span className="text-[11px] font-semibold text-espresso truncate">
                        {zLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <span className="text-[9px] font-mono text-taupe truncate max-w-[42px]">
                          {swatchText}
                        </span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-espresso/25 shrink-0"
                          style={{ background: zoneHex }}
                        />
                      </span>
                    </button>
                  );
                })}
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
        )}

        <div className="pt-2 border-t border-sand/80">
          <div className="grid grid-cols-4 gap-1.5">
            {BUTTERCREAM_PALETTE.map((p) => {
              const pHex = toSafeText(p?.hex);
              const active =
                Boolean(normalizedActive) && pHex.trim().toLowerCase() === normalizedActive;
              const localizedName = toSafeText(getLocalizedColorName(lang, pHex, p?.name));
              return (
                <button
                  key={pHex}
                  type="button"
                  title={getText(lang, 'swatchBtnTitle', { name: localizedName, hex: pHex })}
                  onClick={() => onSelectSwatch?.(pHex, p?.name)}
                  className={`group flex flex-col items-center gap-0.5 p-1 rounded-lg border transition ${
                    active
                      ? 'border-terracotta bg-terracotta-soft/60 ring-1 ring-terracotta'
                      : 'border-transparent hover:border-sand'
                  }`}
                >
                  <span
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-espresso/15 shadow-sm transition group-hover:scale-105 shrink-0"
                    style={{ background: pHex }}
                  />
                  <span className="text-[8px] font-medium text-taupe truncate w-full text-center leading-tight">
                    {getSimpleSwatchName(lang, pHex, p?.name)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
