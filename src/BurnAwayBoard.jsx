import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALLOWED_ZONE_IDS,
  FONT_LINK_HREF,
  FLAVOURS,
  MONTH_NAMES,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
  STYLE_A_FIXED_NOZZLES,
  STYLE_A_SINGLE_GROUPED_IDS,
  STYLE_A_SINGLE_LOCKED_WHITE_IDS,
  STYLE_B_DEFAULT_NOZZLES,
  WHITE_HEX,
} from './constants/cakeOptions.js';
import {
  calculateCakePricing,
  createDefaultState,
  getBorderMeta,
  getColorName,
  getDaysInMonth,
  getDistinctTintedColors,
  getPaleBaseColor,
  isMultiColorZones,
  ordinalSuffix,
} from './utils/colorAndFormat.js';
import { buildWhatsAppSummary, exportPngSpec } from './utils/exportHelpers.js';
import { buildSideViewInnerSvg, buildTopViewInnerSvg } from './utils/svgPiping.jsx';
import AddonsSection from './components/AddonsSection.jsx';
import CakeViewer from './components/CakeViewer.jsx';
import StepsAccordion from './components/StepsAccordion.jsx';
import StudioHeader from './components/StudioHeader.jsx';
import SwatchSidebar from './components/SwatchSidebar.jsx';

