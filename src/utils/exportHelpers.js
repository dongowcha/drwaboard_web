import {
  FIXED_BOARD_COLOR,
  FLOWER_DOUBLE_PRICE,
  FLOWER_SINGLE_PRICE,
  MONTH_NAMES,
  STYLE_A_EXTRA_COLOR_PRICE,
  WHITE_HEX,
} from '../constants/cakeOptions.js';
import {
  buildEmbeddedFontCss,
  formatColorLabel,
  getSideSwagsPatternDesc,
  loadSvgImage,
  ordinalSuffix,
  toIsoDate,
} from './colorAndFormat.js';

export function buildWhatsAppSummary({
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
  strokes,
}) {
  const noSideSwag = Boolean(state.addons?.noSideSwag);
  const noBurnawayLayer = Boolean(state.addons?.noBurnawayLayer);
  const sideSwagDesc = getSideSwagsPatternDesc(state.shape, state.pipingStyle);

  const colorModeLine = isStyleASingle
    ? 'Style A — Single Color & Fixed Shell Nozzle (Crown + Rim + Bottom grouped; Cake Base auto pale tint; Middle & Swags fixed White)'
    : isStyleAMulti
      ? `Style A — Multi-Color & Fixed Shell Nozzle (${tintedColors.length} tinted colour${tintedColors.length === 1 ? '' : 's'}, ${
          extraColorCount > 0
            ? `${extraColorCount} extra × HK$${STYLE_A_EXTRA_COLOR_PRICE} = +HK$${extraColorCost}`
            : '1st colour included, +HK$0'
        })`
      : isMultiColor
        ? 'Multi-Color Custom (Inquire for quote)'
        : '1-Color Standard';

  const pipingAndColorLines = [
    `  • Cake Base: ${formatColorLabel(effectiveBaseColor)}${
      isStyleASingle ? ' [Auto Pale Tint of Piping]' : ''
    }`,
    `  • Crown Piping (Top): ${crownMeta.name} (${crownMeta.nozzle}) — ${formatColorLabel(state.zones.crown)}${
      isStyleASingle ? ' [Grouped w/ Rim & Bottom]' : ''
    }`,
    `  • Middle Piping (Mid): ${middleMeta.name} (${middleMeta.nozzle}) — ${formatColorLabel(
      effectiveMiddleColor
    )}${isStyleASingle ? ' [Fixed White]' : ''}`,
    `  • Rim Piping (Lower): ${rimMeta.name} (${rimMeta.nozzle}) — ${formatColorLabel(state.zones.rim)}${
      isStyleASingle ? ' [Grouped w/ Crown & Bottom]' : ''
    }`,
    `  • Bottom Border: ${bottomBorderMeta.name} (${bottomBorderMeta.nozzle}) — ${formatColorLabel(state.zones.bottom)}${
      isStyleASingle ? ' [Grouped w/ Crown & Rim]' : ''
    }`,
    noSideSwag
      ? '  • Side Swags: None (No side swag selected)'
      : state.shape === 'heart' && state.heartColorOption === 'multi'
        ? `  • Side Swags: ${sideSwagDesc} — Upper ${formatColorLabel(effectiveSwagColor)} / Lower ${formatColorLabel(state.zones.swagsLower || effectiveSwagColor)}`
        : `  • Side Swags: ${sideSwagDesc} — ${formatColorLabel(effectiveSwagColor)}${
            isStyleASingle ? ' [Fixed White]' : ''
          }`,
    `  • Cake Board: ${FIXED_BOARD_COLOR} (fixed)`,
  ];

  const topDesignLines = [];
  if (noBurnawayLayer) {
    topDesignLines.push(
      '  • Design Type: No Burnaway Layer (direct buttercream top — wafer burn layer omitted)'
    );
  } else if (state.topMode === 'calendar') {
    const mName = MONTH_NAMES[state.calendar.month];
    topDesignLines.push(
      `  • Design Type: Full Month Calendar`,
      `  • Month & Year: ${mName} ${state.calendar.year}`,
      `  • Special Date: ${mName} ${ordinalSuffix(state.calendar.day)}, ${state.calendar.year} (${toIsoDate(
        state.calendar.year,
        state.calendar.month,
        state.calendar.day
      )})`,
      `  • Heart Highlight: ${
        state.calendar.heartEnabled
          ? `Yes (Circled on ${ordinalSuffix(state.calendar.day)}) — Heart Colour: ${formatColorLabel(state.calendar.heartColor)}`
          : 'Off (No heart circle)'
      }`,
      `  • Heading Font: ${state.calendar.font} | Grid Font: Quicksand`,
      `  • Text Colour: ${formatColorLabel(state.calendar.color)}`
    );
  } else if (state.topMode === 'message') {
    topDesignLines.push(
      `  • Design Type: Custom Message`,
      `  • Wording: "${(state.topMsg.text || '').replace(/\r?\n/g, ' / ')}"`,
      `  • Font: ${state.topMsg.font} (${state.topMsg.size}px)`,
      `  • Text Colour: ${formatColorLabel(state.topMsg.color)}`
    );
  } else {
    topDesignLines.push(
      `  • Design Type: Custom Uploaded Photo`,
      `  • File: ${state.topImage ? state.topImageName || 'Uploaded image' : 'Pending photo upload'}`
    );
  }

  const revealDesignLines = [];
  if (state.revealMode === 'message') {
    revealDesignLines.push(
      `  • Design Type: Reveal Message`,
      `  • Wording: "${(state.revealMsg.text || '').replace(/\r?\n/g, ' / ')}"`,
      `  • Font: ${state.revealMsg.font} (${state.revealMsg.size}px)`,
      `  • Text Colour: ${formatColorLabel(state.revealMsg.color)}`
    );
  } else {
    revealDesignLines.push(
      `  • Design Type: Uploaded Reveal Photo`,
      `  • File: ${state.revealImage ? state.revealImageName || 'Uploaded image' : 'Pending photo upload'}`
    );
  }

  const detailedAddons = [];
  if (state.addons.flower) {
    const isDoubleFlower = state.addons.flowerColorMode === 'double';
    const flowerPrice = isDoubleFlower ? FLOWER_DOUBLE_PRICE : FLOWER_SINGLE_PRICE;
    const c1Label = formatColorLabel(state.addons.flowerColor1 || '#F7C8D6');
    const c2Label = formatColorLabel(state.addons.flowerColor2 || WHITE_HEX);
    detailedAddons.push(
      isDoubleFlower
        ? `  • Flower Decoration — Double Color (+HK$${flowerPrice}) — ${c1Label} + ${c2Label}`
        : `  • Flower Decoration — Single Color (+HK$${flowerPrice}) — ${c1Label}`
    );
  }
  if (state.addons.bow) {
    detailedAddons.push(
      `  • Bow / Ribbon Decoration (+HK$40) — Ribbon Colour: ${formatColorLabel(state.addons.bowColor)}`
    );
  }
  if (state.addons.plaque) {
    detailedAddons.push(
      `  • Fondant Plaque (+HK$50) — Wording: "${state.addons.plaqueText || 'Plaque'}" | Font: ${
        state.addons.plaqueFont
      } | Text Colour: ${formatColorLabel(state.addons.plaqueColor)}`
    );
  }
  if (state.addons.alphabet) {
    const letters = (state.addons.alphabetText || '').toUpperCase();
    const cost = pricing.letterCount * 12;
    detailedAddons.push(
      `  • Fondant Alphabet on Board (+HK$${cost}) — Text: "${letters}" (${pricing.letterCount} letters × HK$12) | Font: Fredoka | Colour: ${formatColorLabel(
        state.addons.alphabetColor
      )}`
    );
  }
  if (state.addons.caramel) detailedAddons.push('  • Salty Caramel Sauce (+HK$20)');
  if (state.addons.ganache) detailedAddons.push('  • Chocolate Ganache (+HK$20)');

  const penStrokes = (strokes || []).filter((s) => s.tool === 'pen');
  const sketchColors = Array.from(new Set(penStrokes.map((s) => String(s.color || '').toUpperCase())));

  const priceLines = pricing.items.map(
    (item) => `  • ${item.label}: HK$${item.amount.toLocaleString()}`
  );

  return [
    '🎂 *Twenty Nine Cake Studio — Burn Away Cake Spec*',
    '',
    '*1. CAKE BASE & FLAVOUR*',
    `  • Shape & Size: ${shapeTitle} ${state.size} (${pricing.sizeObj.serves})`,
    `  • Flavour: ${activeFlavour.name} — ${activeFlavour.desc}`,
    '',
    '*2. PIPING DESIGN, NOZZLES & EXACT COLOURS*',
    `  • Piping Preset: ${styleLabel}`,
    `  • Colour Option: ${colorModeLine}`,
    ...pipingAndColorLines,
    '',
    '*3. TOP WAFER PAPER (BURN AWAY LAYER)*',
    ...topDesignLines,
    '',
    noBurnawayLayer
      ? '*4. TOP LAYER DESIGN (NO BURNAWAY LAYER)*'
      : '*4. HIDDEN REVEAL LAYER (UNDERNEATH)*',
    ...revealDesignLines,
    '',
    '*5. ADD-ONS & DECORATIONS*',
    ...(detailedAddons.length > 0 ? detailedAddons : ['  • None']),
    ...(penStrokes.length > 0
      ? [
          '',
          '*6. FREEHAND SKETCH NOTES ON BOARD*',
          `  • ${penStrokes.length} hand-drawn stroke${penStrokes.length === 1 ? '' : 's'} (Ink: ${sketchColors
            .map(formatColorLabel)
            .join(', ')}) — see attached PNG spec`,
        ]
      : []),
    '',
    '*PRICE BREAKDOWN*',
    ...priceLines,
    `💰 *Estimated Total: HK$${pricing.total.toLocaleString()}*`,
    '🔥 Includes a complimentary box of matches.',
  ].join('\n');
}

