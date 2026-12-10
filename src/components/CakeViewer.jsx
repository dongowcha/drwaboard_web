import { useCallback, useEffect, useRef, useState } from 'react';
import { Hand, Lock, ZoomIn } from 'lucide-react';
import {
  ALLOWED_ZONE_IDS,
  STYLE_A_SINGLE_GROUPED_IDS,
  VIEWER_ZOOM_LEVELS,
  ZONES,
} from '../constants/cakeOptions.js';

export default function CakeViewer({
  state,
  setState,
  shapeTitle,
  styleLabel,
  colorModeBadgeText,
  isMultiColor,
  isStyleASingle,
  effectiveBaseColor,
  topSvgInner,
  sideSvgInner,
  onPaintZone,
  canvasRef,
  strokesRef,
  resetSignal,
}) {
  const [hoverZoneLabel, setHoverZoneLabel] = useState('');
  const [isBurning, setIsBurning] = useState(false);

  const [zoomControlsOpen, setZoomControlsOpen] = useState(false);
  const [viewerZoom, setViewerZoom] = useState(1);
  const [panActive, setPanActive] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const viewportRef = useRef(null);
  const boardStageRef = useRef(null);
  const burnAnimRef = useRef(null);
  const panDragRef = useRef(null);

  const zoomIndex = Math.max(0, VIEWER_ZOOM_LEVELS.indexOf(viewerZoom));
  const canZoomOut = zoomIndex > 0;
  const canZoomIn = zoomIndex < VIEWER_ZOOM_LEVELS.length - 1;

  const stopBurnAnimation = useCallback(() => {
    if (burnAnimRef.current) {
      cancelAnimationFrame(burnAnimRef.current);
      burnAnimRef.current = null;
    }
    setIsBurning(false);
  }, []);

  const clearOverlayCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const stage = boardStageRef.current;
    if (!canvas || !stage) return;

    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
  }, [canvasRef]);

  useEffect(() => {
    if (!resetSignal) return;
    stopBurnAnimation();
    if (strokesRef?.current) {
      strokesRef.current = [];
    }
    setViewerZoom(1);
    setZoomControlsOpen(false);
    setPanActive(false);
    setIsPanning(false);
    panDragRef.current = null;
    clearOverlayCanvas();
  }, [resetSignal, stopBurnAnimation, strokesRef, clearOverlayCanvas]);

  useEffect(() => {
    return () => {
      if (burnAnimRef.current) cancelAnimationFrame(burnAnimRef.current);
    };
  }, []);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return undefined;
    const frameId = requestAnimationFrame(() => {
      vp.scrollLeft = Math.max(0, (vp.scrollWidth - vp.clientWidth) / 2);
      vp.scrollTop = Math.max(0, (vp.scrollHeight - vp.clientHeight) / 2);
    });
    return () => cancelAnimationFrame(frameId);
  }, [viewerZoom, state.viewMode]);

  useEffect(() => {
    clearOverlayCanvas();
    const stage = boardStageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => clearOverlayCanvas());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [clearOverlayCanvas, state.viewMode, viewerZoom]);

  const handleZoomOut = () => {
    const nextZoom = VIEWER_ZOOM_LEVELS[Math.max(0, zoomIndex - 1)];
    setViewerZoom(nextZoom);
    if (nextZoom <= 1) {
      setPanActive(false);
      setIsPanning(false);
    }
  };

  const handleZoomIn = () => {
    setViewerZoom(VIEWER_ZOOM_LEVELS[Math.min(VIEWER_ZOOM_LEVELS.length - 1, zoomIndex + 1)]);
  };

  const handleTogglePan = () => {
    setPanActive((prev) => {
      const next = !prev;
      if (next) {
        if (viewerZoom <= 1) setViewerZoom(1.5);
        setHoverZoneLabel('');
      } else {
        setIsPanning(false);
        panDragRef.current = null;
      }
      return next;
    });
  };

  const handleViewportPointerDown = (e) => {
    if (!panActive || viewerZoom <= 1) return;
    const vp = viewportRef.current;
    if (!vp) return;
    e.preventDefault();
    vp.setPointerCapture?.(e.pointerId);
    setIsPanning(true);
    panDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startScrollLeft: vp.scrollLeft,
      startScrollTop: vp.scrollTop,
    };
  };

  const handleViewportPointerMove = (e) => {
    const drag = panDragRef.current;
    const vp = viewportRef.current;
    if (!drag || !vp || drag.pointerId !== e.pointerId) return;
    e.preventDefault();
    vp.scrollLeft = drag.startScrollLeft - (e.clientX - drag.startX);
    vp.scrollTop = drag.startScrollTop - (e.clientY - drag.startY);
  };

  const handleViewportPointerUp = (e) => {
    const drag = panDragRef.current;
    if (!drag) return;
    if (e?.pointerId != null) {
      viewportRef.current?.releasePointerCapture?.(e.pointerId);
    }
    panDragRef.current = null;
    setIsPanning(false);
  };

  const handleToggleBurnAnimation = () => {
    if (isBurning) {
      stopBurnAnimation();
      return;
    }

    if (state.burnPct >= 99) {
      setState((prev) => ({ ...prev, burnPct: 0 }));
      return;
    }

    setIsBurning(true);
    const startPct = state.burnPct;
    const durationMs = Math.max(800, ((100 - startPct) / 100) * 2600);
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const nextPct = Math.round(startPct + (100 - startPct) * eased);
      setState((prev) => ({ ...prev, burnPct: nextPct }));

      if (t < 1) {
        burnAnimRef.current = requestAnimationFrame(step);
      } else {
        burnAnimRef.current = null;
        setIsBurning(false);
      }
    };

    burnAnimRef.current = requestAnimationFrame(step);
  };

  const handleSvgMouseMove = (e) => {
    if (panActive) {
      if (hoverZoneLabel) setHoverZoneLabel('');
      return;
    }
    const zoneEl = e.target?.closest?.('.paint-zone');
    const zoneId = zoneEl?.getAttribute?.('data-zone');
    if (!zoneId) {
      setHoverZoneLabel('');
      return;
    }
    if (isStyleASingle && STYLE_A_SINGLE_GROUPED_IDS.has(zoneId)) {
      setHoverZoneLabel('Crown + Rim + Bottom (+ Auto Pale Base)');
      return;
    }
    const found = ZONES.find((z) => z.id === zoneId);
    setHoverZoneLabel(found ? found.label : '');
  };

  const handleSvgMouseLeave = () => {
    setHoverZoneLabel('');
  };

  const handleSvgClick = (e) => {
    if (panActive) return;
    const zoneEl = e.target?.closest?.('.paint-zone');
    const zoneId = zoneEl?.getAttribute?.('data-zone');
    if (zoneId && ALLOWED_ZONE_IDS.has(zoneId)) {
      e.stopPropagation();
      onPaintZone(zoneId);
    }
  };

  return (
    <div className="order-1 xl:order-2 bg-white rounded-2xl border border-sand shadow-sm overflow-hidden flex flex-col min-w-0">
      <div className="px-3 py-2 bg-cream/60 border-b border-sand flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <span className="font-semibold text-espresso truncate">
            {shapeTitle} {state.size} • {styleLabel}
          </span>
          <span
            className={`hidden sm:inline-block px-1.5 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${
              isMultiColor
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-porcelain border-sand text-taupe'
            }`}
          >
            {colorModeBadgeText}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <div
            className="inline-flex rounded-lg bg-porcelain p-0.5 border border-sand/80"
            role="group"
            aria-label="Cake view mode"
          >
            {[
              { id: 'dual', label: 'Dual' },
              { id: 'top', label: 'Top' },
              { id: 'side', label: 'Side' },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, viewMode: v.id }))}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition ${
                  state.viewMode === v.id
                    ? 'bg-espresso text-white shadow-sm'
                    : 'text-taupe hover:text-espresso'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-1">
            <span className="text-[10px] text-taupe">Paint:</span>
            <span
              className="w-3.5 h-3.5 rounded-full border border-espresso/20 shadow-inner inline-block"
              style={{ background: state.activeColor }}
            />
            <span className="font-mono text-[10px] font-semibold text-espresso">
              {state.activeColorName}
            </span>
          </div>
        </div>
      </div>

      <div className="relative board-grid select-none flex-1 flex flex-col min-h-[290px] sm:min-h-[340px] max-h-[520px] overflow-hidden">
        <div className="absolute top-2 left-2 z-30 flex items-center gap-1 rounded-xl bg-white/95 backdrop-blur-sm border border-sand p-1 shadow-md">
          <button
            type="button"
            aria-expanded={zoomControlsOpen}
            aria-label="Toggle zoom buttons"
            title="Zoom cake preview"
            onClick={() => setZoomControlsOpen((prev) => !prev)}
            className={`inline-flex items-center justify-center p-1.5 rounded-lg transition ${
              zoomControlsOpen || viewerZoom > 1 || panActive
                ? 'bg-espresso text-white'
                : 'text-espresso hover:bg-cream'
            }`}
          >
            <ZoomIn className="w-3.5 h-3.5 shrink-0" />
          </button>

          {zoomControlsOpen && (
            <div className="inline-flex items-center gap-0.5 pl-1 border-l border-sand/80">
              <button
                type="button"
                aria-label="Zoom out"
                title="Zoom out"
                disabled={!canZoomOut}
                onClick={handleZoomOut}
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-sm font-bold text-espresso hover:bg-cream transition disabled:opacity-35 disabled:cursor-not-allowed"
              >
                -
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                title="Zoom in"
                disabled={!canZoomIn}
                onClick={handleZoomIn}
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-sm font-bold text-espresso hover:bg-cream transition disabled:opacity-35 disabled:cursor-not-allowed"
              >
                +
              </button>
              <button
                type="button"
                aria-pressed={panActive}
                aria-label="Move zoomed image with palm"
                title="Drag zoomed cake around"
                disabled={viewerZoom <= 1 && !panActive}
                onClick={handleTogglePan}
                className={`w-7 h-7 inline-flex items-center justify-center rounded-lg transition disabled:opacity-35 disabled:cursor-not-allowed ${
                  panActive
                    ? 'bg-terracotta text-white shadow-sm'
                    : 'text-espresso hover:bg-cream'
                }`}
              >
                <Hand className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          )}
        </div>

        <div
          className={`pointer-events-none transition-opacity duration-150 absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-2.5 py-0.5 rounded-full bg-espresso/90 text-porcelain text-[10px] font-semibold shadow-md whitespace-nowrap ${
            hoverZoneLabel && !panActive ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Click to paint {hoverZoneLabel || 'Cake Base'} → {state.activeColorName}
        </div>

        <div
          ref={viewportRef}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={handleViewportPointerUp}
          onPointerCancel={handleViewportPointerUp}
          className={`flex-1 overflow-auto flex touch-none ${
            panActive && viewerZoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
          }`}
        >
          <div
            ref={boardStageRef}
            onMouseLeave={handleSvgMouseLeave}
            style={{
              width: `${viewerZoom * 100}%`,
              minWidth: `${viewerZoom * 100}%`,
              minHeight: `${viewerZoom * 100}%`,
            }}
            className={`relative m-auto px-2 py-3 sm:px-4 sm:py-4 flex items-center justify-center transition-[width,min-width,min-height] duration-200 ${
              !panActive ? 'mode-fill' : ''
            }`}
          >
            <div
              className={`w-full grid gap-2 sm:gap-4 items-center justify-items-center relative z-0 ${
                state.viewMode === 'dual' ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {state.viewMode !== 'side' && (
                <div className="w-full flex flex-col items-center min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-taupe mb-0.5">
                    Top View
                  </span>
                  <div
                    style={{
                      maxWidth: `${(state.viewMode === 'dual' ? 270 : 320) * viewerZoom}px`,
                    }}
                    className="w-full aspect-square flex items-center justify-center"
                  >
                    <svg
                      viewBox="0 0 360 360"
                      className="w-full h-full overflow-visible"
                      onMouseMove={handleSvgMouseMove}
                      onMouseLeave={handleSvgMouseLeave}
                      onClick={handleSvgClick}
                      dangerouslySetInnerHTML={{ __html: topSvgInner }}
                    />
                  </div>
                </div>
              )}

              {state.viewMode !== 'top' && (
                <div className="w-full flex flex-col items-center min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-taupe mb-0.5">
                    Side Elevation
                  </span>
                  <div
                    style={{
                      maxWidth: `${(state.viewMode === 'dual' ? 270 : 320) * viewerZoom}px`,
                    }}
                    className="w-full aspect-square flex items-center justify-center"
                  >
                    <svg
                      viewBox="0 0 360 360"
                      className="w-full h-full overflow-visible"
                      onMouseMove={handleSvgMouseMove}
                      onMouseLeave={handleSvgMouseLeave}
                      onClick={handleSvgClick}
                      dangerouslySetInnerHTML={{ __html: sideSvgInner }}
                    />
                  </div>
                </div>
              )}
            </div>

            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full z-10 pointer-events-none"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-sand bg-porcelain/90 px-2.5 sm:px-3.5 py-2 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-espresso inline-flex items-center gap-1 shrink-0">
            <span aria-hidden="true">🔥</span> Burn
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={state.burnPct}
            onChange={(e) => {
              stopBurnAnimation();
              setState((prev) => ({ ...prev, burnPct: Number(e.target.value) }));
            }}
            aria-label="Burn away progress"
            className="flex-1 min-w-[80px] h-1.5 cursor-pointer accent-terracotta"
          />
          <span className="font-mono text-[11px] font-bold text-terracotta w-8 text-right">
            {state.burnPct}%
          </span>
          <button
            type="button"
            onClick={handleToggleBurnAnimation}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-espresso hover:bg-terracotta text-porcelain text-[10px] font-semibold transition shrink-0"
          >
            <span>{isBurning ? '⏸' : state.burnPct >= 99 ? '↺' : '▶'}</span>
            <span>{isBurning ? 'Pause' : state.burnPct >= 99 ? 'Reset' : 'Burn'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-sand/70">
          <span className="text-[9px] font-bold uppercase tracking-wider text-taupe mr-0.5 hidden sm:inline">
            Tap zone to paint:
          </span>
          {isStyleASingle ? (
            <>
              <button
                type="button"
                onClick={() => onPaintZone('crown')}
                title={`Paint Crown, Rim & Bottom together with ${state.activeColorName} (auto-updates pale Cake Base)`}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-terracotta/50 bg-terracotta-soft/40 hover:border-terracotta text-[10px] font-semibold text-espresso transition"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                  style={{ background: state.zones.crown }}
                />
                <span>Crown + Rim + Bottom</span>
              </button>
              <span
                title="Fixed to a pale tint of the chosen piping colour in Style A Single Color"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe"
              >
                <Lock className="w-2.5 h-2.5 shrink-0" />
                <span
                  className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                  style={{ background: effectiveBaseColor }}
                />
                <span>Base: Auto Pale</span>
              </span>
              <span
                title="Fixed white in Style A Single Color"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe"
              >
                <Lock className="w-2.5 h-2.5 shrink-0" />
                <span>Middle &amp; Swags: White</span>
              </span>
            </>
          ) : (
            ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => onPaintZone(z.id)}
                title={`Paint ${z.label} with ${state.activeColorName}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/30 text-[10px] font-semibold text-espresso transition"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                  style={{ background: state.zones[z.id] }}
                />
                <span>{z.label}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
```[cite: 8, 9]

### `src/BurnAwayBoard.jsx`

```jsx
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
```[cite: 8, 9]

### `index.html`, `package.json`, `src/main.jsx`, and `vercel.json`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Twenty Nine Cake Studio — Burn Away Cake Customizer</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```[cite: 7, 8, 9]

```json
{
  "name": "twentynine-burnaway-board",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.460.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.15",
    "vite": "^6.0.1"
  }
}
```[cite: 7, 8, 9]

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import BurnAwayBoard from './BurnAwayBoard.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BurnAwayBoard />
  </React.StrictMode>
);
```[cite: 7, 8, 9]

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```[cite: 7, 8, 9]

Let me know if you also want the remaining helper/component files (`StepsAccordion.jsx`, `AddonsSection.jsx`, `StudioHeader.jsx`, `SwatchSidebar.jsx`, `MiniColorControl.jsx`, `cakeOptions.js`, `colorAndFormat.js`, `svgPiping.jsx`, `exportHelpers.js`, `tailwind.config.js`, `vite.config.js`, `postcss.config.js`, `src/index.css`) pasted directly here.