export default function BurnAwayBoard() {
  const [state, setState] = useState(createDefaultState);
  const [toasts, setToasts] = useState([]);
  const [resetSignal, setResetSignal] = useState(0);

  const canvasRef = useRef(null);
  const strokesRef = useRef([]);

  const isRoundA = state.shape === 'round' && state.pipingStyle === 'A';
  const isStyleASingle = isRoundA && state.styleAColorOption === 'single';
  const isStyleAMulti = isRoundA && state.styleAColorOption === 'multi';
  const isNozzleLocked = isRoundA;

  const effectiveBaseColor = isStyleASingle ? getPaleBaseColor(state.zones.crown) : state.zones.base;
  const effectiveMiddleColor = isStyleASingle ? WHITE_HEX : state.zones.middle;
  const effectiveSwagColor = isStyleASingle ? WHITE_HEX : state.zones.swags;

  const tintedColors = useMemo(() => getDistinctTintedColors(state.zones), [state.zones]);
  const extraColorCount = isStyleAMulti ? Math.max(0, tintedColors.length - 1) : 0;
  const extraColorCost = extraColorCount * STYLE_A_EXTRA_COLOR_PRICE;
  const isMultiColor = useMemo(() => {
    if (isStyleASingle) return false;
    if (isStyleAMulti) return true;
    return isMultiColorZones(state.zones);
  }, [isStyleASingle, isStyleAMulti, state.zones]);

  const pushToast = useCallback((text) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  useEffect(() => {
    const linkId = 'burnaway-google-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = FONT_LINK_HREF;
      document.head.appendChild(link);
    }
  }, []);

  const pricing = useMemo(
    () => calculateCakePricing(state, extraColorCount, extraColorCost, tintedColors),
    [state, extraColorCount, extraColorCost, tintedColors]
  );

  const shapeTitle = state.shape === 'heart' ? 'Heart' : 'Round';
  const styleLabel =
    state.shape === 'heart'
      ? 'Fixed Heart Piping'
      : isStyleASingle
        ? 'Style A (Single Color & Fixed Shell Nozzle)'
        : isStyleAMulti
          ? 'Style A (Multi-Color & Fixed Shell Nozzle)'
          : 'Style B (Tall Lambeth)';
  const activeFlavour = FLAVOURS.find((f) => f.id === state.flavour) || FLAVOURS[0];
  const crownMeta = getBorderMeta(isRoundA ? 'shell' : state.crownStyle);
  const middleMeta = getBorderMeta(isRoundA ? 'shell' : state.middleStyle);
  const rimMeta = getBorderMeta(isRoundA ? 'shell' : state.rimStyle);
  const bottomBorderMeta = getBorderMeta(isRoundA ? 'shell' : state.bottomBorderStyle);

  const colorModeBadgeText = isStyleASingle
    ? 'Single Color • Fixed Shell'
    : isStyleAMulti
      ? extraColorCost > 0
        ? `Multi-Color (+HK$${extraColorCost}) • Fixed Shell`
        : 'Multi-Color (+$20/extra) • Fixed Shell'
      : isMultiColor
        ? 'Multi-Color (Inquire)'
        : '1-Color Standard';

  const topLayerSummary = useMemo(() => {
    if (state.topMode === 'calendar') {
      const monthName = MONTH_NAMES[state.calendar.month];
      return `${monthName} ${state.calendar.year} Calendar (${state.calendar.font}${
        state.calendar.heartEnabled ? `, Heart on ${ordinalSuffix(state.calendar.day)}` : ''
      })`;
    }
    if (state.topMode === 'message') {
      return `Message: "${state.topMsg.text.replace(/\n/g, ' / ')}" (${state.topMsg.font}, ${state.topMsg.size}px)`;
    }
    return `Uploaded Top Photo${state.topImageName ? ` (${state.topImageName})` : ''}`;
  }, [state.topMode, state.calendar, state.topMsg, state.topImageName]);

  const paintZone = useCallback((zoneId) => {
    if (!ALLOWED_ZONE_IDS.has(zoneId)) return;
    setState((prev) => {
      const singleA = prev.shape === 'round' && prev.pipingStyle === 'A' && prev.styleAColorOption === 'single';

      if (singleA) {
        if (zoneId === 'base' || STYLE_A_SINGLE_LOCKED_WHITE_IDS.has(zoneId)) {
          return prev;
        }
        if (STYLE_A_SINGLE_GROUPED_IDS.has(zoneId)) {
          return {
            ...prev,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(prev.activeColor),
              crown: prev.activeColor,
              rim: prev.activeColor,
              bottom: prev.activeColor,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
      }

      return {
        ...prev,
        zones: {
          ...prev.zones,
          [zoneId]: prev.activeColor,
        },
      };
    });
  }, []);

  const selectSwatch = (hex, name) => {
    setState((prev) => ({
      ...prev,
      tool: 'fill',
      activeColor: hex,
      activeColorName: name || getColorName(hex),
    }));
  };

  const applySingleColorPreset = () => {
    setState((prev) => {
      const singleA = prev.shape === 'round' && prev.pipingStyle === 'A' && prev.styleAColorOption === 'single';
      return {
        ...prev,
        zones: singleA
          ? {
              base: getPaleBaseColor(prev.activeColor),
              crown: prev.activeColor,
              middle: WHITE_HEX,
              rim: prev.activeColor,
              bottom: prev.activeColor,
              swags: WHITE_HEX,
            }
          : {
              base: WHITE_HEX,
              crown: prev.activeColor,
              middle: prev.activeColor,
              rim: prev.activeColor,
              bottom: prev.activeColor,
              swags: prev.activeColor,
            },
      };
    });
    pushToast(
      isStyleASingle
        ? `Applied ${state.activeColorName} to Crown, Rim & Bottom (Pale base auto-matched; Middle & Swags white)`
        : `Applied ${state.activeColorName} to all piping`
    );
  };

  const handleStyleAColorOption = (option) => {
    setState((prev) => {
      if (option === 'single') {
        const groupedColor =
          prev.zones.crown && prev.zones.crown.toLowerCase() !== WHITE_HEX.toLowerCase()
            ? prev.zones.crown
            : prev.activeColor;
        return {
          ...prev,
          styleAColorOption: 'single',
          ...STYLE_A_FIXED_NOZZLES,
          zones: {
            ...prev.zones,
            base: getPaleBaseColor(groupedColor),
            crown: groupedColor,
            rim: groupedColor,
            bottom: groupedColor,
            middle: WHITE_HEX,
            swags: WHITE_HEX,
          },
        };
      }

      const autoPale = getPaleBaseColor(prev.zones.crown).toLowerCase();
      const baseWasAutoPale = String(prev.zones.base || '').toLowerCase() === autoPale;
      return {
        ...prev,
        styleAColorOption: 'multi',
        ...STYLE_A_FIXED_NOZZLES,
        zones: baseWasAutoPale ? { ...prev.zones, base: WHITE_HEX } : prev.zones,
      };
    });
  };

  const handleShapeChange = (nextShape) => {
    setState((prev) => {
      const validSizes = SIZES[nextShape];
      const sizeStillValid = validSizes.some((s) => s.id === prev.size);
      const next = {
        ...prev,
        shape: nextShape,
        size: sizeStillValid ? prev.size : validSizes[0].id,
      };
      if (nextShape === 'round' && prev.pipingStyle === 'A') {
        if (prev.styleAColorOption === 'single') {
          const groupedColor = prev.zones.crown || prev.activeColor;
          return {
            ...next,
            ...STYLE_A_FIXED_NOZZLES,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(groupedColor),
              crown: groupedColor,
              rim: groupedColor,
              bottom: groupedColor,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
        return {
          ...next,
          ...STYLE_A_FIXED_NOZZLES,
        };
      }
      return next;
    });
  };

  const handlePipingPreset = (preset) => {
    setState((prev) => {
      if (preset === 'A') {
        if (prev.styleAColorOption === 'single') {
          const groupedColor = prev.zones.crown || prev.activeColor;
          return {
            ...prev,
            pipingStyle: 'A',
            ...STYLE_A_FIXED_NOZZLES,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(groupedColor),
              crown: groupedColor,
              rim: groupedColor,
              bottom: groupedColor,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
        return {
          ...prev,
          pipingStyle: 'A',
          ...STYLE_A_FIXED_NOZZLES,
        };
      }

      return {
        ...prev,
        pipingStyle: 'B',
        ...STYLE_B_DEFAULT_NOZZLES,
      };
    });
  };

  const updateCalendar = (patch) => {
    setState((prev) => {
      const next = { ...prev.calendar, ...patch };
      const maxDay = getDaysInMonth(next.year, next.month);
      if (next.day > maxDay) next.day = maxDay;
      return { ...prev, calendar: next };
    });
  };

  const handleQuickDateChange = (iso) => {
    const match = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return;
    const year = Math.min(2030, Math.max(2024, Number(match[1])));
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    updateCalendar({ year, month, day });
  };

  const handlePhotoUpload = (target, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (target === 'top') {
        setState((prev) => ({ ...prev, topImage: dataUrl, topImageName: file.name }));
        pushToast('Top wafer photo loaded');
      } else {
        setState((prev) => ({ ...prev, revealImage: dataUrl, revealImageName: file.name }));
        pushToast('Hidden reveal photo loaded');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetDesign = () => {
    setState(createDefaultState());
    setResetSignal((n) => n + 1);
    pushToast('Design reset to defaults');
  };

  const topSvgInner = useMemo(() => buildTopViewInnerSvg(state), [state]);
  const sideSvgInner = useMemo(() => buildSideViewInnerSvg(state), [state]);

  const handleCopySpec = async () => {
    const summary = buildWhatsAppSummary({
      state,
      pricing,
      shapeTitle,
      styleLabel,
      activeFlavour,
      isStyleASingle,
      isStyleAMulti,
      isMultiColor,
      tintedColors,
      extraColorCount,
      extraColorCost,
      effectiveBaseColor,
      effectiveMiddleColor,
      effectiveSwagColor,
      crownMeta,
      middleMeta,
      rimMeta,
      bottomBorderMeta,
      strokes: strokesRef.current,
    });
    try {
      await navigator.clipboard.writeText(summary);
      pushToast('Full WhatsApp summary copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = summary;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      pushToast('Full WhatsApp summary copied!');
    }
  };

  const handleDownloadPng = async () => {
    try {
      await exportPngSpec({
        state,
        pricing,
        shapeTitle,
        styleLabel,
        activeFlavour,
        colorModeBadgeText,
        isStyleASingle,
        effectiveBaseColor,
        effectiveMiddleColor,
        effectiveSwagColor,
        crownMeta,
        middleMeta,
        rimMeta,
        bottomBorderMeta,
        tintedColors,
        extraColorCount,
        extraColorCost,
        topSvgInner,
        sideSvgInner,
        sketchCanvas: canvasRef.current,
        strokes: strokesRef.current,
      });
      pushToast('Full PNG Spec downloaded with exact fonts & colours!');
    } catch {
      pushToast('Could not export PNG — please try again');
    }
  };

  void handleCopySpec;
  void handleDownloadPng;

  const handleAddToWixCart = () => {
    if (window.parent === window) {
      pushToast('Open this Draw Board on your Wix site to add directly to cart.');
      return;
    }

    const payload = {
      type: 'TWENTYNINE_ADD_CUSTOM_CAKE',
      spec: {
        shape: state.shape,
        size: state.size,
        flavour: activeFlavour.name,
        pipingStyle: styleLabel,
        extraColorCount,
        addons: {
          flower: state.addons.flower,
          bow: state.addons.bow,
          plaque: state.addons.plaque,
          alphabetLetters: state.addons.alphabet ? pricing.letterCount : 0,
          caramel: state.addons.caramel,
          ganache: state.addons.ganache,
        },
        summaryLines: [
          { label: 'Shape & Size', value: `${shapeTitle} ${state.size}` },
          { label: 'Flavour', value: activeFlavour.name },
          { label: 'Piping Style', value: styleLabel },
          { label: 'Top Design', value: topLayerSummary },
          {
            label: 'Colours',
            value: `Base ${getColorName(effectiveBaseColor)} / Crown ${getColorName(state.zones.crown)} / Middle ${getColorName(effectiveMiddleColor)} / Rim ${getColorName(state.zones.rim)} / Bottom ${getColorName(state.zones.bottom)} / Swags ${getColorName(effectiveSwagColor)}`,
          },
          { label: 'Add-Ons', value: pricing.addonLabels.join('; ') || 'None' },
        ],
      },
    };

    window.parent.postMessage(payload, '*');
    pushToast('Sending custom cake to your Wix Cart…');
  };

  return (
    <div className="min-h-screen flex flex-col bg-porcelain text-espresso antialiased">
      <style>{`
        .paint-zone { cursor: pointer; transition: filter 0.14s ease, opacity 0.14s ease; }
        .mode-fill .paint-zone:hover { filter: drop-shadow(0 0 3.5px rgba(200, 109, 81, 0.92)) brightness(1.03); }
        .board-grid {
          background-color: #FCF9F5;
          background-image: radial-gradient(#E2D7C8 1px, transparent 1px);
          background-size: 18px 18px;
        }
      `}</style>

      <div className="relative z-30 bg-porcelain border-b border-sand shadow-editorial">
        <StudioHeader pricing={pricing} onReset={handleResetDesign} />

        <section className="relative z-20 max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-3 space-y-2.5">
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(320px,4.3fr)_minmax(0,6.2fr)_minmax(120px,1.5fr)] gap-3 items-stretch">
            <StepsAccordion
              state={state}
              setState={setState}
              pricing={pricing}
              activeFlavour={activeFlavour}
              isRoundA={isRoundA}
              isStyleASingle={isStyleASingle}
              isStyleAMulti={isStyleAMulti}
              isNozzleLocked={isNozzleLocked}
              isMultiColor={isMultiColor}
              tintedColors={tintedColors}
              extraColorCount={extraColorCount}
              extraColorCost={extraColorCost}
              effectiveBaseColor={effectiveBaseColor}
              effectiveMiddleColor={effectiveMiddleColor}
              onShapeChange={handleShapeChange}
              onPipingPreset={handlePipingPreset}
              onStyleAColorOption={handleStyleAColorOption}
              onPaintZone={paintZone}
              onApplySingleColorPreset={applySingleColorPreset}
              onUpdateCalendar={updateCalendar}
              onQuickDateChange={handleQuickDateChange}
              onPhotoUpload={handlePhotoUpload}
            />

            <CakeViewer
              state={state}
              setState={setState}
              shapeTitle={shapeTitle}
              styleLabel={styleLabel}
              colorModeBadgeText={colorModeBadgeText}
              isMultiColor={isMultiColor}
              isStyleASingle={isStyleASingle}
              effectiveBaseColor={effectiveBaseColor}
              topSvgInner={topSvgInner}
              sideSvgInner={sideSvgInner}
              onPaintZone={paintZone}
              canvasRef={canvasRef}
              strokesRef={strokesRef}
              resetSignal={resetSignal}
            />

            <SwatchSidebar
              activeColor={state.activeColor}
              onSelectSwatch={selectSwatch}
            />
          </div>
        </section>
      </div>

      <AddonsSection
        state={state}
        setState={setState}
        pricing={pricing}
        shapeTitle={shapeTitle}
        activeFlavour={activeFlavour}
        styleLabel={styleLabel}
        topLayerSummary={topLayerSummary}
        onAddToCart={handleAddToWixCart}
      />

      <div className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto px-4 py-2.5 rounded-xl bg-espresso text-porcelain text-xs font-semibold shadow-card border border-sand/20"
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
