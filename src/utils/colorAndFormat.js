import {
  BORDER_STYLES,
  BUTTERCREAM_PALETTE,
  EXTRA_COLOR_NAMES,
  GOOGLE_FONT_SPECS,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
  STYLE_A_FIXED_NOZZLES,
  WHITE_HEX,
  ZONES,
} from '../constants/cakeOptions.js';

const embeddedFontCssCache = new Map();

export function tintWithWhite(hex, ratio = 0.68) {
  let c = String(hex || '#FFFFFF').replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const num = parseInt(c, 16);
  if (Number.isNaN(num)) return WHITE_HEX;
  const r = Math.round(((num >> 16) & 255) * (1 - ratio) + 255 * ratio);
  const g = Math.round(((num >> 8) & 255) * (1 - ratio) + 255 * ratio);
  const b = Math.round((num & 255) * (1 - ratio) + 255 * ratio);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`.toUpperCase();
}

export function getPaleBaseColor(pipingHex) {
  const lower = String(pipingHex || '').trim().toLowerCase();
  if (!lower || lower === WHITE_HEX.toLowerCase() || lower === '#ffffff') {
    return WHITE_HEX;
  }
  return tintWithWhite(pipingHex, 0.68);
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
    },
    topMode: 'calendar',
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
      flower: false,
      bow: false,
      bowColor: '#D98FA0',
      plaque: false,
      plaqueText: 'Happy Birthday',
      plaqueFont: 'Playfair Display',
      plaqueColor: '#2B2623',
      alphabet: false,
      alphabetText: 'HAPPY BDAY',
      alphabetColor: '#C86D51',
      caramel: false,
      ganache: false,
    },
  };
}

export function getDistinctTintedColors(zones) {
  const seen = new Map();
  for (const z of ZONES) {
    const raw = String(zones[z.id] || '').trim();
    const lower = raw.toLowerCase();
    if (!lower || lower === WHITE_HEX.toLowerCase() || lower === '#ffffff') continue;
    if (!seen.has(lower)) seen.set(lower, raw);
  }
  return Array.from(seen.values());
}

export function isMultiColorZones(zones) {
  return getDistinctTintedColors(zones).length > 1;
}

export function getBorderMeta(id) {
  return BORDER_STYLES.find((b) => b.id === id) || BORDER_STYLES[0];
}

export function shadeHex(hex, percent) {
  let c = String(hex || '#FFFFFF').replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const num = parseInt(c, 16);
  if (Number.isNaN(num)) return '#FFFFFF';
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(2.55 * percent)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(2.55 * percent)));
  const b = Math.min(255, Math.max(0, (num & 255) + Math.round(2.55 * percent)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function getColorName(hex) {
  const target = String(hex || '').toLowerCase();
  const found = BUTTERCREAM_PALETTE.find((p) => p.hex.toLowerCase() === target);
  if (found) return found.name;
  if (PALE_PALETTE_NAMES[target]) return PALE_PALETTE_NAMES[target];
  return target.toUpperCase();
}

export function formatColorLabel(hex) {
  const raw = String(hex || '').trim();
  if (!raw) return '—';
  const upper = raw.toUpperCase();
  const lower = raw.toLowerCase();
  const fromPalette = BUTTERCREAM_PALETTE.find((p) => p.hex.toLowerCase() === lower);
  const name = fromPalette?.name || PALE_PALETTE_NAMES[lower] || EXTRA_COLOR_NAMES[lower];
  return name ? `${name} (${upper})` : `Custom (${upper})`;
}

export async function buildEmbeddedFontCss(fontNames) {
  const unique = Array.from(new Set(fontNames.filter((f) => GOOGLE_FONT_SPECS[f]))).sort();
  if (unique.length === 0) return '';
  const cacheKey = unique.join('|');
  if (embeddedFontCssCache.has(cacheKey)) return embeddedFontCssCache.get(cacheKey);

  try {
    const query = unique.map((f) => `family=${GOOGLE_FONT_SPECS[f]}`).join('&');
    const cssRes = await fetch(`https://fonts.googleapis.com/css2?${query}&display=swap`);
    if (!cssRes.ok) return '';
    let cssText = await cssRes.text();

    const urls = Array.from(
      new Set(Array.from(cssText.matchAll(/url\((https:\/\/[^)]+)\)/g), (m) => m[1]))
    );
    const dataUrls = await Promise.all(
      urls.map(async (u) => {
        try {
          const r = await fetch(u);
          if (!r.ok) return [u, null];
          const blob = await r.blob();
          const dataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(blob);
          });
          return [u, dataUrl || null];
        } catch {
          return [u, null];
        }
      })
    );

    for (const [origUrl, dataUrl] of dataUrls) {
      if (dataUrl) cssText = cssText.split(origUrl).join(dataUrl);
    }

    embeddedFontCssCache.set(cacheKey, cssText);
    return cssText;
  } catch {
    return '';
  }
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

