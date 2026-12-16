import {
  BORDER_STYLES,
  BUTTERCREAM_PALETTE,
  EXTRA_OPTIONS,
  FLAVOURS,
  FLOWER_DOUBLE_PRICE,
  FLOWER_SINGLE_PRICE,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
  STYLE_A_FIXED_NOZZLES,
  WHITE_HEX,
  ZONES,
} from '../constants/cakeOptions.js';
import { formatLocalizedColorLabel, getText } from '../i18n/translations.js';

export const EXTRA_COLOR_NAMES = {
  '#ffffff': 'White',
  '#f7c8d6': 'Baby Pink',
  '#fce9a8': 'Pastel Yellow',
  '#bfddf0': 'Antarctic Sea',
  '#d8c2e8': 'Lilac',
  '#5a463f': 'Warm Cocoa',
  '#2b2623': 'Espresso Ink',
  '#3b312c': 'Dark Espresso',
  '#c86d51': 'Terracotta',
  '#d67d94': 'Dusty Blush',
  '#5a7ca8': 'Slate Blue',
  '#5e7c64': 'Sage Green',
  '#8a63a8': 'Plum Lilac',
  '#b8893a': 'Antique Gold',
  '#e05a73': 'Rose Red',
  '#e88da1': 'Blush Rose',
  '#7fa8d9': 'Sky Blue',
  '#a87cc9': 'Orchid Lilac',
  '#9c3d28': 'Burnt Sienna',
  '#4f2e21': 'Dark Roast Cacao',
  '#2e4a3e': 'Pine Forest',
  '#2a476e': 'Midnight Cobalt',
  '#5d3f7a': 'Royal Aubergine',
  '#b8863b': 'Antique Ochre',
  '#6e655f': 'Warm Charcoal',
  '#6d1b2a': 'Burgundy',
  '#f4dde3': 'Pearl Blush',
  '#f39eb0': 'Baby Pink',
  '#eb7a8a': 'Coral Pink',
  '#b8747e': 'Dusty Rose',
  '#9e726d': 'Rose Taupe',
  '#7b586e': 'Dusty Plum',
  '#7673b8': 'Periwinkle',
  '#9d84ba': 'Soft Lilac',
  '#7b92b8': 'Slate Blue',
  '#8eb3cc': 'Powder Blue',
  '#1b3a63': 'Navy Blue',
  '#122336': 'Midnight Navy',
  '#b9cdbb': 'Mint Sage',
  '#e8e388': 'Butter Yellow',
  '#a5b96f': 'Matcha Green',
  '#f7f5ee': 'Ivory White',
  '#c8c9cb': 'Silver Grey',
  '#efe4c8': 'Champagne Cream',
  '#f0d3be': 'Soft Peach',
  '#e0a756': 'Honey Gold',
  '#8d7d55': 'Antique Bronze',
};

export function tintWithWhite(hex, ratio = 0.68) {
  let c = String(hex ?? '#FFFFFF').replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const num = parseInt(c, 16);
  if (Number.isNaN(num)) return WHITE_HEX;
  const r = Math.round(((num >> 16) & 255) * (1 - ratio) + 255 * ratio);
  const g = Math.round(((num >> 8) & 255) * (1 - ratio) + 255 * ratio);
  const b = Math.round((num & 255) * (1 - ratio) + 255 * ratio);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`.toUpperCase();
}

export function getPaleBaseColor(pipingHex) {
  const lower = String(pipingHex ?? '').trim().toLowerCase();
  if (!lower || lower === WHITE_HEX.toLowerCase() || lower === '#ffffff') {
    return WHITE_HEX;
  }
  return tintWithWhite(pipingHex, 0.68);
}

export function prefixSvgIds(markup, prefix) {
  const ids = Array.from(
    new Set(Array.from(String(markup ?? '').matchAll(/\bid="([^"]+)"/g), (m) => m[1]))
  );
  let out = String(markup ?? '');
  for (const id of ids) {
    const next = `${prefix}${id}`;
    out = out
      .split(`id="${id}"`)
      .join(`id="${next}"`)
      .split(`url(#${id})`)
      .join(`url(#${next})`)
      .split(`href="#${id}"`)
      .join(`href="#${next}"`);
  }
  return out;
}

