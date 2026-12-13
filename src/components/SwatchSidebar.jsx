import { useState } from 'react';
import { Lock } from 'lucide-react';
import {
  BUTTERCREAM_PALETTE,
  STYLE_A_EXTRA_COLOR_PRICE,
  WHITE_HEX,
  ZONES,
} from '../constants/cakeOptions.js';
import { getLocalizedColorName, getText } from '../i18n/translations.js';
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

function getSimpleSwatchName(lang, hex, fallbackName) {
  if (!hex) return '';
  const lower = String(hex).trim().toLowerCase();
  const preset = SIMPLIFIED_SWATCH_LABELS[lower];
  if (preset) {
    return lang === 'zh-HK' ? preset.zh : preset.en;
  }
  const localized = String(getLocalizedColorName(lang, hex, fallbackName || getColorName(hex)) || '');
  const parts = localized.trim().split(/\s+/);
  return parts[parts.length - 1] || localized;
}

export default function SwatchSidebar({
  state,
  activeColor,
  onSelectSwatch,
  onPaintZone,
  onApplySingleColorPreset,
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
  const [pickerZoneId, setPickerZoneId] = useState(null);

  const normalizedActive = String(activeColor || '').trim().toLowerCase();
  const isHeartShape = isHeart || state?.shape === 'heart';
  const isSingleColorMode = isStyleASingle || isHeartSingle;
  const zones = state?.zones || {};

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
    return map[zoneId] || fallback;
  };

  const handleZoneBoxClick = (zoneId) => {
    setPickerZoneId((prev) => (prev === zoneId ? null : zoneId));
  };

  const handlePickSwatchForZone = (sw, targetZoneId) => {
    const isSame =
      Boolean(normalizedActive) && normalizedActive === sw.hex.trim().toLowerCase();
    const simpleName = getSimpleSwatchName(lang, sw.hex, sw.name);
    onSelectSwatch?.(sw.hex, simpleName);
    if (!isSame && targetZoneId) {
      onPaintZone?.(targetZoneId, sw.hex);
    }
    setPickerZoneId(null);
  };

  const renderPopoutSwatchPicker = (zoneId) => {
    if (!zoneId || pickerZoneId !== zoneId) return null;
    const currentZoneHex =
      zoneId === 'middle' ? effectiveMiddleColor : zones[zoneId] || activeColor;
    const zoneLabel =
      isSingleColorMode || isRoundB
        ? lang === 'zh-HK'
          ? '群組顏色'
          : 'Grouped Zone'
        : getLayerLabel(zoneId, zoneId);

    return (
      <div className="p-2 rounded-xl border border-terracotta/50 bg-cream/95 space-y-1.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] font-bold uppercase tracking-wider text-espresso truncate">
            {lang === 'zh-HK' ? `色板 — ${zoneLabel}` : `Swatches — ${zoneLabel}`}
          </span>
          <button
            type="button"
            onClick={() => setPickerZoneId(null)}
            className="text-[9px] font-semibold text-taupe hover:text-espresso shrink-0"
          >
            {lang === 'zh-HK' ? '關閉' : 'Close'}
          </button>
        </div>

        <div className="grid grid-flow-row grid-cols-4 gap-1">
          {BUTTERCREAM_PALETTE.map((sw) => {
            const isSelected =
              String(currentZoneHex || '').trim().toLowerCase() === sw.hex.trim().toLowerCase();
            const label = getSimpleSwatchName(lang, sw.hex, sw.name);
            return (
              <button
                key={`sidebar-pop-${zoneId}-${sw.hex}`}
                type="button"
                title={label}
                aria-label={label}
                onClick={() => handlePickSwatchForZone(sw, zoneId)}
                className={`flex items-center gap-1 px-1 py-1 rounded-lg border text-left transition ${
                  isSelected
                    ? 'border-terracotta bg-white ring-1 ring-terracotta shadow-sm'
                    : 'border-sand/80 bg-white/80 hover:border-terracotta/70 hover:bg-white'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-espresso/20 shrink-0"
                  style={{ background: sw.hex }}
                />
                <span className="text-[8px] font-medium text-espresso truncate">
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
    <div className="order-3 bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden min-w-0">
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
            value={activeColor || '#F7C8D6'}
            onChange={(e) => onSelectSwatch?.(e.target.value)}
            className="w-5 h-5 rounded border border-sand cursor-pointer p-0 bg-transparent"
          />
        </label>
      </div>

      <div className="p-2 space-y-3 overflow-y-auto">
        <div className="grid grid-cols-4 gap-1.5">
          {BUTTERCREAM_PALETTE.map((p) => {
            const active =
              Boolean(normalizedActive) && p.hex.trim().toLowerCase() === normalizedActive;
            const localizedName = getLocalizedColorName(lang, p.hex, p.name);
            return (
              <button
                key={p.hex}
                type="button"
                title={getText(lang, 'swatchBtnTitle', { name: localizedName, hex: p.hex })}
                onClick={() => onSelectSwatch?.(p.hex, p.name)}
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
                  {getSimpleSwatchName(lang, p.hex, p.name)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Zone Colours moved from Step 3 */}
        {state && (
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
                      style={{ background: zones.crown }}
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
                      style={{ background: zones.crown }}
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
                    const zoneHex = z.id === 'middle' ? effectiveMiddleColor : zones[z.id];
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
        )}
      </div>
    </div>
  );
}
