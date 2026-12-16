import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ExternalLink, RefreshCw, Share2, ShoppingCart, X } from 'lucide-react';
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
import {
  getPreferredParentOrigin,
  isTrustedWixOrigin,
  sanitizeImageDataUrl,
  sanitizeOrderRef,
  validateUploadedImageFile,
} from './utils/security.js';
import { decodeDesignFromShareParam, isShortShareCode } from './utils/shareHelpers.js';
import { getSharedDesignParam } from '@/lib/server-fns';
import { buildSideViewInnerSvg, buildTopViewInnerSvg } from './utils/svgPiping.jsx';
import {
  buildCartBridgePayload,
  computeDesignFingerprint,
  generateOrderRef,
  isLegacyBridgeFalseRejection,
  sanitizeCartErrorMessage,
  WIX_CART_PAGE_URL,
  WIX_STORE_URL,
} from './utils/wixHandoff.js';
import CakeViewer from './components/CakeViewer.jsx';
import SharePreviewModal from './components/SharePreviewModal.jsx';
import FooterPrice from './components/FooterPrice.jsx';
import StepsProgressBar from './components/StepsProgressBar.jsx';
import StepsAccordion from './components/StepsAccordion.jsx';
import StudioHeader from './components/StudioHeader.jsx';
import SwatchSidebar from './components/SwatchSidebar.jsx';
import useDesignBackup from './hooks/useDesignBackup.js';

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
  const [cartSuccess, setCartSuccess] = useState(false);
  const [cartFallback, setCartFallback] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [activeStep, setActiveStep] = useState(1);

  const backupDesign = useDesignBackup();
  const cartTimeoutRef = useRef(null);
  const addedResetTimerRef = useRef(null);
  const readyPingTimersRef = useRef([]);
  const parentBridgeReadyRef = useRef(false);
  const parentOriginRef = useRef(null);
  const addingLockRef = useRef(false);
  const bridgeAckReceivedRef = useRef(false);
  const activeOrderRefRef = useRef(null);
  const lastDesignFingerprintRef = useRef('');
  const lastPendingPayloadRef = useRef(null);
  const lastLoadedShareParamRef = useRef('');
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
        : state.zones.swags;
  const effectiveSwagLowerColor = isHeartMulti
    ? state.zones.swagsLower || state.zones.swags
    : effectiveSwagColor;

  const effectiveZones = useMemo(
    () => ({
      ...state.zones,
      base: effectiveBaseColor,
      middle: effectiveMiddleColor,
      rim: effectiveRimColor,
      bottom: effectiveBottomColor,
      swags: effectiveSwagColor,
      swagsLower: effectiveSwagLowerColor,
    }),
    [
      state.zones,
      effectiveBaseColor,
      effectiveMiddleColor,
      effectiveRimColor,
      effectiveBottomColor,
      effectiveSwagColor,
      effectiveSwagLowerColor,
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

  const excludeSwags = Boolean(state.addons?.noSideSwag);
  const tintedColors = useMemo(
    () => getDistinctTintedColors(effectiveZones, { excludeSwags }),
    [effectiveZones, excludeSwags]
  );
  const extraColorCount = isMultiColorPaidMode ? Math.max(0, tintedColors.length - 1) : 0;
  const extraColorCost = extraColorCount * STYLE_A_EXTRA_COLOR_PRICE;
  const isMultiColor = useMemo(() => {
    if (isSingleColorMode || isRoundB) return false;
    if (isMultiColorPaidMode) return true;
    return isMultiColorZones(effectiveZones, { excludeSwags });
  }, [isSingleColorMode, isRoundB, isMultiColorPaidMode, effectiveZones, excludeSwags]);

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

  const applySharedDesignParam = useCallback((rawParam) => {
    const param = typeof rawParam === 'string' ? rawParam.trim() : '';
    if (!param || param === lastLoadedShareParamRef.current) return false;
    if (isShortShareCode(param)) {
      lastLoadedShareParamRef.current = param;
      getSharedDesignParam({ data: { id: param } })
        .then(({ d }) => {
          if (d) {
            lastLoadedShareParamRef.current = '';
            applySharedDesignParamRef.current?.(d);
          }
        })
        .catch(() => {});
      return true;
    }
    const decoded = decodeDesignFromShareParam(param);
    if (!decoded) return false;
    lastLoadedShareParamRef.current = param;
    if (decoded.lang) {
      setLang(decoded.lang);
    }
    setState((prev) => ({
      ...prev,
      ...decoded.statePatch,
    }));
    activeOrderRefRef.current = null;
    lastDesignFingerprintRef.current = '';
    return true;
  }, []);

  const applySharedDesignParamRef = useRef(applySharedDesignParam);
  applySharedDesignParamRef.current = applySharedDesignParam;

  const clearReadyPingTimers = useCallback(() => {
    if (readyPingTimersRef.current.length > 0) {
      for (const timerId of readyPingTimersRef.current) {
        clearTimeout(timerId);
      }
      readyPingTimersRef.current = [];
    }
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
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang');
      if (TRANSLATIONS[urlLang]) setLang(urlLang);
      const sharedParam = params.get('d');
      if (sharedParam) {
        applySharedDesignParam(sharedParam);
      }
    } catch {
      // Ignore malformed query strings
    }
  }, [applySharedDesignParam]);

  useEffect(() => {
    document.documentElement.lang =
      lang === 'zh-HK' ? 'zh-Hant-HK' : lang === 'zh-CN' ? 'zh-Hans-CN' : 'en';
  }, [lang]);

  useEffect(() => {
    if (window.parent === window) return undefined;

    const sendReadyPing = () => {
      if (parentBridgeReadyRef.current) return;
      const msg = { type: 'TWENTYNINE_BOARD_READY', version: 2 };
      const preferred = parentOriginRef.current || getPreferredParentOrigin();
      try {
        window.parent.postMessage(msg, preferred);
      } catch {
        // Ignore targetOrigin mismatch
      }
      // If referrer was stripped, emit one non-sensitive discovery ping to '*'
      if (!parentOriginRef.current && typeof document !== 'undefined' && !document.referrer) {
        try {
          window.parent.postMessage(msg, '*');
        } catch {
          // Ignore discovery ping errors
        }
      }
    };

    sendReadyPing();
    const t400 = setTimeout(sendReadyPing, 400);
    const t1200 = setTimeout(sendReadyPing, 1200);
    readyPingTimersRef.current = [t400, t1200];

    return () => {
      clearReadyPingTimers();
    };
  }, [clearReadyPingTimers]);

  useEffect(() => {
    const onPageShow = (event) => {
      if (event.persisted) {
        if (cartTimeoutRef.current) {
          clearTimeout(cartTimeoutRef.current);
          cartTimeoutRef.current = null;
        }
        addingLockRef.current = false;
        setIsAddingToCart(false);
      }
    };

    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  useEffect(() => {
    if (!cartFallback) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setCartFallback(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartFallback]);

  useEffect(() => {
    const onWixMessage = (event) => {
      if (!isTrustedWixOrigin(event.origin)) return;

      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'TWENTYNINE_WIX_BRIDGE_READY') {
        parentBridgeReadyRef.current = true;
        parentOriginRef.current = event.origin;
        clearReadyPingTimers();
        return;
      }

      if (data.type === 'TWENTYNINE_LOAD_SHARED_DESIGN') {
        parentBridgeReadyRef.current = true;
        parentOriginRef.current = event.origin;
        applySharedDesignParam(data.d);
        return;
      }

      if (data.type === 'TWENTYNINE_ADD_CUSTOM_CAKE_ACK') {
        const incomingOrderRef = sanitizeOrderRef(data.orderRef);
        if (
          incomingOrderRef &&
          activeOrderRefRef.current &&
          incomingOrderRef !== activeOrderRefRef.current
        ) {
          return;
        }

        parentBridgeReadyRef.current = true;
        parentOriginRef.current = event.origin;
        bridgeAckReceivedRef.current = true;
        clearReadyPingTimers();

        if (cartTimeoutRef.current) {
          clearTimeout(cartTimeoutRef.current);
          cartTimeoutRef.current = null;
        }

        cartTimeoutRef.current = setTimeout(() => {
          cartTimeoutRef.current = null;
          addingLockRef.current = false;
          setIsAddingToCart(false);
          pushToast(getText(lang, 'toastWixTimeout'));
          if (lastPendingPayloadRef.current) {
            setCartFallback({
              handoffUrl: lastPendingPayloadRef.current.handoffUrl,
              orderRef: lastPendingPayloadRef.current.orderRef,
              reason: 'timeout',
            });
          }
        }, 15000);
        return;
      }

      if (data.type !== 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT') return;

      const incomingOrderRef = sanitizeOrderRef(data.orderRef);
      if (
        incomingOrderRef &&
        activeOrderRefRef.current &&
        incomingOrderRef !== activeOrderRefRef.current
      ) {
        return;
      }

      parentBridgeReadyRef.current = true;
      parentOriginRef.current = event.origin;
      clearReadyPingTimers();

      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
        cartTimeoutRef.current = null;
      }

      addingLockRef.current = false;
      setIsAddingToCart(false);

      if (data.ok) {
        activeOrderRefRef.current = null;
        lastDesignFingerprintRef.current = '';
        lastPendingPayloadRef.current = null;
        setCartFallback(null);
        setCartSuccess(true);
        if (addedResetTimerRef.current) {
          clearTimeout(addedResetTimerRef.current);
        }
        addedResetTimerRef.current = setTimeout(() => {
          addedResetTimerRef.current = null;
          setCartSuccess(false);
        }, 2500);
        pushToast(
          data.duplicate ? getText(lang, 'toastCartAlreadyAdded') : getText(lang, 'toastWixAdded')
        );
      } else if (
        isLegacyBridgeFalseRejection(data, { ackReceived: bridgeAckReceivedRef.current })
      ) {
        const pending = lastPendingPayloadRef.current;
        activeOrderRefRef.current = null;
        lastDesignFingerprintRef.current = '';
        lastPendingPayloadRef.current = null;
        setCartSuccess(true);
        if (addedResetTimerRef.current) {
          clearTimeout(addedResetTimerRef.current);
        }
        addedResetTimerRef.current = setTimeout(() => {
          addedResetTimerRef.current = null;
          setCartSuccess(false);
        }, 3500);
        pushToast(getText(lang, 'toastWixAddedOpenCart'));
        if (pending) {
          setCartFallback({
            handoffUrl: pending.handoffUrl,
            cartPageUrl: WIX_CART_PAGE_URL,
            orderRef: pending.orderRef,
            reason: 'added_open_cart',
          });
        }
      } else {
        const safeError = sanitizeCartErrorMessage(data.error, getText(lang, 'toastWixFailed'));
        pushToast(safeError);
        if (lastPendingPayloadRef.current) {
          setCartFallback({
            handoffUrl: lastPendingPayloadRef.current.handoffUrl,
            cartPageUrl: WIX_CART_PAGE_URL,
            orderRef: lastPendingPayloadRef.current.orderRef,
            reason: 'error',
          });
        }
      }
    };

    window.addEventListener('message', onWixMessage);
    return () => {
      window.removeEventListener('message', onWixMessage);
      clearReadyPingTimers();
      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
        cartTimeoutRef.current = null;
      }
      if (addedResetTimerRef.current) {
        clearTimeout(addedResetTimerRef.current);
        addedResetTimerRef.current = null;
      }
    };
  }, [lang, pushToast, applySharedDesignParam, clearReadyPingTimers]);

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
      const next = isAlreadySelected
        ? { ...prev, activeColor: null, activeColorName: '' }
        : { ...prev, tool: 'fill', activeColor: hex, activeColorName: name || getColorName(hex) };
      if (isAlreadySelected) return next;

      // Single-colour modes and Style B pipe their grouped zones in one colour,
      // so picking a swatch recolours them straight away.
      const singleA =
        prev.shape === 'round' && prev.pipingStyle === 'A' && prev.styleAColorOption === 'single';
      const heartSingle =
        prev.shape === 'heart' && (prev.heartColorOption || 'single') === 'single';
      const roundB = prev.shape === 'round' && prev.pipingStyle === 'B';
      if (!singleA && !heartSingle && !roundB) return next;

      return {
        ...next,
        zones: singleA
          ? {
              ...prev.zones,
              base: getPaleBaseColor(hex),
              crown: hex,
              rim: hex,
              bottom: hex,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            }
          : heartSingle
            ? {
                ...prev.zones,
                base: WHITE_HEX,
                middle: WHITE_HEX,
                crown: hex,
                rim: hex,
                bottom: hex,
                swags: hex,
                swagsLower: hex,
              }
            : {
                ...prev.zones,
                base: WHITE_HEX,
                middle: WHITE_HEX,
                swags: WHITE_HEX,
                swagsLower: WHITE_HEX,
                crown: hex,
                rim: hex,
                bottom: hex,
              },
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
              swagsLower: WHITE_HEX,
            }
          : heartSingle
            ? {
                base: WHITE_HEX,
                middle: WHITE_HEX,
                crown: prev.activeColor,
                rim: prev.activeColor,
                bottom: prev.activeColor,
                swags: prev.activeColor,
                swagsLower: prev.activeColor,
              }
            : roundB
              ? {
                  base: WHITE_HEX,
                  middle: WHITE_HEX,
                  swags: WHITE_HEX,
                  swagsLower: WHITE_HEX,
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
                  swagsLower: prev.activeColor,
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
            swagsLower: groupedColor,
          },
        };
      }

      return {
        ...prev,
        heartColorOption: 'multi',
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
              swagsLower: groupedColor,
            },
          };
        }
        return next;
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
    const validation = validateUploadedImageFile(file);
    if (!validation.ok) {
      pushToast(
        validation.reason === 'too_large'
          ? getText(lang, 'toastPhotoTooLarge')
          : getText(lang, 'toastPhotoInvalidType')
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const safeDataUrl = sanitizeImageDataUrl(String(reader.result || ''));
      if (!safeDataUrl) {
        pushToast(getText(lang, 'toastPhotoInvalidType'));
        return;
      }
      if (target === 'top') {
        setState((prev) => ({ ...prev, topImage: safeDataUrl, topImageName: file.name }));
        pushToast(getText(lang, 'toastWaferLoaded'));
      } else {
        setState((prev) => ({ ...prev, revealImage: safeDataUrl, revealImageName: file.name }));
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
    if (addedResetTimerRef.current) {
      clearTimeout(addedResetTimerRef.current);
      addedResetTimerRef.current = null;
    }
    addingLockRef.current = false;
    activeOrderRefRef.current = null;
    lastDesignFingerprintRef.current = '';
    lastPendingPayloadRef.current = null;
    setIsAddingToCart(false);
    setCartSuccess(false);
    setCartFallback(null);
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

  const handleAddToWixCart = useCallback(() => {
    if (addingLockRef.current || isAddingToCart) return;

    const extras = Array.isArray(state.addons.extras) ? state.addons.extras : [];
    if (extras.length === 0) {
      setActiveStep(5);
      pushToast(getText(lang, 'toastExtrasMissing'));
      return;
    }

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
      zones: effectiveZones,
      topDesign: {
        mode: state.topMode,
        noBurnawayLayer: Boolean(state.addons?.noBurnawayLayer),
        calendar: state.topMode === 'calendar' ? state.calendar : null,
        message: state.topMode === 'message' ? state.topMsg : null,
        hasPhoto: Boolean(state.topImage),
        fileName: state.topImageName || '',
        summary: topLayerSummary,
      },
      revealDesign: {
        mode: state.revealMode,
        message: state.revealMode === 'message' ? state.revealMsg : null,
        hasPhoto: Boolean(state.revealImage),
        fileName: state.revealImageName || '',
      },
      topImageName: state.topImageName || '',
      revealImageName: state.revealImageName || '',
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
        extras,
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
                ? `Base ${getLocalizedColorName(lang, effectiveBaseColor)} / Crown ${getLocalizedColorName(lang, state.zones.crown)} / Middle ${getLocalizedColorName(lang, effectiveMiddleColor)} / Rim ${getLocalizedColorName(lang, effectiveRimColor)} / Bottom ${getLocalizedColorName(lang, effectiveBottomColor)} / ${state.addons?.noSideSwag ? `Swags ${getText(lang, 'noSideSwagLabel')}` : `Upper Swags ${getLocalizedColorName(lang, effectiveSwagColor)} / Lower Swags ${getLocalizedColorName(lang, effectiveSwagLowerColor)}`}`
                : `Base ${getLocalizedColorName(lang, effectiveBaseColor)} / Crown ${getLocalizedColorName(lang, state.zones.crown)} / Middle ${getLocalizedColorName(lang, effectiveMiddleColor)} / Rim ${getLocalizedColorName(lang, effectiveRimColor)} / Bottom ${getLocalizedColorName(lang, effectiveBottomColor)} / Swags ${state.addons?.noSideSwag ? getText(lang, 'noSideSwagLabel') : getLocalizedColorName(lang, effectiveSwagColor)}`,
        },
        {
          label: getText(lang, 'wixAddons'),
          value: pricing.addonLabels.join('; ') || getText(lang, 'wixNone'),
        },
        {
          label: getText(lang, 'extrasTitle'),
          value: extras.map((id) => getText(lang, `extraOptions.${id}`)).join('; '),
        },
      ],
    };

    const backupPromise = backupDesign('cart', renderState, lang, {
      total: pricing.total,
      summaryLines: spec.summaryLines,
    });

    const fingerprint = computeDesignFingerprint(spec);
    const orderRef =
      activeOrderRefRef.current && lastDesignFingerprintRef.current === fingerprint
        ? activeOrderRefRef.current
        : generateOrderRef();

    activeOrderRefRef.current = orderRef;
    lastDesignFingerprintRef.current = fingerprint;

    const payload = buildCartBridgePayload({ ...spec, orderRef }, lang);
    lastPendingPayloadRef.current = payload;

    // Standalone subdomain on Vercel: navigate directly to Wix cart handoff page
    if (window.parent === window) {
      addingLockRef.current = true;
      setIsAddingToCart(true);
      setCartFallback(null);
      pushToast(getText(lang, 'toastWixFallback'));
      // Give the Drive backup a moment to finish before leaving the page
      Promise.race([backupPromise, new Promise((r) => setTimeout(r, 4000))]).then(() =>
        window.location.assign(payload.handoffUrl)
      );
      return;
    }

    // Embedded inside Wix iframe (/burnawayboard): post v2 payload to window.parent ONLY
    addingLockRef.current = true;
    bridgeAckReceivedRef.current = false;
    setIsAddingToCart(true);
    setCartFallback(null);

    const targetOrigin = parentOriginRef.current || getPreferredParentOrigin();
    window.parent.postMessage(payload, targetOrigin);
    pushToast(getText(lang, 'toastWixSending'));

    if (cartTimeoutRef.current) clearTimeout(cartTimeoutRef.current);

    if (parentBridgeReadyRef.current) {
      cartTimeoutRef.current = setTimeout(() => {
        cartTimeoutRef.current = null;
        addingLockRef.current = false;
        setIsAddingToCart(false);
        pushToast(getText(lang, 'toastWixTimeout'));
        setCartFallback({
          handoffUrl: payload.handoffUrl,
          orderRef,
          reason: 'timeout',
        });
      }, 15000);
    } else {
      // Never auto-navigate inside an iframe: open accessible user-gesture fallback dialog
      cartTimeoutRef.current = setTimeout(() => {
        cartTimeoutRef.current = null;
        if (bridgeAckReceivedRef.current) return;
        addingLockRef.current = false;
        setIsAddingToCart(false);
        setCartFallback({
          handoffUrl: payload.handoffUrl,
          orderRef,
          reason: 'no_bridge',
        });
      }, 3500);
    }
  }, [
    isAddingToCart,
    backupDesign,
    renderState,
    pushToast,
    lang,
    activeFlavour,
    shapeTitle,
    isHeart,
    isHeartSingle,
    isRoundB,
    state.size,
    state.shape,
    state.topMode,
    state.calendar,
    state.topMsg,
    state.topImage,
    state.topImageName,
    state.revealMode,
    state.revealMsg,
    state.revealImage,
    state.revealImageName,
    state.addons.noSideSwag,
    state.addons.noBurnawayLayer,
    state.addons.flower,
    state.addons.flowerColorMode,
    state.addons.flowerColor1,
    state.addons.flowerColor2,
    state.addons.extras,
    state.addons.bow,
    state.addons.bowColor,
    state.addons.alphabet,
    state.addons.alphabetText,
    state.addons.alphabetColor,
    state.addons.caramel,
    state.addons.ganache,
    state.zones.crown,
    effectiveZones,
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
    effectiveSwagLowerColor,
  ]);

  const flavourDisplayName =
    getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;

  const openShare = () => {
    setShareModalOpen(true);
    backupDesign('share', renderState, lang, {
      total: pricing.total,
      shapeSize: `${shapeTitle} ${state.size}`,
      flavour: flavourDisplayName,
      pipingStyle: styleLabel,
      topDesign: topLayerSummary,
      addons: pricing.addonLabels,
      extras: state.addons.extras || [],
    });
  };

  return (
    <div className="app-shell-height overflow-hidden flex flex-col bg-porcelain text-espresso antialiased">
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

      <main className="relative z-20 flex-1 min-h-0 overflow-y-auto xl:overflow-hidden w-full px-2 sm:px-3.5 py-1.5 flex flex-col">
        <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[minmax(300px,3.3fr)_minmax(0,6.1fr)_minmax(260px,2.6fr)] gap-2 items-stretch">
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
            onOpenShare={openShare}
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

      <footer className="shrink-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand shadow-[0_-6px_24px_rgba(43,38,35,0.08)]">
        <StepsProgressBar activeStep={activeStep} onStepChange={setActiveStep} />
        <div className="w-full px-2.5 sm:px-5 py-1 sm:py-2 pb-[max(0.25rem,env(safe-area-inset-bottom))] sm:pb-[max(0.5rem,env(safe-area-inset-bottom))] flex flex-wrap items-center justify-between gap-1.5 sm:gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
            <FooterPrice pricing={pricing} lang={lang} />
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
              onClick={openShare}
              title={getText(lang, 'shareDesignTitle')}
              aria-label={getText(lang, 'shareDesignTitle')}
              className="touch-manipulation min-h-[30px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-2 rounded-lg sm:rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-cream text-espresso text-[11px] sm:text-sm font-semibold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
            >
              <Share2 className="w-4 h-4 text-terracotta shrink-0" />
              <span>{getText(lang, 'shareBtn')}</span>
            </button>

            <button
              type="button"
              disabled={isAddingToCart}
              onClick={handleAddToWixCart}
              className={`touch-manipulation min-h-[30px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 sm:px-5 py-1 sm:py-2 rounded-lg sm:rounded-xl active:scale-[0.98] text-white text-[11px] sm:text-sm font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 ${
                cartSuccess
                  ? 'bg-emerald-700 hover:bg-emerald-800'
                  : 'bg-espresso hover:bg-terracotta'
              }`}
            >
              {cartSuccess ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <ShoppingCart className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isAddingToCart
                  ? getText(lang, 'addingToCartBtn')
                  : cartSuccess
                    ? getText(lang, 'cartAddedBtn')
                    : getText(lang, 'addToCartBtn')}
              </span>
            </button>
          </div>
        </div>
      </footer>

      <SharePreviewModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        state={renderState}
        pricing={pricing}
        shapeTitle={shapeTitle}
        styleLabel={styleLabel}
        activeFlavour={activeFlavour}
        topSvgInner={topSvgInner}
        sideSvgInner={sideSvgInner}
        sketchCanvas={canvasRef.current}
        strokes={strokesRef.current}
        onDownloadFullSpec={handleDownloadPng}
        onCopyFullSpec={handleCopySpec}
        onToast={pushToast}
        lang={lang}
      />

      {cartFallback && (() => {
        const isAddedOpenCart = cartFallback.reason === 'added_open_cart';
        const isErrorOrTimeout =
          cartFallback.reason === 'error' || cartFallback.reason === 'timeout';
        const cartPageHref = cartFallback.cartPageUrl || WIX_CART_PAGE_URL;
        const dialogTitle = isAddedOpenCart
          ? getText(lang, 'cartAddedTitle')
          : isErrorOrTimeout
            ? getText(lang, 'cartErrorTitle')
            : getText(lang, 'cartFallbackTitle');
        const dialogDesc = isAddedOpenCart
          ? getText(lang, 'cartAddedDesc')
          : cartFallback.reason === 'timeout'
            ? getText(lang, 'cartTimeoutDesc')
            : cartFallback.reason === 'error'
              ? getText(lang, 'cartErrorDesc')
              : getText(lang, 'cartFallbackDesc');

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-fallback-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setCartFallback(null);
            }}
            className="fixed inset-0 z-50 bg-espresso/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md bg-porcelain border border-sand rounded-3xl shadow-card p-5 sm:p-6 text-espresso space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {isAddedOpenCart && (
                    <span className="mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                  <div>
                    <h2
                      id="cart-fallback-title"
                      className="font-serif text-lg sm:text-xl font-bold text-espresso leading-tight"
                    >
                      {dialogTitle}
                    </h2>
                    {cartFallback.orderRef && (
                      <p className="mt-1 font-mono text-xs text-taupe">
                        {getText(lang, 'cartOrderRefLabel')}:{' '}
                        <span className="font-semibold text-espresso">
                          {cartFallback.orderRef}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCartFallback(null)}
                  aria-label={getText(lang, 'closeBtn')}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-cream text-espresso transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-taupe leading-relaxed">{dialogDesc}</p>

              <div className="space-y-2.5 pt-1">
                {isAddedOpenCart ? (
                  <>
                    <a
                      href={cartPageHref}
                      target="_top"
                      onClick={() => setCartFallback(null)}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-espresso hover:bg-terracotta text-porcelain text-sm font-semibold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                    >
                      <ShoppingCart className="w-4 h-4 shrink-0" />
                      <span>{getText(lang, 'cartViewMyCartBtn')}</span>
                    </a>

                    <a
                      href={cartPageHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setCartFallback(null)}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-cream text-espresso text-xs sm:text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                    >
                      <ExternalLink className="w-4 h-4 text-terracotta shrink-0" />
                      <span>{getText(lang, 'cartViewMyCartNewTabBtn')}</span>
                    </a>

                    {cartFallback.handoffUrl && (
                      <div className="pt-1 text-center">
                        <a
                          href={cartFallback.handoffUrl}
                          target="_top"
                          onClick={() => setCartFallback(null)}
                          className="text-xs text-taupe underline underline-offset-2 hover:text-espresso transition"
                        >
                          {getText(lang, 'cartNotInCartReaddLink')}
                        </a>
                      </div>
                    )}
                  </>
                ) : isErrorOrTimeout ? (
                  <>
                    <a
                      href={cartPageHref}
                      target="_top"
                      onClick={() => setCartFallback(null)}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-espresso hover:bg-terracotta text-porcelain text-sm font-semibold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                    >
                      <ShoppingCart className="w-4 h-4 shrink-0" />
                      <span>{getText(lang, 'cartViewMyCartBtn')}</span>
                    </a>

                    {cartFallback.handoffUrl && (
                      <a
                        href={cartFallback.handoffUrl}
                        target="_top"
                        onClick={() => setCartFallback(null)}
                        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-cream text-espresso text-xs sm:text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                      >
                        <ExternalLink className="w-4 h-4 text-terracotta shrink-0" />
                        <span>{getText(lang, 'cartCompleteAddBtn')}</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setCartFallback(null);
                        handleAddToWixCart();
                      }}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-sand bg-cream/70 hover:border-terracotta hover:bg-cream text-espresso text-xs sm:text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                    >
                      <RefreshCw className="w-4 h-4 text-terracotta shrink-0" />
                      <span>{getText(lang, 'cartRetryBtn')}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <a
                      href={cartFallback.handoffUrl}
                      target="_top"
                      onClick={() => setCartFallback(null)}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-espresso hover:bg-terracotta text-porcelain text-sm font-semibold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                    >
                      <ShoppingCart className="w-4 h-4 shrink-0" />
                      <span>{getText(lang, 'cartOpenTopBtn')}</span>
                    </a>

                    <a
                      href={cartFallback.handoffUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setCartFallback(null)}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-cream text-espresso text-xs sm:text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                    >
                      <ExternalLink className="w-4 h-4 text-terracotta shrink-0" />
                      <span>{getText(lang, 'cartOpenNewTabBtn')}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setCartFallback(null);
                        handleAddToWixCart();
                      }}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-sand bg-cream/70 hover:border-terracotta hover:bg-cream text-espresso text-xs sm:text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                    >
                      <RefreshCw className="w-4 h-4 text-terracotta shrink-0" />
                      <span>{getText(lang, 'cartRetryBtn')}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}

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