export async function exportPngSpec({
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
  sketchCanvas,
  strokes,
}) {
  const noSideSwag = Boolean(state.addons?.noSideSwag);
  const noBurnawayLayer = Boolean(state.addons?.noBurnawayLayer);

  const usedFonts = [
    !noBurnawayLayer && state.topMode === 'calendar' ? state.calendar.font : null,
    !noBurnawayLayer && state.topMode === 'calendar' ? 'Quicksand' : null,
    !noBurnawayLayer && state.topMode === 'message' ? state.topMsg.font : null,
    state.revealMode === 'message' ? state.revealMsg.font : null,
    state.addons.plaque ? state.addons.plaqueFont : null,
    state.addons.alphabet ? 'Fredoka' : null,
  ].filter(Boolean);

  let embeddedFontCss = '';
  try {
    const [css] = await Promise.all([
      buildEmbeddedFontCss(usedFonts),
      document.fonts
        ? Promise.allSettled(
            Array.from(new Set(usedFonts)).map((f) => document.fonts.load(`600 18px '${f}'`))
          )
        : Promise.resolve(),
    ]);
    embeddedFontCss = css || '';
  } catch {
    embeddedFontCss = '';
  }

  const fontStyleTag = embeddedFontCss ? `<defs><style>${embeddedFontCss}</style></defs>` : '';
  const topMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 360 360">${fontStyleTag}${topSvgInner}</svg>`;
  const sideMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 360 360">${fontStyleTag}${sideSvgInner}</svg>`;

  const [topImg, sideImg] = await Promise.all([loadSvgImage(topMarkup), loadSvgImage(sideMarkup)]);

  const outW = 1400;
  const outH = 1520;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const ctx = outCanvas.getContext('2d');
  if (!ctx) return;

  const drawDot = (x, y, hex, r = 6.5) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = hex || '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(43,38,35,0.32)';
    ctx.stroke();
    ctx.restore();
  };

  const drawWrapped = (text, x, y, maxW, lineH, font, color = '#2B2623') => {
    ctx.font = font;
    ctx.fillStyle = color;
    const paragraphs = String(text || '').split(/\r?\n/);
    let curY = y;
    for (const para of paragraphs) {
      const words = para.split(/\s+/);
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW && line) {
          ctx.fillText(line, x, curY);
          line = word;
          curY += lineH;
        } else {
          line = test;
        }
      }
      if (line) {
        ctx.fillText(line, x, curY);
        curY += lineH;
      }
    }
    return curY;
  };

  const drawSectionHeading = (title, x, y, w) => {
    ctx.fillStyle = '#C86D51';
    ctx.font = 'bold 13px "DM Sans", sans-serif';
    ctx.fillText(title.toUpperCase(), x, y);
    ctx.strokeStyle = '#E6DDD0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.lineTo(x + w, y + 7);
    ctx.stroke();
    return y + 26;
  };

  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, outW, outH);

  ctx.fillStyle = '#2B2623';
  ctx.fillRect(0, 0, outW, 108);
  ctx.fillStyle = '#FAF7F2';
  ctx.font = 'bold 34px "Playfair Display", Georgia, serif';
  ctx.fillText('Twenty Nine Cake Studio', 48, 54);
  ctx.font = '500 16px "DM Sans", sans-serif';
  ctx.fillStyle = '#E6DDD0';
  ctx.fillText(
    `Burn Away Cake Full Design Specification${
      state.burnPct > 0 ? `  •  Burn Preview: ${state.burnPct}%` : ''
    }`,
    48,
    84
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#F7C8D6';
  ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.fillText(`HK$${pricing.total.toLocaleString()}`, outW - 48, 58);
  ctx.fillStyle = '#E6DDD0';
  ctx.font = '500 15px "DM Sans", sans-serif';
  ctx.fillText(`${shapeTitle} ${state.size} (${pricing.sizeObj.serves}) • ${styleLabel}`, outW - 48, 85);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E6DDD0';
  ctx.lineWidth = 2;
  ctx.fillRect(48, 132, outW - 96, 544);
  ctx.strokeRect(48, 132, outW - 96, 544);

  ctx.fillStyle = '#7A6F67';
  ctx.font = 'bold 14px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TOP VIEW (CROWN PIPING & WAFER DESIGN)', 385, 166);
  ctx.fillText('SIDE ELEVATION (3 STACKED TOP LAYERS, SWAGS & BOTTOM)', 1015, 166);
  ctx.textAlign = 'left';

  ctx.drawImage(topImg, 145, 178, 480, 480);
  ctx.drawImage(sideImg, 775, 178, 480, 480);

  if (sketchCanvas && (strokes || []).length > 0) {
    ctx.drawImage(sketchCanvas, 48, 132, outW - 96, 544);
  }

  const cardY = 700;
  const cardH = 768;
  const colW = 640;
  const leftX = 48;
  const rightX = 712;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E6DDD0';
  ctx.lineWidth = 1.8;
  ctx.fillRect(leftX, cardY, colW, cardH);
  ctx.strokeRect(leftX, cardY, colW, cardH);
  ctx.fillRect(rightX, cardY, colW, cardH);
  ctx.strokeRect(rightX, cardY, colW, cardH);

  const lx = leftX + 26;
  const lw = colW - 52;
  let ly = cardY + 34;

  ly = drawSectionHeading('1. Cake Base & Flavour', lx, ly, lw);
  ly = drawWrapped(`Shape & Size: ${shapeTitle} ${state.size} (${pricing.sizeObj.serves})`, lx, ly, lw, 21, 'bold 14.5px "DM Sans", sans-serif');
  ly = drawWrapped(`Flavour: ${activeFlavour.name} — ${activeFlavour.desc}`, lx, ly + 2, lw, 20, '500 13.5px "DM Sans", sans-serif', '#57534E');

  ly += 14;
  ly = drawSectionHeading('2. Piping Layers, Nozzles & Exact Colours', lx, ly, lw);
  ly = drawWrapped(`Preset: ${styleLabel}`, lx, ly, lw, 20, 'bold 13.5px "DM Sans", sans-serif');
  ly = drawWrapped(`Colour Option: ${colorModeBadgeText}`, lx, ly + 1, lw, 19, '500 12.5px "DM Sans", sans-serif', '#7A6F67');
  ly += 8;

  const zoneSpecRows = [
    { label: 'Cake Base', detail: 'Smooth buttercream coat', hex: effectiveBaseColor, tag: isStyleASingle ? 'Auto Pale Tint of Piping' : '' },
    { label: 'Crown Piping (Top)', detail: `${crownMeta.name} (${crownMeta.nozzle})`, hex: state.zones.crown, tag: isStyleASingle ? 'Grouped w/ Rim & Bottom' : '' },
    { label: 'Middle Piping (Mid)', detail: `${middleMeta.name} (${middleMeta.nozzle})`, hex: effectiveMiddleColor, tag: isStyleASingle ? 'Fixed White' : '' },
    { label: 'Rim Piping (Lower)', detail: `${rimMeta.name} (${rimMeta.nozzle})`, hex: state.zones.rim, tag: isStyleASingle ? 'Grouped w/ Crown & Bottom' : '' },
    { label: 'Bottom Border', detail: `${bottomBorderMeta.name} (${bottomBorderMeta.nozzle})`, hex: state.zones.bottom, tag: isStyleASingle ? 'Grouped w/ Crown & Rim' : '' },
    noSideSwag
      ? { label: 'Side Swags', detail: 'None (No side swag selected)', hex: null, tag: 'Omitted per selection' }
      : state.shape === 'heart' && state.heartColorOption === 'multi'
        ? { label: 'Upper Swags', detail: getSideSwagsPatternDesc(state.shape, state.pipingStyle), hex: effectiveSwagColor, tag: '' }
        : { label: 'Side Swags', detail: getSideSwagsPatternDesc(state.shape, state.pipingStyle), hex: effectiveSwagColor, tag: isStyleASingle ? 'Fixed White' : '' },
  ];
  if (!noSideSwag && state.shape === 'heart' && state.heartColorOption === 'multi') {
    zoneSpecRows.push({ label: 'Lower Swags', detail: getSideSwagsPatternDesc(state.shape, state.pipingStyle), hex: state.zones.swagsLower || effectiveSwagColor, tag: '' });
  }

  for (const row of zoneSpecRows) {
    if (row.hex) {
      drawDot(lx + 9, ly - 4, row.hex, 7);
    }
    ctx.fillStyle = '#2B2623';
    ctx.font = 'bold 13.5px "DM Sans", sans-serif';
    ctx.fillText(`${row.label}: ${row.detail}`, lx + 24, ly);

    ctx.fillStyle = '#57534E';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    const subLine = row.hex
      ? `${formatColorLabel(row.hex)}${row.tag ? `  •  ${row.tag}` : ''}`
      : row.tag || 'None';
    ctx.fillText(subLine, lx + 24, ly + 17);
    ly += 44;
  }

  drawDot(lx + 9, ly - 4, FIXED_BOARD_COLOR, 6);
  ctx.fillStyle = '#7A6F67';
  ctx.font = '500 12px "DM Sans", sans-serif';
  ctx.fillText(`Cake Board: ${FIXED_BOARD_COLOR} (fixed)`, lx + 24, ly);
  ly += 28;

  ly = drawSectionHeading('3. Freehand Sketch Annotations', lx, ly, lw);
  const penStrokes = (strokes || []).filter((s) => s.tool === 'pen');
  if (penStrokes.length > 0) {
    const sketchColors = Array.from(new Set(penStrokes.map((s) => String(s.color || '').toUpperCase())));
    ly = drawWrapped(`${penStrokes.length} custom sketch stroke${penStrokes.length === 1 ? '' : 's'} drawn directly on the cake preview above.`, lx, ly, lw, 20, '500 13px "DM Sans", sans-serif');
    drawWrapped(`Sketch Ink: ${sketchColors.map(formatColorLabel).join(', ')}`, lx, ly + 2, lw, 19, '500 12px "JetBrains Mono", monospace', '#57534E');
  } else {
    drawWrapped('None (no freehand strokes drawn).', lx, ly, lw, 20, '500 13px "DM Sans", sans-serif', '#7A6F67');
  }

  const rx = rightX + 26;
  const rw = colW - 52;
  let ry = cardY + 34;

  ry = drawSectionHeading('4. Top Wafer Paper Design (Burn Away Layer)', rx, ry, rw);
  if (noBurnawayLayer) {
    ry = drawWrapped(
      'No Burnaway Layer selected (top wafer paper omitted — reveal layer sits directly on top).',
      rx,
      ry,
      rw,
      20,
      'bold 13.5px "DM Sans", sans-serif',
      '#7A6F67'
    );
    ry += 12;
  } else if (state.topMode === 'calendar') {
    const mName = MONTH_NAMES[state.calendar.month];
    ry = drawWrapped(`Full Month Calendar: ${mName} ${state.calendar.year}`, rx, ry, rw, 21, 'bold 14px "DM Sans", sans-serif');
    ry = drawWrapped(
      `Special Date: ${mName} ${ordinalSuffix(state.calendar.day)}, ${state.calendar.year} (${toIsoDate(state.calendar.year, state.calendar.month, state.calendar.day)})`,
      rx, ry + 1, rw, 20, '500 13px "DM Sans", sans-serif', '#57534E'
    );
    ctx.fillStyle = '#2B2623';
    ctx.font = 'bold 12.5px "DM Sans", sans-serif';
    ctx.fillText(`Heading Font: ${state.calendar.font}  |  Grid: Quicksand`, rx, ry + 3);
    ry += 24;
    ctx.fillStyle = state.calendar.color;
    ctx.font = `600 20px '${state.calendar.font}', Georgia, serif`;
    ctx.fillText(`${mName} ${state.calendar.year}`, rx, ry + 2);
    ry += 24;
    drawDot(rx + 8, ry - 4, state.calendar.color, 6.5);
    ctx.fillStyle = '#2B2623';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText(`Text: ${formatColorLabel(state.calendar.color)}`, rx + 22, ry);
    ry += 22;
    if (state.calendar.heartEnabled) {
      drawDot(rx + 8, ry - 4, state.calendar.heartColor, 6.5);
      ctx.fillStyle = '#2B2623';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(`Heart Circle on ${ordinalSuffix(state.calendar.day)}: ${formatColorLabel(state.calendar.heartColor)}`, rx + 22, ry);
    } else {
      ctx.fillStyle = '#7A6F67';
      ctx.font = '500 12px "DM Sans", sans-serif';
      ctx.fillText('Heart Highlight: Off', rx, ry);
    }
    ry += 22;
  } else if (state.topMode === 'message') {
    ry = drawWrapped(`Custom Message: "${(state.topMsg.text || '').replace(/\r?\n/g, ' / ')}"`, rx, ry, rw, 20, 'bold 13.5px "DM Sans", sans-serif');
    ctx.fillStyle = '#57534E';
    ctx.font = '500 12.5px "DM Sans", sans-serif';
    ctx.fillText(`Font: ${state.topMsg.font}  •  Size: ${state.topMsg.size}px`, rx, ry + 3);
    ry += 24;
    ctx.fillStyle = state.topMsg.color;
    ctx.font = `600 19px '${state.topMsg.font}', Georgia, serif`;
    const sampleTop = (state.topMsg.text || 'Make a Wish!').split(/\r?\n/)[0].slice(0, 34);
    ctx.fillText(sampleTop, rx, ry + 2);
    ry += 24;
    drawDot(rx + 8, ry - 4, state.topMsg.color, 6.5);
    ctx.fillStyle = '#2B2623';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText(`Colour: ${formatColorLabel(state.topMsg.color)}`, rx + 22, ry);
    ry += 22;
  } else {
    ry = drawWrapped(`Uploaded Top Photo: ${state.topImage ? state.topImageName || 'Image loaded' : 'Not uploaded yet'}`, rx, ry, rw, 20, 'bold 13.5px "DM Sans", sans-serif');
    ry += 10;
  }

  ry += 8;
  ry = drawSectionHeading(
    noBurnawayLayer ? '5. Top Layer Design (No Burnaway Layer)' : '5. Hidden Reveal Layer (Underneath)',
    rx,
    ry,
    rw
  );
  if (state.revealMode === 'message') {
    ry = drawWrapped(`Reveal Message: "${(state.revealMsg.text || '').replace(/\r?\n/g, ' / ')}"`, rx, ry, rw, 20, 'bold 13.5px "DM Sans", sans-serif');
    ctx.fillStyle = '#57534E';
    ctx.font = '500 12.5px "DM Sans", sans-serif';
    ctx.fillText(`Font: ${state.revealMsg.font}  •  Size: ${state.revealMsg.size}px`, rx, ry + 3);
    ry += 24;
    ctx.fillStyle = state.revealMsg.color;
    ctx.font = `600 19px '${state.revealMsg.font}', Georgia, serif`;
    const sampleRev = (state.revealMsg.text || 'Happy Birthday!').split(/\r?\n/)[0].slice(0, 34);
    ctx.fillText(sampleRev, rx, ry + 2);
    ry += 24;
    drawDot(rx + 8, ry - 4, state.revealMsg.color, 6.5);
    ctx.fillStyle = '#2B2623';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText(`Colour: ${formatColorLabel(state.revealMsg.color)}`, rx + 22, ry);
    ry += 22;
  } else {
    ry = drawWrapped(`Uploaded Reveal Photo: ${state.revealImage ? state.revealImageName || 'Image loaded' : 'Not uploaded yet'}`, rx, ry, rw, 20, 'bold 13.5px "DM Sans", sans-serif');
    ry += 10;
  }

  ry += 8;
  ry = drawSectionHeading('6. Add-Ons & Itemized Estimate', rx, ry, rw);

  const addonDetailRows = [];
  if (extraColorCount > 0) {
    addonDetailRows.push({
      text: `Style A Multi-Color (${extraColorCount} extra × HK$${STYLE_A_EXTRA_COLOR_PRICE})`,
      sub: tintedColors.map(formatColorLabel).join(', '),
      hex: tintedColors[1] || state.activeColor,
      amount: extraColorCost,
    });
  }
  if (state.addons.flower) {
    const isDoubleFlower = state.addons.flowerColorMode === 'double';
    const flowerPrice = isDoubleFlower ? FLOWER_DOUBLE_PRICE : FLOWER_SINGLE_PRICE;
    const c1Hex = state.addons.flowerColor1 || '#F7C8D6';
    const c2Hex = state.addons.flowerColor2 || WHITE_HEX;
    addonDetailRows.push({
      text: isDoubleFlower ? 'Flower Decoration (Double Color)' : 'Flower Decoration (Single Color)',
      sub: isDoubleFlower
        ? `${formatColorLabel(c1Hex)} + ${formatColorLabel(c2Hex)}`
        : formatColorLabel(c1Hex),
      hex: c1Hex,
      amount: flowerPrice,
    });
  }
  if (state.addons.bow) {
    addonDetailRows.push({
      text: 'Bow / Ribbon Decoration',
      sub: `Ribbon Colour: ${formatColorLabel(state.addons.bowColor)}`,
      hex: state.addons.bowColor,
      amount: 40,
    });
  }
  if (state.addons.plaque) {
    addonDetailRows.push({
      text: `Fondant Plaque: "${state.addons.plaqueText || 'Plaque'}"`,
      sub: `Font: ${state.addons.plaqueFont} • ${formatColorLabel(state.addons.plaqueColor)}`,
      hex: state.addons.plaqueColor,
      amount: 50,
    });
  }
  if (state.addons.alphabet) {
    addonDetailRows.push({
      text: `Fondant Alphabet: "${(state.addons.alphabetText || '').toUpperCase()}" (${pricing.letterCount} × $12)`,
      sub: `Font: Fredoka • ${formatColorLabel(state.addons.alphabetColor)}`,
      hex: state.addons.alphabetColor,
      amount: pricing.letterCount * 12,
    });
  }
  if (state.addons.caramel) addonDetailRows.push({ text: 'Salty Caramel Sauce', sub: '', hex: null, amount: 20 });
  if (state.addons.ganache) addonDetailRows.push({ text: 'Chocolate Ganache', sub: '', hex: null, amount: 20 });

  ctx.fillStyle = '#2B2623';
  ctx.font = 'bold 13px "DM Sans", sans-serif';
  ctx.fillText(`Base Cake (${shapeTitle} ${state.size})`, rx, ry);
  ctx.textAlign = 'right';
  ctx.font = 'bold 13px "JetBrains Mono", monospace';
  ctx.fillText(`HK$${pricing.basePrice.toLocaleString()}`, rx + rw, ry);
  ctx.textAlign = 'left';
  ry += 22;

  if (addonDetailRows.length === 0) {
    ctx.fillStyle = '#7A6F67';
    ctx.font = '500 12.5px "DM Sans", sans-serif';
    ctx.fillText('No optional add-ons selected.', rx, ry);
    ry += 22;
  } else {
    for (const a of addonDetailRows) {
      if (ry > cardY + cardH - 86) break;
      if (a.hex) drawDot(rx + 7, ry - 4, a.hex, 5.5);
      const textOffset = a.hex ? 20 : 0;
      ctx.fillStyle = '#2B2623';
      ctx.font = 'bold 12.5px "DM Sans", sans-serif';
      ctx.fillText(a.text.slice(0, 56), rx + textOffset, ry);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#C86D51';
      ctx.font = 'bold 12.5px "JetBrains Mono", monospace';
      ctx.fillText(`+HK$${a.amount.toLocaleString()}`, rx + rw, ry);
      ctx.textAlign = 'left';

      if (a.sub) {
        ry += 16;
        ctx.fillStyle = '#57534E';
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText(a.sub.slice(0, 68), rx + textOffset, ry);
      }
      ry += 20;
    }
  }

  const totalBoxY = cardY + cardH - 64;
  ctx.fillStyle = '#FAF7F2';
  ctx.strokeStyle = '#E6DDD0';
  ctx.lineWidth = 1.5;
  ctx.fillRect(rx, totalBoxY, rw, 44);
  ctx.strokeRect(rx, totalBoxY, rw, 44);

  ctx.fillStyle = '#2B2623';
  ctx.font = 'bold 14px "DM Sans", sans-serif';
  ctx.fillText('ESTIMATED TOTAL (HKD)', rx + 14, totalBoxY + 27);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#C86D51';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText(`HK$${pricing.total.toLocaleString()}`, rx + rw - 14, totalBoxY + 28);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#7A6F67';
  ctx.font = 'italic 14px "DM Sans", sans-serif';
  ctx.fillText(
    '🔥 Burn away cake includes a complimentary box of matches  •  Twenty Nine Cake Studio  •  www.twentyninecake.com',
    48,
    outH - 22
  );

  const link = document.createElement('a');
  link.download = `TwentyNine_BurnAway_${shapeTitle}_${state.size.replace('"', 'in')}.png`;
  link.href = outCanvas.toDataURL('image/png');
  link.click();
}