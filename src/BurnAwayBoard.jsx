import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import {
  ALLOWED_ZONE_IDS,
  FONT_LINK_HREF,
  FLAVOURS,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
  STYLE_A_FIXED_NOZZLES,
  STYLE_A_SINGLE_GROUPED_IDS,
  STYLE_A_SINGLE_LOCKED_WHITE_IDS,
  STYLE_B_DEFAULT_NOZZLES,
  WHITE_HEX,
} from './constants/cakeOptions.js';
import { getLocalizedColorName, getText, TRANSLATIONS } from './i18n/translations.js';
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
import { buildWixCartHandoffUrl, WIX_STORE_URL } from './utils/wixHandoff.js';
import CakeViewer from './components/CakeViewer.jsx';
import StepsAccordion from './components/StepsAccordion.jsx';
import StudioHeader from './components/StudioHeader.jsx';
import SwatchSidebar from './components/SwatchSidebar.jsx';

const STYLE_B_GROUPED_IDS = new Set(['crown', 'rim', 'bottom']);
const STYLE_B_LOCKED_WHITE_IDS = new Set(['base', 'middle', 'swags']);
const STYLE_B_LOCKED_SHELL_KEYS = new Set(['crownStyle', 'middleStyle', 'rimStyle']);
const HEART_SINGLE_LOCKED_SHELL_KEYS = new Set([
  'crownStyle',
  'middleStyle',
  'rimStyle',
  'bottomBorderStyle',
]);