export const PALE_PALETTE_NAMES = Object.fromEntries(
  BUTTERCREAM_PALETTE.filter((p) => p.hex.toLowerCase() !== WHITE_HEX.toLowerCase()).map((p) => [
    getPaleBaseColor(p.hex).toLowerCase(),
    `Pale ${p.name}`,
  ])
);

export function createDefaultState() {
  const now = new Date();
  const year = Math.min(2030, Math.max(2024, now.getFullYear()));
  const defaultPiping = '#F7C8D6';
  return {
    viewMode: 'dual',
    tool: 'fill',
    shape: 'round',
    size: '6"',
    flavour: 'earl-grey',
    pipingStyle: 'A',
    styleAColorOption: 'single',
    heartColorOption: 'single',
    ...STYLE_A_FIXED_NOZZLES,
    activeColor: defaultPiping,
    activeColorName: 'Baby Pink',
    zones: {
      base: getPaleBaseColor(defaultPiping),
      crown: defaultPiping,
      middle: WHITE_HEX,
      rim: defaultPiping,
      bottom: defaultPiping,
      swags: WHITE_HEX,
      swagsLower: WHITE_HEX,
    },
    topMode: 'calendar',
    step4LayerTab: 'top',
    calendar: {
      year,
      month: now.getMonth(),
      day: now.getDate(),
      heartEnabled: true,
      heartColor: '#E05A73',
      font: 'Great Vibes',
      color: '#5A463F',
    },
    topMsg: {
      text: 'Make a Wish!\nLight to Reveal ✨',
      font: 'Dancing Script',
      color: '#5A463F',
      size: 18,
    },
    topImage: null,
    topImageName: '',
    revealMode: 'message',
    revealMsg: {
      text: 'Happy Birthday!\nLove You Always ♥',
      font: 'Great Vibes',
      color: '#C86D51',
      size: 20,
    },
    revealImage: null,
    revealImageName: '',
    burnPct: 0,
    addons: {
      noSideSwag: false,
      noBurnawayLayer: false,
      flower: false,
      flowerColorMode: 'single',
      flowerColor1: '#F7C8D6',
      flowerColor2: WHITE_HEX,
      bow: false,
      bowColor: '#1B3A63',
      plaque: false,
      plaqueText: 'Happy Birthday',
      plaqueFont: 'Playfair Display',
      plaqueColor: '#2B2623',
      alphabet: false,
      alphabetText: 'HAPPY BDAY',
      alphabetColor: '#C86D51',
      caramel: false,
      ganache: false,
      extras: [],
    },
  };
}

export function getDistinctTintedColors(zones, options) {
  const opts = options && typeof options === 'object' ? options : {};
  const skipSwags = Boolean(opts.excludeSwags || opts.noSideSwag);
  const seen = new Map();
  for (const z of ZONES) {
    if (skipSwags && (z.id === 'swags' || z.id === 'swagsLower')) continue;
    const raw = String(zones?.[z.id] ?? '').trim();
    const lower = raw.toLowerCase();
    if (!lower || lower === WHITE_HEX.toLowerCase() || lower === '#ffffff') continue;
    if (!seen.has(lower)) seen.set(lower, raw);
  }
  return Array.from(seen.values());
}

export function isMultiColorZones(zones, options) {
  const tinted = getDistinctTintedColors(zones, options);
  return tinted.length > 1;
}

export function getBorderMeta(id) {
  return BORDER_STYLES.find((b) => b.id === id) || BORDER_STYLES[0];
}

