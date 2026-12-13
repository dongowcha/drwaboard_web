import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import AddonsSection from './components/AddonsSection.jsx';
import CakeViewer from './components/CakeViewer.jsx';
import StepsAccordion from './components/StepsAccordion.jsx';
import StudioHeader from './components/StudioHeader.jsx';
import SwatchSidebar from './components/SwatchSidebar.jsx';

// Style B: crown, rim, bottom border piping & side-swag strings share one color group;
// cake body, middle, upper swag, shells between strings, and side-swag pearls stay white.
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
  const [isStep4Open, setIsStep4Open] = useState(false);

  const cartTimeoutRef = useRef(null);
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

  // Heart Single Color:
  // - body (base), middle piping & upper swag locked to WHITE_HEX
  // - crown, rim, bottom border & lower swag share z.crown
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

  // Initialize pricing early before any dependent callbacks or hooks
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
    document.documentElement.lang = lang === 'zh-HK' ? 'zh-Hant-HK' : 'en';
  }, [lang]);

  // Notify Wix parent container once mounted
  useEffect(() => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'TWENTYNINE_BOARD_READY' }, '*');
    }
    if (window.top && window.top !== window.parent) {
      window.top.postMessage({ type: 'TWENTYNINE_BOARD_READY' }, '*');
    }
  }, []);

  useEffect(() => {
    const onWixMessage = (event) => {
      const data = event.data;
      if (!data || data.type !== 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT') return;

      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
        cartTimeoutRef.current = null;
      }
      setIsAddingToCart(false);

      if (data.ok) {
        pushToast(
          lang === 'zh-HK'
            ? '已將自訂蛋糕加入購物車！'
            : 'Custom cake added to your Wix Cart!'
        );
      } else {
        pushToast(
          data.error ||
            (lang === 'zh-HK'
              ? '未能加入購物車，請重試。'
              : 'Could not add cake to cart. Please try again.')
        );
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
      ? lang === 'zh-HK'
        ? '心形 — 單色'
        : 'Heart — Single Color'
      : lang === 'zh-HK'
        ? '心形 — 多色'
        : 'Heart — Multi-Color'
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
      return lang === 'zh-HK' ? '無燒紙層' : 'No Burnaway Layer';
    }
    if (state.topMode === 'calendar') {
      const monthNames = (TRANSLATIONS[lang] || TRANSLATIONS.en).months;
      const monthName = monthNames[state.calendar.month];
      const dayOrdinal =
        lang === 'zh-HK' ? `${state.calendar.day}日` : ordinalSuffix(state.calendar.day);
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
    setIsStep4Open(false);
    setState(createDefaultState());
    setResetSignal((n) => n + 1);
    pushToast(getText(lang, 'toastReset'));
  };

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'zh-HK' : 'en'));
  };

  const topSvgInner = useMemo(() => buildTopViewInnerSvg(renderState), [renderState]);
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

    if (window.parent === window) {
      pushToast(getText(lang, 'toastWixFallback'));
      return;
    }

    const flavourDisplayName = getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;

    const payload = {
      type: 'TWENTYNINE_ADD_CUSTOM_CAKE',
      spec: {
        title: `Custom Burn Away Cake (${shapeTitle} ${state.size})`,
        total: pricing.total,
        currency: 'HKD',
        shape: state.shape,
        size: state.size,
        flavour: flavourDisplayName,
        pipingStyle: styleLabel,
        extraColorCount,
        addons: {
          noSideSwag: Boolean(state.addons?.noSideSwag),
          noBurnawayLayer: Boolean(state.addons?.noBurnawayLayer),
          flower: state.addons.flower,
          flowerColorMode: state.addons.flower ? state.addons.flowerColorMode || 'single' : null,
          flowerColor1: state.addons.flower ? getColorName(state.addons.flowerColor1) : null,
          flowerColor2:
            state.addons.flower && state.addons.flowerColorMode === 'double'
              ? getColorName(state.addons.flowerColor2)
              : null,
          bow: state.addons.bow,
          bowColor: state.addons.bow ? getColorName(state.addons.bowColor) : null,
          plaque: state.addons.plaque,
          alphabetLetters: state.addons.alphabet ? pricing.letterCount : 0,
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
              ? `Body, Upper Swag, Shells & Pearls ${getColorName(WHITE_HEX)} / Crown, Rim, Border & Strings ${getColorName(state.zones.crown)}`
              : isHeartSingle
                ? `Body, Middle Piping & Upper Swag ${getColorName(WHITE_HEX)} / Crown, Rim, Border & Lower Swag ${getColorName(state.zones.crown)}`
                : isHeart
                  ? `Base, Middle & Upper Swag ${getColorName(effectiveMiddleColor)} / Crown ${getColorName(state.zones.crown)} / Rim ${getColorName(effectiveRimColor)} / Bottom ${getColorName(effectiveBottomColor)}`
                  : `Base ${getColorName(effectiveBaseColor)} / Crown ${getColorName(state.zones.crown)} / Middle ${getColorName(effectiveMiddleColor)} / Rim ${getColorName(effectiveRimColor)} / Bottom ${getColorName(effectiveBottomColor)} / Swags ${getColorName(effectiveSwagColor)}`,
          },
          {
            label: getText(lang, 'wixAddons'),
            value: pricing.addonLabels.join('; ') || getText(lang, 'wixNone'),
          },
        ],
      },
    };

    setIsAddingToCart(true);
    window.parent.postMessage(payload, '*');
    if (window.top && window.top !== window.parent) {
      window.top.postMessage(payload, '*');
    }
    pushToast(getText(lang, 'toastWixSending'));

    if (cartTimeoutRef.current) clearTimeout(cartTimeoutRef.current);
    cartTimeoutRef.current = setTimeout(() => {
      setIsAddingToCart(false);
      pushToast(
        lang === 'zh-HK'
          ? '購物車未有回應，請檢查連線或重新載入頁面。'
          : 'No response from cart — please check your connection or refresh.'
      );
    }, 12000);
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
    state.addons.plaque,
    state.addons.alphabet,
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
        <StudioHeader
          pricing={pricing}
          onReset={handleResetDesign}
          lang={lang}
          onToggleLang={handleToggleLang}
        />

        <section className="relative z-20 max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-3 space-y-2.5">
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(310px,3.9fr)_minmax(0,5.6fr)_minmax(240px,2.5fr)] gap-3 items-stretch">
            <StepsAccordion
              state={renderState}
              setState={setState}
              pricing={pricing}
              activeFlavour={activeFlavour}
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
              onStep4OpenChange={setIsStep4Open}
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
              activeColor={state.activeColor}
              onSelectSwatch={selectSwatch}
              onPaintZone={paintZone}
              onApplySingleColorPreset={applySingleColorPreset}
              onUpdateCalendar={updateCalendar}
              onQuickDateChange={handleQuickDateChange}
              onPhotoUpload={handlePhotoUpload}
              isStep4Open={isStep4Open}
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
        </section>
      </div>

      <AddonsSection
        state={renderState}
        setState={setState}
        pricing={pricing}
        shapeTitle={shapeTitle}
        activeFlavour={activeFlavour}
        styleLabel={styleLabel}
        topLayerSummary={topLayerSummary}
        onAddToCart={handleAddToWixCart}
        isAddingToCart={isAddingToCart}
        lang={lang}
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