export default function BurnAwayBoard() {
  const [state, setState] = useState(createDefaultState);
  const [lang, setLang] = useState('en');
  const [toasts, setToasts] = useState([]);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [activeStep, setActiveStep] = useState(1);

  const cartTimeoutRef = useRef(null);
  const parentBridgeReadyRef = useRef(false);
  const canvasRef = useRef(null);
  const strokesRef = useRef([]);

  const localizedActiveColorName = getLocalizedColorName(
    lang,
    state.activeColor,
    state.activeColorName
  );

  const isHeart = state.shape === 'heart';
  const isRoundA = state.shape === 'round' && state.pipingStyle === 'A';
  const isRoundB = state.shape === 'round' && state.pipingStyle === 'B';
  const isStyleASingle = isRoundA && state.styleAColorOption === 'single';
  const isStyleAMulti = isRoundA && state.styleAColorOption === 'multi';
  const isHeartSingle = isHeart && (state.heartColorOption || 'single') === 'single';
  const isHeartMulti = isHeart && state.heartColorOption === 'multi';
  const isSingleColorMode = isStyleASingle || isHeartSingle;
  const isMultiColorPaidMode = isStyleAMulti || isHeartMulti;
  const isNozzleLocked = isRoundA;

  const lockedShellKeys = useMemo(() => {
    if (isRoundB) return STYLE_B_LOCKED_SHELL_KEYS;
    if (isHeartSingle) return HEART_SINGLE_LOCKED_SHELL_KEYS;
    return null;
  }, [isRoundB, isHeartSingle]);

  const effectiveMiddleColor =
    isStyleASingle || isRoundB || isHeartSingle ? WHITE_HEX : state.zones.middle;
  const effectiveBaseColor = isStyleASingle
    ? getPaleBaseColor(state.zones.crown)
    : isRoundB || isHeartSingle
      ? WHITE_HEX
      : state.zones.base;
  const effectiveRimColor = isRoundB || isHeartSingle ? state.zones.crown : state.zones.rim;
  const effectiveBottomColor = isRoundB || isHeartSingle ? state.zones.crown : state.zones.bottom;
  const effectiveSwagColor =
    isStyleASingle || isRoundB
      ? WHITE_HEX
      : isHeartSingle
        ? state.zones.crown
        : isHeart
          ? effectiveMiddleColor
          : state.zones.swags;

  const effectiveZones = useMemo(
    () => ({
      ...state.zones,
      base: effectiveBaseColor,
      middle: effectiveMiddleColor,
      rim: effectiveRimColor,
      bottom: effectiveBottomColor,
      swags: effectiveSwagColor,
    }),
    [
      state.zones,
      effectiveBaseColor,
      effectiveMiddleColor,
      effectiveRimColor,
      effectiveBottomColor,
      effectiveSwagColor,
    ]
  );

  const renderState = useMemo(
    () => ({
      ...state,
      ...(isRoundB
        ? {
            crownStyle: 'shell',
            middleStyle: 'shell',
            rimStyle: 'shell',
          }
        : isHeartSingle
          ? {
              crownStyle: 'shell',
              middleStyle: 'shell',
              rimStyle: 'shell',
              bottomBorderStyle: 'shell',
            }
          : {}),
      zones: effectiveZones,
    }),
    [state, isRoundB, isHeartSingle, effectiveZones]
  );

  const tintedColors = useMemo(() => getDistinctTintedColors(effectiveZones), [effectiveZones]);
  const extraColorCount = isMultiColorPaidMode ? Math.max(0, tintedColors.length - 1) : 0;
  const extraColorCost = extraColorCount * STYLE_A_EXTRA_COLOR_PRICE;
  const isMultiColor = useMemo(() => {
    if (isSingleColorMode || isRoundB) return false;
    if (isMultiColorPaidMode) return true;
    return isMultiColorZones(effectiveZones);
  }, [isSingleColorMode, isRoundB, isMultiColorPaidMode, effectiveZones]);

  const pricing = useMemo(
    () => calculateCakePricing(renderState, extraColorCount, extraColorCost, tintedColors, lang),
    [renderState, extraColorCount, extraColorCost, tintedColors, lang]
  );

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

  useEffect(() => {
    document.documentElement.lang =
      lang === 'zh-HK' ? 'zh-Hant-HK' : lang === 'zh-CN' ? 'zh-Hans-CN' : 'en';
  }, [lang]);

  useEffect(() => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'TWENTYNINE_BOARD_READY' }, '*');
    }
    if (window.top && window.top !== window.parent) {
      window.top.postMessage({ type: 'TWENTYNINE_BOARD_READY' }, '*');
    }
  }, []);

  useEffect(() => {
    const onPageShow = (event) => {
      if (event.persisted) {
        if (cartTimeoutRef.current) {
          clearTimeout(cartTimeoutRef.current);
          cartTimeoutRef.current = null;
        }
        setIsAddingToCart(false);
      }
    };

    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  useEffect(() => {
    const onWixMessage = (event) => {
      const data = event.data;
      if (!data) return;

      if (data.type === 'TWENTYNINE_WIX_BRIDGE_READY') {
        parentBridgeReadyRef.current = true;
        return;
      }

      if (data.type !== 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT') return;

      parentBridgeReadyRef.current = true;
      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
        cartTimeoutRef.current = null;
      }
      setIsAddingToCart(false);

      if (data.ok) {
        pushToast(getText(lang, 'toastWixAdded'));
      } else {
        pushToast(data.error || getText(lang, 'toastWixFailed'));
      }
    };

    window.addEventListener('message', onWixMessage);
    return () => {
      window.removeEventListener('message', onWixMessage);
      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
        cartTimeoutRef.current = null;
      }
    };
  }, [lang, pushToast]);

  const shapeTitle =
    state.shape === 'heart' ? getText(lang, 'shapeHeartTitle') : getText(lang, 'shapeRoundTitle');
  const styleLabel = isHeart
    ? isHeartSingle
      ? getText(lang, 'styleHeartSingle')
      : getText(lang, 'styleHeartMulti')
    : isStyleASingle
      ? getText(lang, 'styleASingle')
      : isStyleAMulti
        ? getText(lang, 'styleAMulti')
        : getText(lang, 'styleBRound');
  const activeFlavour = FLAVOURS.find((f) => f.id === state.flavour) || FLAVOURS[0];
  const crownMeta = getBorderMeta(isRoundA || isRoundB || isHeartSingle ? 'shell' : state.crownStyle);
  const middleMeta = getBorderMeta(isRoundA || isRoundB || isHeartSingle ? 'shell' : state.middleStyle);
  const rimMeta = getBorderMeta(isRoundA || isRoundB || isHeartSingle ? 'shell' : state.rimStyle);
  const bottomBorderMeta = getBorderMeta(
    isRoundA || isHeartSingle ? 'shell' : state.bottomBorderStyle
  );

  const colorModeBadgeText = isSingleColorMode
    ? getText(lang, 'badgeStyleASingle')
    : isMultiColorPaidMode
      ? extraColorCost > 0
        ? getText(lang, 'badgeStyleAMultiWithCost', extraColorCost)
        : getText(lang, 'badgeStyleAMultiBase', STYLE_A_EXTRA_COLOR_PRICE)
      : isMultiColor
        ? getText(lang, 'badgeMultiColorInquire')
        : getText(lang, 'badgeOneColorStandard');

  const topLayerSummary = useMemo(() => {
    if (state.addons?.noBurnawayLayer) {
      return getText(lang, 'noBurnawayLayerLabel');
    }
    if (state.topMode === 'calendar') {
      const monthNames = (TRANSLATIONS[lang] || TRANSLATIONS.en).months;
      const monthName = monthNames[state.calendar.month];
      const dayOrdinal =
        lang === 'zh-HK' || lang === 'zh-CN'
          ? `${state.calendar.day}日`
          : ordinalSuffix(state.calendar.day);
      return getText(lang, 'topSummaryCalendar', {
        monthName,
        year: state.calendar.year,
        font: state.calendar.font,
        heartEnabled: state.calendar.heartEnabled,
        dayOrdinal,
      });
    }
    if (state.topMode === 'message') {
      return getText(lang, 'topSummaryMessage', {
        text: state.topMsg.text,
        font: state.topMsg.font,
        size: state.topMsg.size,
      });
    }
    return getText(lang, 'topSummaryPhoto', { fileName: state.topImageName });
  }, [state.addons?.noBurnawayLayer, state.topMode, state.calendar, state.topMsg, state.topImageName, lang]);

  const paintZone = useCallback((zoneId, colorOverride) => {
    if (!ALLOWED_ZONE_IDS.has(zoneId)) return;
    setState((prev) => {
      const paintHex = colorOverride || prev.activeColor;
      if (!paintHex) return prev;
      const heart = prev.shape === 'heart';
      const heartSingle = heart && (prev.heartColorOption || 'single') === 'single';
      const singleA =
        prev.shape === 'round' && prev.pipingStyle === 'A' && prev.styleAColorOption === 'single';
      const roundB = prev.shape === 'round' && prev.pipingStyle === 'B';

      if (singleA) {
        if (zoneId === 'base' || STYLE_A_SINGLE_LOCKED_WHITE_IDS.has(zoneId)) {
          return prev;
        }
        if (STYLE_A_SINGLE_GROUPED_IDS.has(zoneId)) {
          return {
            ...prev,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(paintHex),
              crown: paintHex,
              rim: paintHex,
              bottom: paintHex,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
      }

      if (heartSingle) {
        if (zoneId === 'base' || STYLE_A_SINGLE_LOCKED_WHITE_IDS.has(zoneId)) {
          return prev;
        }
        if (STYLE_A_SINGLE_GROUPED_IDS.has(zoneId)) {
          return {
            ...prev,
            zones: {
              ...prev.zones,
              base: WHITE_HEX,
              middle: WHITE_HEX,
              crown: paintHex,
              rim: paintHex,
              bottom: paintHex,
              swags: paintHex,
            },
          };
        }
      }

      if (heart) {
        if (zoneId === 'base' || zoneId === 'middle' || zoneId === 'swags') {
          return {
            ...prev,
            zones: {
              ...prev.zones,
              base: paintHex,
              middle: paintHex,
              swags: paintHex,
            },
          };
        }
      }

      if (roundB) {
        if (STYLE_B_LOCKED_WHITE_IDS.has(zoneId)) {
          return prev;
        }
        if (STYLE_B_GROUPED_IDS.has(zoneId)) {
          return {
            ...prev,
            zones: {
              ...prev.zones,
              base: WHITE_HEX,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
              crown: paintHex,
              rim: paintHex,
              bottom: paintHex,
            },
          };
        }
      }

      return {
        ...prev,
        zones: {
          ...prev.zones,
          [zoneId]: paintHex,
        },
      };
    });
  }, []);

  const selectSwatch = useCallback((hex, name) => {
    const normalized = String(hex || '').trim().toLowerCase();
    setState((prev) => {
      const isAlreadySelected =
        Boolean(prev.activeColor) &&
        String(prev.activeColor).trim().toLowerCase() === normalized;
      if (isAlreadySelected) {
        return {
          ...prev,
          activeColor: null,
          activeColorName: '',
        };
      }
      return {
        ...prev,
        tool: 'fill',
        activeColor: hex,
        activeColorName: name || getColorName(hex),
      };
    });
  }, []);

  const applySingleColorPreset = () => {
    if (!state.activeColor) return;
    setState((prev) => {
      const singleA =
        prev.shape === 'round' && prev.pipingStyle === 'A' && prev.styleAColorOption === 'single';
      const heartSingle = prev.shape === 'heart' && (prev.heartColorOption || 'single') === 'single';
      const roundB = prev.shape === 'round' && prev.pipingStyle === 'B';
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
          : heartSingle
            ? {
                base: WHITE_HEX,
                middle: WHITE_HEX,
                crown: prev.activeColor,
                rim: prev.activeColor,
                bottom: prev.activeColor,
                swags: prev.activeColor,
              }
            : roundB
              ? {
                  base: WHITE_HEX,
                  middle: WHITE_HEX,
                  swags: WHITE_HEX,
                  crown: prev.activeColor,
                  rim: prev.activeColor,
                  bottom: prev.activeColor,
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
      isSingleColorMode || isRoundB
        ? getText(lang, 'toastAppliedGrouped', localizedActiveColorName)
        : getText(lang, 'toastAppliedAll', localizedActiveColorName)
    );
  };

  const handleStyleAColorOption = (option) => {
    setState((prev) => {
      const fallbackColor = prev.activeColor || '#F7C8D6';
      if (option === 'single') {
        const groupedColor =
          prev.zones.crown && prev.zones.crown.toLowerCase() !== WHITE_HEX.toLowerCase()
            ? prev.zones.crown
            : fallbackColor;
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

  const handleHeartColorOption = (option) => {
    setState((prev) => {
      const fallbackColor = prev.activeColor || '#F7C8D6';
      if (option === 'single') {
        const groupedColor =
          prev.zones.crown && prev.zones.crown.toLowerCase() !== WHITE_HEX.toLowerCase()
            ? prev.zones.crown
            : fallbackColor;
        return {
          ...prev,
          heartColorOption: 'single',
          crownStyle: 'shell',
          middleStyle: 'shell',
          rimStyle: 'shell',
          bottomBorderStyle: 'shell',
          zones: {
            ...prev.zones,
            base: WHITE_HEX,
            middle: WHITE_HEX,
            crown: groupedColor,
            rim: groupedColor,
            bottom: groupedColor,
            swags: groupedColor,
          },
        };
      }

      const sharedBaseMiddle =
        prev.zones.middle && prev.zones.middle.toLowerCase() !== WHITE_HEX.toLowerCase()
          ? prev.zones.middle
          : prev.zones.base || WHITE_HEX;
      return {
        ...prev,
        heartColorOption: 'multi',
        zones: {
          ...prev.zones,
          base: sharedBaseMiddle,
          middle: sharedBaseMiddle,
          swags: sharedBaseMiddle,
        },
      };
    });
  };

  const handleShapeChange = (nextShape) => {
    setState((prev) => {
      const fallbackColor = prev.activeColor || '#F7C8D6';
      const validSizes = SIZES[nextShape];
      const sizeStillValid = validSizes.some((s) => s.id === prev.size);
      const next = {
        ...prev,
        shape: nextShape,
        size: sizeStillValid ? prev.size : validSizes[0].id,
      };
      if (nextShape === 'heart') {
        if ((prev.heartColorOption || 'single') === 'single') {
          const groupedColor =
            prev.zones.crown && prev.zones.crown.toLowerCase() !== WHITE_HEX.toLowerCase()
              ? prev.zones.crown
              : fallbackColor;
          return {
            ...next,
            crownStyle: 'shell',
            middleStyle: 'shell',
            rimStyle: 'shell',
            bottomBorderStyle: 'shell',
            zones: {
              ...prev.zones,
              base: WHITE_HEX,
              middle: WHITE_HEX,
              crown: groupedColor,
              rim: groupedColor,
              bottom: groupedColor,
              swags: groupedColor,
            },
          };
        }
        const sharedBaseMiddle = prev.zones.middle || prev.zones.base || WHITE_HEX;
        return {
          ...next,
          zones: {
            ...prev.zones,
            base: sharedBaseMiddle,
            middle: sharedBaseMiddle,
            swags: sharedBaseMiddle,
          },
        };
      }
      if (nextShape === 'round' && prev.pipingStyle === 'A') {
        if (prev.styleAColorOption === 'single') {
          const groupedColor = prev.zones.crown || fallbackColor;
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
      if (nextShape === 'round' && prev.pipingStyle === 'B') {
        const groupedColor =
          prev.zones.crown && prev.zones.crown.toLowerCase() !== WHITE_HEX.toLowerCase()
            ? prev.zones.crown
            : fallbackColor;
        return {
          ...next,
          ...STYLE_B_DEFAULT_NOZZLES,
          crownStyle: 'shell',
          middleStyle: 'shell',
          rimStyle: 'shell',
          zones: {
            ...prev.zones,
            base: WHITE_HEX,
            middle: WHITE_HEX,
            swags: WHITE_HEX,
            crown: groupedColor,
            rim: groupedColor,
            bottom: groupedColor,
          },
        };
      }
      return next;
    });
  };

  const handlePipingPreset = (preset) => {
    setState((prev) => {
      const fallbackColor = prev.activeColor || '#F7C8D6';
      if (preset === 'A') {
        if (prev.styleAColorOption === 'single') {
          const groupedColor = prev.zones.crown || fallbackColor;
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

      const groupedColor =
        prev.zones.crown && prev.zones.crown.toLowerCase() !== WHITE_HEX.toLowerCase()
          ? prev.zones.crown
          : fallbackColor;

      return {
        ...prev,
        pipingStyle: 'B',
        ...STYLE_B_DEFAULT_NOZZLES,
        crownStyle: 'shell',
        middleStyle: 'shell',
        rimStyle: 'shell',
        zones: {
          ...prev.zones,
          base: WHITE_HEX,
          middle: WHITE_HEX,
          swags: WHITE_HEX,
          crown: groupedColor,
          rim: groupedColor,
          bottom: groupedColor,
        },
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
        pushToast(getText(lang, 'toastWaferLoaded'));
      } else {
        setState((prev) => ({ ...prev, revealImage: dataUrl, revealImageName: file.name }));
        pushToast(getText(lang, 'toastRevealLoaded'));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetDesign = () => {
    if (cartTimeoutRef.current) {
      clearTimeout(cartTimeoutRef.current);
      cartTimeoutRef.current = null;
    }
    setIsAddingToCart(false);
    setActiveStep(1);
    setState(createDefaultState());
    setResetSignal((n) => n + 1);
    pushToast(getText(lang, 'toastReset'));
  };

  const topSvgInner = useMemo(() => buildTopViewInnerSvg(renderState, lang), [renderState, lang]);
  const sideSvgInner = useMemo(() => buildSideViewInnerSvg(renderState), [renderState]);

  const handleCopySpec = useCallback(async () => {
    const summary = buildWhatsAppSummary({
      state: renderState,
      pricing,
      shapeTitle,
      styleLabel,
      activeFlavour,
      isStyleASingle: isSingleColorMode,
      isStyleAMulti: isMultiColorPaidMode,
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
  }, [
    renderState,
    pricing,
    shapeTitle,
    styleLabel,
    activeFlavour,
    isSingleColorMode,
    isMultiColorPaidMode,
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
    pushToast,
  ]);

  const handleDownloadPng = useCallback(async () => {
    try {
      await exportPngSpec({
        state: renderState,
        pricing,
        shapeTitle,
        styleLabel,
        activeFlavour,
        colorModeBadgeText,
        isStyleASingle: isSingleColorMode,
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
  }, [
    renderState,
    pricing,
    shapeTitle,
    styleLabel,
    activeFlavour,
    colorModeBadgeText,
    isSingleColorMode,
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
    pushToast,
  ]);

  void handleCopySpec;
  void handleDownloadPng;

  const handleAddToWixCart = useCallback(() => {
    if (isAddingToCart) return;

    const flavourDisplayName = getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;

    const spec = {
      title: `Custom Burn Away Cake (${shapeTitle} ${state.size})`,
      total: pricing.total,
      currency: 'HKD',
      shape: state.shape,
      size: state.size,
      flavourId: activeFlavour.id,
      flavour: flavourDisplayName,
      pipingStyle: styleLabel,
      extraColorCount,
      addons: {
        noSideSwag: Boolean(state.addons?.noSideSwag),
        noBurnawayLayer: Boolean(state.addons?.noBurnawayLayer),
        flower: state.addons.flower,
        flowerColorMode: state.addons.flower ? state.addons.flowerColorMode || 'single' : null,
        flowerColor1: state.addons.flower
          ? getLocalizedColorName(lang, state.addons.flowerColor1, getColorName(state.addons.flowerColor1))
          : null,
        flowerColor2:
          state.addons.flower && state.addons.flowerColorMode === 'double'
            ? getLocalizedColorName(lang, state.addons.flowerColor2, getColorName(state.addons.flowerColor2))
            : null,
        bow: state.addons.bow,
        bowColor: state.addons.bow
          ? getLocalizedColorName(lang, state.addons.bowColor, getColorName(state.addons.bowColor))
          : null,
        alphabetLetters: state.addons.alphabet ? pricing.letterCount : 0,
        alphabetText: state.addons.alphabet ? String(state.addons.alphabetText || '').trim().toUpperCase() : null,
        alphabetColor: state.addons.alphabet
          ? getLocalizedColorName(lang, state.addons.alphabetColor, getColorName(state.addons.alphabetColor))
          : null,
        caramel: state.addons.caramel,
        ganache: state.addons.ganache,
      },
      summaryLines: [
        { label: getText(lang, 'wixShapeSize'), value: `${shapeTitle} ${state.size}` },
        { label: getText(lang, 'wixFlavour'), value: flavourDisplayName },
        { label: getText(lang, 'wixPipingStyle'), value: styleLabel },
        { label: getText(lang, 'wixTopDesign'), value: topLayerSummary },
        {
          label: getText(lang, 'wixColours'),
          value: isRoundB
            ? `Body, Upper Swag, Shells & Pearls ${getLocalizedColorName(lang, WHITE_HEX)} / Crown, Rim, Border & Strings ${getLocalizedColorName(lang, state.zones.crown)}`
            : isHeartSingle
              ? `Body, Middle Piping & Upper Swag ${getLocalizedColorName(lang, WHITE_HEX)} / Crown, Rim, Border & Lower Swag ${getLocalizedColorName(lang, state.zones.crown)}`
              : isHeart
                ? `Base, Middle & Upper Swag ${getLocalizedColorName(lang, effectiveMiddleColor)} / Crown ${getLocalizedColorName(lang, state.zones.crown)} / Rim ${getLocalizedColorName(lang, effectiveRimColor)} / Bottom ${getLocalizedColorName(lang, effectiveBottomColor)}`
                : `Base ${getLocalizedColorName(lang, effectiveBaseColor)} / Crown ${getLocalizedColorName(lang, state.zones.crown)} / Middle ${getLocalizedColorName(lang, effectiveMiddleColor)} / Rim ${getLocalizedColorName(lang, effectiveRimColor)} / Bottom ${getLocalizedColorName(lang, effectiveBottomColor)} / Swags ${getLocalizedColorName(lang, effectiveSwagColor)}`,
        },
        {
          label: getText(lang, 'wixAddons'),
          value: pricing.addonLabels.join('; ') || getText(lang, 'wixNone'),
        },
      ],
    };

    const handoffUrl = buildWixCartHandoffUrl(spec, lang);

    // Option 2 (Standalone subdomain on Vercel): redirect straight to Wix cart handoff page
    if (window.parent === window) {
      setIsAddingToCart(true);
      pushToast(getText(lang, 'toastWixFallback'));
      window.location.href = handoffUrl;
      return;
    }

    // Option 1 (Embedded inside Wix iframe): send spec + handoffUrl over postMessage
    const payload = {
      type: 'TWENTYNINE_ADD_CUSTOM_CAKE',
      spec,
      handoffUrl,
    };

    setIsAddingToCart(true);
    window.parent.postMessage(payload, '*');
    if (window.top && window.top !== window.parent) {
      window.top.postMessage(payload, '*');
    }
    pushToast(getText(lang, 'toastWixSending'));

    if (cartTimeoutRef.current) clearTimeout(cartTimeoutRef.current);
    if (parentBridgeReadyRef.current) {
      cartTimeoutRef.current = setTimeout(() => {
        setIsAddingToCart(false);
        pushToast(getText(lang, 'toastWixTimeout'));
      }, 12000);
    } else {
      // Fallback when embedded in a Wix HTML iframe without an active Velo postMessage listener:
      // redirect to the /add-custom-cake handoff page after a short grace period.
      cartTimeoutRef.current = setTimeout(() => {
        pushToast(getText(lang, 'toastWixFallback'));
        try {
          if (window.top) {
            window.top.location.href = handoffUrl;
            return;
          }
        } catch {
          // Cross-origin iframe blocked top navigation; fall back to iframe/new-tab navigation
        }
        try {
          window.location.href = handoffUrl;
        } catch {
          setIsAddingToCart(false);
          pushToast(getText(lang, 'toastWixTimeout'));
        }
      }, 1500);
    }
  }, [
    isAddingToCart,
    pushToast,
    lang,
    activeFlavour,
    shapeTitle,
    isHeart,
    isHeartSingle,
    isRoundB,
    state.size,
    state.shape,
    state.addons.noSideSwag,
    state.addons.noBurnawayLayer,
    state.addons.flower,
    state.addons.flowerColorMode,
    state.addons.flowerColor1,
    state.addons.flowerColor2,
    state.addons.bow,
    state.addons.bowColor,
    state.addons.alphabet,
    state.addons.alphabetText,
    state.addons.alphabetColor,
    state.addons.caramel,
    state.addons.ganache,
    state.zones.crown,
    pricing.total,
    pricing.letterCount,
    pricing.addonLabels,
    styleLabel,
    extraColorCount,
    topLayerSummary,
    effectiveBaseColor,
    effectiveMiddleColor,
    effectiveRimColor,
    effectiveBottomColor,
    effectiveSwagColor,
  ]);

  const flavourDisplayName =
    getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;

  return (
    <div className="min-h-screen xl:h-dvh xl:overflow-hidden flex flex-col bg-porcelain text-espresso antialiased">
      <style>{`
        .paint-zone { cursor: pointer; transition: filter 0.14s ease, opacity 0.14s ease; }
        .mode-fill .paint-zone:hover { filter: drop-shadow(0 0 3.5px rgba(200, 109, 81, 0.92)) brightness(1.03); }
        .board-grid {
          background-color: #FCF9F5;
          background-image: radial-gradient(#E2D7C8 1px, transparent 1px);
          background-size: 18px 18px;
        }
      `}</style>

      <StudioHeader
        pricing={pricing}
        onReset={handleResetDesign}
        lang={lang}
        onSelectLang={setLang}
        storeUrl={WIX_STORE_URL}
      />

      <main className="relative z-20 flex-1 min-h-0 w-full px-3 sm:px-5 py-2.5 flex flex-col">
        <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[minmax(300px,3.3fr)_minmax(0,6.1fr)_minmax(260px,2.6fr)] gap-3 items-stretch">
          <StepsAccordion
            state={renderState}
            setState={setState}
            pricing={pricing}
            activeFlavour={activeFlavour}
            activeStep={activeStep}
            onStepChange={setActiveStep}
            isHeart={isHeart}
            isRoundA={isRoundA}
            isRoundB={isRoundB}
            isStyleASingle={isStyleASingle}
            isStyleAMulti={isStyleAMulti}
            isHeartSingle={isHeartSingle}
            isHeartMulti={isHeartMulti}
            isNozzleLocked={isNozzleLocked}
            lockedShellKeys={lockedShellKeys}
            isMultiColor={isMultiColor}
            tintedColors={tintedColors}
            extraColorCount={extraColorCount}
            extraColorCost={extraColorCost}
            effectiveBaseColor={effectiveBaseColor}
            effectiveMiddleColor={effectiveMiddleColor}
            onShapeChange={handleShapeChange}
            onPipingPreset={handlePipingPreset}
            onStyleAColorOption={handleStyleAColorOption}
            onHeartColorOption={handleHeartColorOption}
            lang={lang}
          />

          <CakeViewer
            state={renderState}
            setState={setState}
            shapeTitle={shapeTitle}
            styleLabel={styleLabel}
            colorModeBadgeText={colorModeBadgeText}
            isMultiColor={isMultiColor}
            isStyleASingle={isStyleASingle}
            isHeartSingle={isHeartSingle}
            isRoundB={isRoundB}
            effectiveBaseColor={effectiveBaseColor}
            topSvgInner={topSvgInner}
            sideSvgInner={sideSvgInner}
            onPaintZone={paintZone}
            onSelectSwatch={selectSwatch}
            canvasRef={canvasRef}
            strokesRef={strokesRef}
            resetSignal={resetSignal}
            lang={lang}
          />

          <SwatchSidebar
            state={renderState}
            setState={setState}
            pricing={pricing}
            activeStep={activeStep}
            onStepChange={setActiveStep}
            activeFlavour={activeFlavour}
            shapeTitle={shapeTitle}
            activeColor={state.activeColor}
            onSelectSwatch={selectSwatch}
            onPaintZone={paintZone}
            onApplySingleColorPreset={applySingleColorPreset}
            onUpdateCalendar={updateCalendar}
            onQuickDateChange={handleQuickDateChange}
            onPhotoUpload={handlePhotoUpload}
            isHeart={isHeart}
            isRoundB={isRoundB}
            isStyleASingle={isStyleASingle}
            isHeartSingle={isHeartSingle}
            isMultiColorPaidMode={isMultiColorPaidMode}
            isMultiColor={isMultiColor}
            effectiveBaseColor={effectiveBaseColor}
            effectiveMiddleColor={effectiveMiddleColor}
            extraColorCost={extraColorCost}
            lang={lang}
          />
        </div>
      </main>

      <footer className="sticky bottom-0 xl:static shrink-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand shadow-[0_-6px_24px_rgba(43,38,35,0.08)]">
        <div className="w-full px-3 sm:px-5 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
            <div className="shrink-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                {getText(lang, 'estimatedTotalFooter')}
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-espresso leading-none mt-0.5">
                HK${pricing.total.toLocaleString()}
              </p>
            </div>
            <div className="hidden md:block h-8 w-px bg-sand shrink-0" />
            <div className="hidden md:block text-xs text-taupe leading-snug min-w-0 flex-1">
              <p className="font-semibold text-espresso truncate">
                {getText(lang, 'footerSummaryLine', {
                  shapeTitle,
                  size: state.size,
                  serves: pricing.sizeObj.serves,
                  flavourName: flavourDisplayName,
                  styleLabel,
                })}
              </p>
              <p className="truncate">
                {getText(lang, 'footerTopLine', { topLayerSummary })}
                {pricing.addonLabels.length > 0
                  ? ` • ${getText(lang, 'footerAddonsPrefix')}${pricing.addonLabels.join(', ')}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto shrink-0">
            <button
              type="button"
              disabled={isAddingToCart}
              onClick={handleAddToWixCart}
              className="touch-manipulation min-h-[42px] inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl bg-espresso hover:bg-terracotta active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-wait"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>
                {isAddingToCart
                  ? getText(lang, 'addingToCartBtn')
                  : getText(lang, 'addToCartBtn')}
              </span>
            </button>
          </div>
        </div>
      </footer>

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
