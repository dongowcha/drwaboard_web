import { useCallback, useEffect, useRef, useState } from 'react';
import { Hand, Lock, Share2, ZoomIn } from 'lucide-react';
import {
  ALLOWED_ZONE_IDS,
  BUTTERCREAM_PALETTE,
  STYLE_A_SINGLE_GROUPED_IDS,
  VIEWER_ZOOM_LEVELS,
  WHITE_HEX,
  ZONES,
} from '../constants/cakeOptions.js';
import { getLocalizedColorName, getText } from '../i18n/translations.js';

const STYLE_B_GROUPED_ZONE_IDS = new Set(['crown', 'rim', 'swags', 'bottom']);

function getSimpleSwatchName(lang, hex, fallbackName) {
  if (!hex) return getText(lang, 'noColorSelected');
  return getLocalizedColorName(lang, hex, fallbackName || '');
}

export default function CakeViewer({
  state,
  setState,
  shapeTitle,
  styleLabel,
  colorModeBadgeText,
  isMultiColor,
  isStyleASingle,
  isHeartSingle = false,
  isRoundB = false,
  effectiveBaseColor,
  topSvgInner,
  sideSvgInner,
  onPaintZone,
  onSelectSwatch,
  onOpenShare,
  canvasRef,
  strokesRef,
  resetSignal,
  lang = 'en',
}) {
  const [hoverZoneLabel, setHoverZoneLabel] = useState('');
  const [isBurning, setIsBurning] = useState(false);
  const [showTapZonePicker, setShowTapZonePicker] = useState(false);

  const [zoomControlsOpen, setZoomControlsOpen] = useState(false);
  const [viewerZoom, setViewerZoom] = useState(1);
  const [panOnlyMode, setPanOnlyMode] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const viewportRef = useRef(null);
  const boardStageRef = useRef(null);
  const burnAnimRef = useRef(null);
  const panDragRef = useRef(null);
  const didDragRef = useRef(false);

  const zoomIndex = Math.max(0, VIEWER_ZOOM_LEVELS.indexOf(viewerZoom));
  const canZoomOut = zoomIndex > 0;
  const canZoomIn = zoomIndex < VIEWER_ZOOM_LEVELS.length - 1;
  const canPan = viewerZoom > 1;
  const activeColorLabel = getSimpleSwatchName(lang, state.activeColor, state.activeColorName);

  const getLocalizedZoneLabel = useCallback(
    (zoneId, fallbackLabel = '') => {
      const map = {
        base: getText(lang, 'zoneBase'),
        crown: getText(lang, 'zoneCrown'),
        middle: getText(lang, 'zoneMiddle'),
        rim: getText(lang, 'zoneRim'),
        bottom: getText(lang, 'zoneBottom'),
        swags: getText(lang, 'zoneSwags'),
      };
      return map[zoneId] || fallbackLabel;
    },
    [lang]
  );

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
    setPanOnlyMode(false);
    setIsPanning(false);
    setShowTapZonePicker(false);
    panDragRef.current = null;
    didDragRef.current = false;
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
      setPanOnlyMode(false);
      setIsPanning(false);
      panDragRef.current = null;
    }
  };

  const handleZoomIn = () => {
    setViewerZoom(VIEWER_ZOOM_LEVELS[Math.min(VIEWER_ZOOM_LEVELS.length - 1, zoomIndex + 1)]);
  };

  const handleTogglePan = () => {
    if (viewerZoom <= 1) {
      setViewerZoom(1.5);
      setPanOnlyMode(false);
      setHoverZoneLabel('');
      return;
    }
    setPanOnlyMode((prev) => {
      const next = !prev;
      if (next) setHoverZoneLabel('');
      return next;
    });
  };

  const handleViewportPointerDown = (e) => {
    if (!canPan || e.button > 0) return;
    const vp = viewportRef.current;
    if (!vp) return;
    didDragRef.current = false;
    vp.setPointerCapture?.(e.pointerId);
    panDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startScrollLeft: vp.scrollLeft,
      startScrollTop: vp.scrollTop,
      dragging: false,
    };
  };

  const handleViewportPointerMove = (e) => {
    const drag = panDragRef.current;
    const vp = viewportRef.current;
    if (!drag || !vp || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.dragging && Math.hypot(dx, dy) > 4) {
      drag.dragging = true;
      didDragRef.current = true;
      setIsPanning(true);
      setHoverZoneLabel('');
    }
    if (drag.dragging) {
      e.preventDefault();
      vp.scrollLeft = drag.startScrollLeft - dx;
      vp.scrollTop = drag.startScrollTop - dy;
    }
  };

  const handleViewportPointerUp = (e) => {
    const drag = panDragRef.current;
    if (!drag) return;
    if (e?.pointerId != null) {
      viewportRef.current?.releasePointerCapture?.(e.pointerId);
    }
    panDragRef.current = null;
    setIsPanning(false);
    setTimeout(() => {
      didDragRef.current = false;
    }, 0);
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
    if (panOnlyMode || isPanning || !state.activeColor) {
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
      setHoverZoneLabel(getText(lang, 'hoverGroupedLabel'));
      return;
    }
    if (isHeartSingle && STYLE_A_SINGLE_GROUPED_IDS.has(zoneId)) {
      setHoverZoneLabel(getText(lang, 'hoverHeartGroupedLabel'));
      return;
    }
    if (isHeartSingle && (zoneId === 'base' || zoneId === 'middle' || zoneId === 'swags')) {
      setHoverZoneLabel('');
      return;
    }
    if (isRoundB && STYLE_B_GROUPED_ZONE_IDS.has(zoneId)) {
      setHoverZoneLabel(getText(lang, 'hoverRoundBGroupedLabel'));
      return;
    }
    if (isRoundB && (zoneId === 'base' || zoneId === 'middle')) {
      setHoverZoneLabel('');
      return;
    }
    const found = ZONES.find((z) => z.id === zoneId);
    setHoverZoneLabel(found ? getLocalizedZoneLabel(found.id, found.label) : '');
  };

  const handleSvgMouseLeave = () => {
    setHoverZoneLabel('');
  };

  // Only paint when a swatch from the side swatch panel is currently selected
  const handleSvgClick = (e) => {
    if (panOnlyMode || didDragRef.current || !state.activeColor) return;
    const zoneEl = e.target?.closest?.('.paint-zone');
    const zoneId = zoneEl?.getAttribute?.('data-zone');
    if (zoneId && ALLOWED_ZONE_IDS.has(zoneId)) {
      e.stopPropagation();
      onPaintZone(zoneId, state.activeColor);
    }
  };

  return (
    <div className="order-1 xl:order-2 bg-white rounded-2xl border border-sand shadow-sm overflow-hidden flex flex-col min-w-0 xl:h-full xl:min-h-0">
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

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
          <div className="hidden sm:flex items-center gap-1">
            <span className="text-[10px] text-taupe">{getText(lang, 'viewerPaintLabel')}</span>
            {state.activeColor ? (
              <span
                className="w-3.5 h-3.5 rounded-full border border-espresso/20 shadow-inner inline-block"
                style={{ background: state.activeColor }}
              />
            ) : (
              <span className="w-3.5 h-3.5 rounded-full border border-dashed border-taupe/60 inline-block" />
            )}
            <span className="font-mono text-[10px] font-semibold text-espresso">
              {activeColorLabel}
            </span>
          </div>

          <div
            className="inline-flex items-center rounded-xl bg-white/95 border border-sand p-0.5 shadow-sm"
            role="group"
            aria-label="Cake view mode"
          >
            {[
              { id: 'dual', label: getText(lang, 'viewModeDual') },
              { id: 'top', label: getText(lang, 'viewModeTop') },
              { id: 'side', label: getText(lang, 'viewModeSide') },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, viewMode: v.id }))}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                  state.viewMode === v.id
                    ? 'bg-espresso text-white shadow-sm'
                    : 'text-taupe hover:text-espresso hover:bg-cream'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {onOpenShare && (
            <button
              type="button"
              onClick={onOpenShare}
              title={
                getText(lang, 'shareDesignTitle') ||
                (lang === 'zh-HK'
                  ? '分享或儲存蛋糕預覽圖'
                  : lang === 'zh-CN'
                    ? '分享或保存蛋糕预览图'
                    : 'Share or save cake preview')
              }
              aria-label={
                getText(lang, 'shareDesignTitle') ||
                (lang === 'zh-HK'
                  ? '分享或儲存蛋糕預覽圖'
                  : lang === 'zh-CN'
                    ? '分享或保存蛋糕预览图'
                    : 'Share or save cake preview')
              }
              className="inline-flex items-center justify-center gap-1 min-h-[28px] px-2 sm:px-2.5 py-0.5 rounded-xl border border-sand bg-white/95 hover:border-terracotta hover:bg-terracotta-soft/35 text-[10px] font-semibold text-espresso shadow-sm transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1"
            >
              <Share2 className="w-3.5 h-3.5 text-terracotta shrink-0" />
              <span className="hidden sm:inline">
                {getText(lang, 'shareBtn') || (lang === 'zh-HK' || lang === 'zh-CN' ? '分享' : 'Share')}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="relative board-grid select-none flex-1 flex flex-col min-h-[320px] sm:min-h-[380px] xl:min-h-0 overflow-hidden">
        <div className="absolute top-2 left-2 z-30 flex items-center gap-1 rounded-xl bg-white/95 backdrop-blur-sm border border-sand p-1 shadow-md">
          <button
            type="button"
            aria-expanded={zoomControlsOpen}
            aria-label={getText(lang, 'toggleZoomAria')}
            title={getText(lang, 'toggleZoomTitle')}
            onClick={() => setZoomControlsOpen((prev) => !prev)}
            className={`inline-flex items-center justify-center p-1.5 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
              zoomControlsOpen || viewerZoom > 1 || panOnlyMode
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
                aria-label={getText(lang, 'zoomOutAria')}
                title={getText(lang, 'zoomOutAria')}
                disabled={!canZoomOut}
                onClick={handleZoomOut}
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-sm font-bold text-espresso hover:bg-cream transition disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
              >
                -
              </button>
              <button
                type="button"
                aria-label={getText(lang, 'zoomInAria')}
                title={getText(lang, 'zoomInAria')}
                disabled={!canZoomIn}
                onClick={handleZoomIn}
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-sm font-bold text-espresso hover:bg-cream transition disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
              >
                +
              </button>
              <button
                type="button"
                aria-pressed={panOnlyMode}
                aria-label={getText(lang, 'panAria')}
                title={
                  viewerZoom > 1
                    ? panOnlyMode
                      ? getText(lang, 'panTitleZoomedOn')
                      : getText(lang, 'panTitleZoomedOff')
                    : getText(lang, 'panTitleDefault')
                }
                onClick={handleTogglePan}
                className={`w-7 h-7 inline-flex items-center justify-center rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                  panOnlyMode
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
            hoverZoneLabel && !panOnlyMode && !isPanning ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {getText(lang, 'hoverPaintPrompt', {
            zoneLabel: hoverZoneLabel || getText(lang, 'zoneBase'),
            colorName: activeColorLabel,
          })}
        </div>

        <div
          ref={viewportRef}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={handleViewportPointerUp}
          onPointerCancel={handleViewportPointerUp}
          className={`flex-1 overflow-auto flex touch-none ${
            canPan ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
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
              !panOnlyMode && state.activeColor ? 'mode-fill' : ''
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
                    {getText(lang, 'topViewHeading')}
                  </span>
                  <div
                    style={{
                      maxWidth: `${(state.viewMode === 'dual' ? 360 : 440) * viewerZoom}px`,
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
                    {getText(lang, 'sideViewHeading')}
                  </span>
                  <div
                    style={{
                      maxWidth: `${(state.viewMode === 'dual' ? 360 : 440) * viewerZoom}px`,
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
            <span aria-hidden="true">🔥</span> {getText(lang, 'burnLabel')}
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
            aria-label={getText(lang, 'burnAria')}
            className="flex-1 min-w-[80px] h-1.5 cursor-pointer accent-terracotta"
          />
          <span className="font-mono text-[11px] font-bold text-terracotta w-8 text-right">
            {state.burnPct}%
          </span>
          <button
            type="button"
            onClick={handleToggleBurnAnimation}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-espresso hover:bg-terracotta text-porcelain text-[10px] font-semibold transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1"
          >
            <span>{isBurning ? '⏸' : state.burnPct >= 99 ? '↺' : '▶'}</span>
            <span>
              {isBurning
                ? getText(lang, 'burnPause')
                : state.burnPct >= 99
                  ? getText(lang, 'burnReset')
                  : getText(lang, 'burnPlay')}
            </span>
          </button>
        </div>

        <div className="space-y-1.5 pt-1 border-t border-sand/70">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowTapZonePicker((prev) => !prev)}
              aria-expanded={showTapZonePicker}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-sand bg-white hover:border-terracotta text-[9px] font-bold uppercase tracking-wider text-taupe hover:text-espresso transition mr-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
            >
              {state.activeColor ? (
                <span
                  className="w-2.5 h-2.5 rounded-full border border-espresso/25 shrink-0"
                  style={{ background: state.activeColor }}
                />
              ) : (
                <span className="w-2.5 h-2.5 rounded-full border border-dashed border-taupe/60 shrink-0" />
              )}
              <span>{getText(lang, 'tapZoneToPaint')}</span>
            </button>

            {isStyleASingle ? (
              <>
                <button
                  type="button"
                  onClick={() => onPaintZone('crown')}
                  title={getText(lang, 'tapGroupedTitle', { activeColorName: activeColorLabel })}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-terracotta/50 bg-terracotta-soft/40 hover:border-terracotta text-[10px] font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                    style={{ background: state.zones.crown }}
                  />
                  <span>{getText(lang, 'tapGroupedBtn')}</span>
                </button>
                <span
                  title={getText(lang, 'lockedBaseTitle')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe"
                >
                  <Lock className="w-2.5 h-2.5 shrink-0" />
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                    style={{ background: effectiveBaseColor }}
                  />
                  <span>{getText(lang, 'lockedBaseText')}</span>
                </span>
                <span
                  title={getText(lang, 'lockedWhiteTitle')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe"
                >
                  <Lock className="w-2.5 h-2.5 shrink-0" />
                  <span>{getText(lang, 'lockedWhiteText')}</span>
                </span>
              </>
            ) : isHeartSingle ? (
              <>
                <button
                  type="button"
                  onClick={() => onPaintZone('crown')}
                  title={getText(lang, 'tapGroupedTitle', { activeColorName: activeColorLabel })}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-terracotta/50 bg-terracotta-soft/40 hover:border-terracotta text-[10px] font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                    style={{ background: state.zones.crown }}
                  />
                  <span>{getText(lang, 'tapHeartGroupedBtn')}</span>
                </button>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe">
                  <Lock className="w-2.5 h-2.5 shrink-0" />
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                    style={{ background: WHITE_HEX }}
                  />
                  <span>{getText(lang, 'tapHeartLockedWhite')}</span>
                </span>
              </>
            ) : isRoundB ? (
              <>
                <button
                  type="button"
                  onClick={() => onPaintZone('crown')}
                  title={getText(lang, 'tapGroupedTitle', { activeColorName: activeColorLabel })}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-terracotta/50 bg-terracotta-soft/40 hover:border-terracotta text-[10px] font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                    style={{ background: state.zones.crown }}
                  />
                  <span>{getText(lang, 'tapRoundBGroupedBtn')}</span>
                </button>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe">
                  <Lock className="w-2.5 h-2.5 shrink-0" />
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                    style={{ background: WHITE_HEX }}
                  />
                  <span>{getText(lang, 'tapRoundBLockedWhite')}</span>
                </span>
              </>
            ) : (
              ZONES.map((z) => {
                const label = getLocalizedZoneLabel(z.id, z.label);
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => onPaintZone(z.id)}
                    title={getText(lang, 'tapZoneBtnTitle', {
                      zoneLabel: label,
                      activeColorName: activeColorLabel,
                    })}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/30 text-[10px] font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                      style={{ background: state.zones[z.id] }}
                    />
                    <span>{label}</span>
                  </button>
                );
              })
            )}
          </div>

          {showTapZonePicker && (
            <div className="p-2 rounded-xl border border-terracotta/50 bg-white shadow-sm space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-espresso">
                  {getText(lang, 'tapPickerPrompt')}
                </span>
                <button
                  type="button"
                  onClick={() => setShowTapZonePicker(false)}
                  className="text-[10px] font-semibold text-taupe hover:text-espresso rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  {getText(lang, 'closeBtn')}
                </button>
              </div>
              <div className="grid grid-flow-row grid-cols-4 gap-1.5">
                {BUTTERCREAM_PALETTE.map((sw) => {
                  const active =
                    String(state.activeColor || '').toLowerCase() === sw.hex.toLowerCase();
                  const label = getSimpleSwatchName(lang, sw.hex, sw.name);
                  return (
                    <button
                      key={`viewer-tap-picker-${sw.hex}`}
                      type="button"
                      title={label}
                      aria-label={label}
                      onClick={() => {
                        onSelectSwatch?.(sw.hex, label);
                        setShowTapZonePicker(false);
                      }}
                      className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg border text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                        active
                          ? 'border-terracotta bg-terracotta-soft/40 ring-1 ring-terracotta shadow-sm'
                          : 'border-sand/80 bg-white hover:border-terracotta/70'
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
          )}
        </div>
      </div>
    </div>
  );
}