export function shadeHex(hex, percent) {
  let c = String(hex ?? '#FFFFFF').replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const num = parseInt(c, 16);
  if (Number.isNaN(num)) return '#FFFFFF';
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(2.55 * percent)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(2.55 * percent)));
  const b = Math.min(255, Math.max(0, (num & 255) + Math.round(2.55 * percent)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function getColorName(hex) {
  if (!hex) return '';
  const target = String(hex).trim().toLowerCase();
  if (!target) return '';
  const found = BUTTERCREAM_PALETTE.find((p) => p.hex.toLowerCase() === target);
  if (found) return found.name;
  if (PALE_PALETTE_NAMES[target]) return PALE_PALETTE_NAMES[target];
  if (EXTRA_COLOR_NAMES[target]) return EXTRA_COLOR_NAMES[target];
  return target.toUpperCase();
}

export function formatColorLabel(hex) {
  if (!hex) return '—';
  const raw = String(hex).trim();
  if (!raw) return '—';
  const upper = raw.toUpperCase();
  const lower = raw.toLowerCase();
  const fromPalette = BUTTERCREAM_PALETTE.find((p) => p.hex.toLowerCase() === lower);
  const name = fromPalette?.name || PALE_PALETTE_NAMES[lower] || EXTRA_COLOR_NAMES[lower];
  return name ? `${name} (${upper})` : `Custom (${upper})`;
}

export function getSideSwagsPatternDesc(shape, pipingStyle) {
  if (shape === 'heart') return 'Fixed Double-Tier #32 Closed Star Swags';
  return pipingStyle === 'B'
    ? 'Tall Lambeth Upper Ribbon Garland + #3 Tiny Stringwork Swags & E08 Shell Drops'
    : 'Upper #32 Closed Star Fluted Swags + Star Rosettes';
}

export function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function buildEmbeddedFontCss() {
  if (typeof document === 'undefined' || !document.fonts) return '';
  try {
    await document.fonts.ready;
    const rules = [];
    for (const fontFace of document.fonts) {
      if (fontFace.status === 'loaded' && fontFace.family) {
        const family = fontFace.family.replace(/^["']|["']$/g, '');
        rules.push(
          `/* loaded font: ${escapeXml(family)} (${fontFace.weight || '400'}, ${fontFace.style || 'normal'}) */`
        );
      }
    }
    return rules.join('\n');
  } catch {
    return '';
  }
}

export function loadSvgImage(svgMarkup) {
  return new Promise((resolve, reject) => {
    if (typeof Image === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
      reject(new Error('Image rendering is not supported in this environment'));
      return;
    }
    const blob = new Blob([String(svgMarkup ?? '')], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err || new Error('Failed to load SVG image'));
    };
    img.src = url;
  });
}

export function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

export function toIsoDate(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function ordinalSuffix(d) {
  const n = Number(d);
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}th`;
  if (n % 10 === 1) return `${n}st`;
  if (n % 10 === 2) return `${n}nd`;
  if (n % 10 === 3) return `${n}rd`;
  return `${n}th`;
}

export function calculateCakePricing(state, extraColorCount, extraColorCost, tintedColors, lang = 'en') {
  const sizeObj = SIZES[state.shape].find((s) => s.id === state.size) || SIZES[state.shape][0];
  let total = sizeObj.price;
  const shapeTitle =
    state.shape === 'heart' ? getText(lang, 'shapeHeartTitle') : getText(lang, 'shapeRoundTitle');
  const items = [
    {
      label: getText(lang, 'baseCakeItem', {
        shapeTitle,
        sizeLabel: sizeObj.label,
        serves: sizeObj.serves,
      }),
      amount: sizeObj.price,
    },
  ];
  const addonLabels = [];

  if (extraColorCount > 0) {
    total += extraColorCost;
    items.push({
      label: getText(lang, 'extraColorItem', {
        count: extraColorCount,
        price: STYLE_A_EXTRA_COLOR_PRICE,
      }),
      amount: extraColorCost,
    });
    addonLabels.push(
      getText(lang, 'extraColorAddonLabel', {
        totalColors: tintedColors.length,
        count: extraColorCount,
        price: STYLE_A_EXTRA_COLOR_PRICE,
        cost: extraColorCost,
      })
    );
  }

  if (state.addons.flower) {
    const isDoubleFlower = state.addons.flowerColorMode === 'double';
    const flowerPrice = isDoubleFlower ? FLOWER_DOUBLE_PRICE : FLOWER_SINGLE_PRICE;
    total += flowerPrice;

    const c1Label = formatLocalizedColorLabel(lang, state.addons.flowerColor1 || '#F7C8D6');
    const c2Label = formatLocalizedColorLabel(lang, state.addons.flowerColor2 || WHITE_HEX);
    const flowerItemLabel = isDoubleFlower
      ? getText(lang, 'flowerDoubleItem', { c1Label, c2Label })
      : getText(lang, 'flowerSingleItem', { c1Label });

    items.push({ label: flowerItemLabel, amount: flowerPrice });
    addonLabels.push(`${flowerItemLabel} (+HK$${flowerPrice})`);
  }

  if (state.addons.bow) {
    total += 40;
    const bowColorLabel = formatLocalizedColorLabel(lang, state.addons.bowColor);
    items.push({ label: getText(lang, 'bowAddon', { colorLabel: bowColorLabel }), amount: 40 });
    addonLabels.push(getText(lang, 'bowAddonWithPrice', { colorLabel: bowColorLabel }));
  }
  if (state.addons.plaque) {
    total += 50;
    const plaqueColorLabel = formatLocalizedColorLabel(lang, state.addons.plaqueColor);
    items.push({ label: getText(lang, 'plaqueAddon', { text: state.addons.plaqueText }), amount: 50 });
    addonLabels.push(
      getText(lang, 'plaqueAddonWithPrice', {
        text: state.addons.plaqueText,
        font: state.addons.plaqueFont,
        colorLabel: plaqueColorLabel,
      })
    );
  }

  let letterCount = 0;
  if (state.addons.alphabet) {
    letterCount = (state.addons.alphabetText || '').replace(/\s+/g, '').length;
    const cost = letterCount * 12;
    total += cost;
    const alphaColorLabel = formatLocalizedColorLabel(lang, state.addons.alphabetColor);
    items.push({ label: getText(lang, 'alphabetAddon', { count: letterCount, cost }), amount: cost });
    addonLabels.push(
      getText(lang, 'alphabetAddonWithPrice', {
        text: state.addons.alphabetText || '',
        count: letterCount,
        colorLabel: alphaColorLabel,
        cost,
      })
    );
  }

  if (state.addons.caramel) {
    total += 20;
    items.push({ label: getText(lang, 'caramelAddon'), amount: 20 });
    addonLabels.push(getText(lang, 'caramelAddonWithPrice'));
  }
  if (state.addons.ganache) {
    total += 20;
    items.push({ label: getText(lang, 'ganacheAddon'), amount: 20 });
    addonLabels.push(getText(lang, 'ganacheAddonWithPrice'));
  }

  const flavourSurcharge = FLAVOURS.find((f) => f.id === state.flavour)?.surcharge || 0;
  if (flavourSurcharge > 0) {
    total += flavourSurcharge;
    const label = getText(lang, 'flavourSurchargeItem', {
      name: getText(lang, `flavourNames.${state.flavour}`),
    });
    items.push({ label, amount: flavourSurcharge });
    addonLabels.push(`${label} (+HK$${flavourSurcharge})`);
  }

  const extras = Array.isArray(state.addons.extras) ? state.addons.extras : [];
  for (const opt of EXTRA_OPTIONS) {
    if (opt.id === 'none' || !extras.includes(opt.id)) continue;
    total += opt.price;
    const label = getText(lang, `extraOptions.${opt.id}`);
    items.push({ label, amount: opt.price });
    addonLabels.push(`${label} (+HK$${opt.price})`);
  }

  return {
    basePrice: sizeObj.price,
    sizeObj,
    total,
    letterCount,
    extraColorCount,
    extraColorCost,
    items,
    addonLabels,
  };
}