import { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, Hand, Lock, PaintBucket, PenTool, ZoomIn } from 'lucide-react';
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
  const [brushSize, setBrushSize] = useState(4);
  const [sketchColor, setSketchColor] = useState('#C86D51');
  const [strokeCount, setStrokeCount] = useState(0);
  const [isBurning, setIsBurning] = useState(false);

  const [zoomControlsOpen, setZoomControlsOpen] = useState(false);
  const [viewerZoom, setViewerZoom] = useState(1);
  const [panActive, setPanActive] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const viewportRef = useRef(null);
  const boardStageRef = useRef(null);
  const drawingRef = useRef(false);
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

  const redrawCanvas = useCallback(() => {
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

    for (const stroke of strokesRef.current) {
      if (!stroke.points || stroke.points.length === 0) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = stroke.tool === 'eraser' ? stroke.size * 2.2 : stroke.size;
      ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = stroke.color;

      ctx.beginPath();
      const first = stroke.points[0];
      ctx.moveTo(first.x * w, first.y * h);
      if (stroke.points.length === 1) {
        ctx.lineTo(first.x * w + 0.1, first.y * h + 0.1);
      } else {
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x * w, stroke.points[i].y * h);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
  }, [canvasRef, strokesRef]);

  useEffect(() => {
    if (!resetSignal) return;
    stopBurnAnimation();
    strokesRef.current = [];
    setStrokeCount(0);
    setViewerZoom(1);
    setZoomControlsOpen(false);
    setPanActive(false);
    setIsPanning(false);
    panDragRef.current = null;
    redrawCanvas();
  }, [resetSignal, stopBurnAnimation, strokesRef, redrawCanvas]);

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
    redrawCanvas();
    const stage = boardStageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => redrawCanvas());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [redrawCanvas, state.viewMode, viewerZoom]);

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

  const getNormalizedPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width))),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handleCanvasPointerDown = (e) => {
    if (state.tool === 'fill' || panActive) return;
    e.preventDefault();
    canvasRef.current?.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    const pt = getNormalizedPoint(e);
    strokesRef.current.push({
      tool: state.tool,
      color: sketchColor,
      size: brushSize,
      points: [pt],
    });
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  };

  const handleCanvasPointerMove = (e) => {
    if (!drawingRef.current || state.tool === 'fill' || panActive) return;
    e.preventDefault();
    const current = strokesRef.current[strokesRef.current.length - 1];
    if (!current) return;
    current.points.push(getNormalizedPoint(e));
    redrawCanvas();
  };

  const handleCanvasPointerUp = () => {
    drawingRef.current = false;
  };

  const handleUndoSketch = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current.pop();
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  };

  const handleClearSketch = () => {
    strokesRef.current = [];
    setStrokeCount(0);
    redrawCanvas();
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
    if (state.tool !== 'fill' || panActive) {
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
    if (state.tool !== 'fill' || panActive) return;
    const zoneEl = e.target?.closest?.('.paint-zone');
    const zoneId = zoneEl?.getAttribute?.('data-zone');
    if (zoneId && ALLOWED_ZONE_IDS.has(zoneId)) {
      e.stopPropagation();
      onPaintZone(zoneId);
    }
  };

  return (
    <>
      {/* Viewer Toolbar */}
      <div className="bg-white rounded-xl border border-sand px-2.5 py-1.5 shadow-sm flex flex-wrap items-center justify-between gap-2 xl:col-span-3">
        <div className="inline-flex rounded-lg bg-cream p-0.5 border border-sand/80" role="group">
          {[
            { id: 'dual', label: 'Dual' },
            { id: 'top', label: 'Top' },
            { id: 'side', label: 'Side' },
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setState((prev) => ({ ...prev, viewMode: v.id }))}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                state.viewMode === v.id ? 'bg-espresso text-white' : 'text-taupe hover:text-espresso'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-lg bg-cream p-0.5 border border-sand/80" role="group">
          {[
            { id: 'fill', label: 'Fill', Icon: PaintBucket },
            { id: 'pen', label: 'Draw', Icon: PenTool },
            { id: 'eraser', label: 'Eraser', Icon: Eraser },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id !== 'fill') {
                  setPanActive(false);
                  setIsPanning(false);
                }
                setState((prev) => ({ ...prev, tool: id }));
              }}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition ${
                state.tool === id ? 'bg-terracotta text-white' : 'text-taupe hover:text-espresso'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <label className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-taupe">
            <span>Brush</span>
            <input
              type="range"
              min="2"
              max="16"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-12 h-1.5 cursor-pointer accent-terracotta"
            />
          </label>
          <input
            type="color"
            value={sketchColor}
            onChange={(e) => setSketchColor(e.target.value)}
            title="Freehand sketch ink color"
            className="w-5 h-5 rounded border border-sand cursor-pointer bg-transparent p-0"
          />
          <button
            type="button"
            disabled={strokeCount === 0}
            onClick={handleUndoSketch}
            className="px-2 py-1 rounded-md border border-sand bg-porcelain hover:border-terracotta text-[10px] font-semibold text-espresso transition disabled:opacity-40"
          >
            Undo
          </button>
          <button
            type="button"
            disabled={strokeCount === 0}
            onClick={handleClearSketch}
            className="px-2 py-1 rounded-md border border-sand bg-porcelain hover:border-terracotta text-[10px] font-semibold text-taupe hover:text-espresso transition disabled:opacity-40"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Center Stage */}
      <div className="order-1 xl:order-2 bg-white rounded-2xl border border-sand shadow-sm overflow-hidden flex flex-col min-w-0">
        <div className="px-3 py-1.5 bg-cream/60 border-b border-sand flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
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
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] text-taupe hidden sm:inline">Paint:</span>
            <span
              className="w-3.5 h-3.5 rounded-full border border-espresso/20 shadow-inner inline-block"
              style={{ background: state.activeColor }}
            />
            <span className="font-mono text-[10px] font-semibold text-espresso">
              {state.activeColorName}
            </span>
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
              hoverZoneLabel && state.tool === 'fill' && !panActive ? 'opacity-100' : 'opacity-0'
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
                state.tool === 'fill' && !panActive ? 'mode-fill' : ''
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
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                className={`absolute inset-0 w-full h-full z-10 touch-none ${
                  state.tool === 'fill' || panActive
                    ? 'pointer-events-none'
                    : state.tool === 'eraser'
                      ? 'cursor-cell'
                      : 'cursor-crosshair'
                }`}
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
    </>
  );
}