export function loadSvgImage(svgMarkup) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = encoded;
  });
}

export function calculateCakePricing(state, extraColorCount, extraColorCost, tintedColors) {
  const sizeObj = SIZES[state.shape].find((s) => s.id === state.size) || SIZES[state.shape][0];
  let total = sizeObj.price;
  const shapeTitle = state.shape === 'heart' ? 'Heart' : 'Round';
  const items = [
    { label: `${shapeTitle} ${sizeObj.label} Burn Away Cake (${sizeObj.serves})`, amount: sizeObj.price },
  ];
  const addonLabels = [];

  if (extraColorCount > 0) {
    total += extraColorCost;
    items.push({
      label: `Style A Multi-Color (${extraColorCount} extra colour${extraColorCount === 1 ? '' : 's'} × HK$${STYLE_A_EXTRA_COLOR_PRICE})`,
      amount: extraColorCost,
    });
    addonLabels.push(
      `Style A Multi-Color: ${tintedColors.length} colours (${extraColorCount} extra × HK$${STYLE_A_EXTRA_COLOR_PRICE} = +HK$${extraColorCost})`
    );
  }

  if (state.addons.flower) {
    total += 60;
    items.push({ label: 'Flower decoration', amount: 60 });
    addonLabels.push('Flower decoration (+HK$60)');
  }
  if (state.addons.bow) {
    total += 40;
    items.push({ label: `Bow / Ribbon (${formatColorLabel(state.addons.bowColor)})`, amount: 40 });
    addonLabels.push(`Bow / Ribbon — ${formatColorLabel(state.addons.bowColor)} (+HK$40)`);
  }
  if (state.addons.plaque) {
    total += 50;
    items.push({ label: `Fondant plaque ("${state.addons.plaqueText || 'Plaque'}")`, amount: 50 });
    addonLabels.push(
      `Fondant plaque: "${state.addons.plaqueText}" (${state.addons.plaqueFont}, ${formatColorLabel(
        state.addons.plaqueColor
      )}) (+HK$50)`
    );
  }

  let letterCount = 0;
  if (state.addons.alphabet) {
    letterCount = (state.addons.alphabetText || '').replace(/\s+/g, '').length;
    const cost = letterCount * 12;
    total += cost;
    items.push({ label: `Fondant alphabet (${letterCount} × $12)`, amount: cost });
    addonLabels.push(
      `Fondant alphabet: "${state.addons.alphabetText.toUpperCase()}" (${letterCount} letters, Fredoka, ${formatColorLabel(
        state.addons.alphabetColor
      )}) (+HK$${cost})`
    );
  }

  if (state.addons.caramel) {
    total += 20;
    items.push({ label: 'Salty Caramel Sauce', amount: 20 });
    addonLabels.push('Salty Caramel Sauce (+HK$20)');
  }
  if (state.addons.ganache) {
    total += 20;
    items.push({ label: 'Chocolate Ganache', amount: 20 });
    addonLabels.push('Chocolate Ganache (+HK$20)');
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
