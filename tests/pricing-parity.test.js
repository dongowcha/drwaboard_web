import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FLOWER_DOUBLE_PRICE,
  FLOWER_SINGLE_PRICE,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
  WHITE_HEX,
} from '../src/constants/cakeOptions.js';
import {
  calculateCakePricing,
  createDefaultState,
  getDistinctTintedColors,
  isMultiColorZones,
} from '../src/utils/colorAndFormat.js';
import { buildWixCartHandoffUrl } from '../src/utils/wixHandoff.js';
import {
  BASE_PRICES,
  computeVerifiedTotal,
  getCatalogItems,
  normalizeSize,
} from '../wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js';

const EXTRA_SWATCH_POOL = [
  '#F7C8D6',
  '#B5DCFA',
  '#F9E596',
  '#BFE7D8',
  '#D8C4EC',
  '#C94C5A',
];

const ZONE_ORDER = ['crown', 'rim', 'bottom', 'base', 'middle', 'swags'];

function setAllZonesWhite(state) {
  for (const z of ZONE_ORDER) {
    state.zones[z] = WHITE_HEX;
  }
}

function applyZoneColors(state, distinctCount) {
  setAllZonesWhite(state);
  for (let i = 0; i < distinctCount; i += 1) {
    state.zones[ZONE_ORDER[i]] = EXTRA_SWATCH_POOL[i];
  }
}

function getEffectiveZonesForState(state, { multiColorPaid = false } = {}) {
  if (state.shape === 'round' && state.pipingStyle === 'A' && !multiColorPaid) {
    return {
      ...state.zones,
      middle: WHITE_HEX,
      swags: WHITE_HEX,
    };
  }
  return state.zones;
}

function computeFrontendTotal(state, { multiColorPaid = false, lang = 'en' } = {}) {
  const effectiveZones = getEffectiveZonesForState(state, { multiColorPaid });
  const excludeSwags = Boolean(state.addons?.noSideSwag);
  const tintedColors = getDistinctTintedColors(effectiveZones, { excludeSwags });
  const extraColorCount = multiColorPaid ? Math.max(0, tintedColors.length - 1) : 0;
  const extraColorCost = extraColorCount * STYLE_A_EXTRA_COLOR_PRICE;
  const pricing = calculateCakePricing(
    { ...state, zones: effectiveZones },
    extraColorCount,
    extraColorCost,
    tintedColors,
    lang
  );
  return { pricing, tintedColors, extraColorCount, extraColorCost };
}

function stateToSpiOptions(state, { extraColorCount, letterCount }) {
  return {
    orderRef: 'BA-PARITY-0001',
    shape: state.shape,
    size: state.size,
    extraColors: String(extraColorCount),
    flower: state.addons.flower
      ? state.addons.flowerColorMode === 'double'
        ? 'double'
        : 'single'
      : '',
    bow: state.addons.bow ? '1' : '0',
    alphaQty: state.addons.alphabet ? String(Math.min(24, letterCount)) : '0',
    caramel: state.addons.caramel ? '1' : '0',
    ganache: state.addons.ganache ? '1' : '0',
  };
}

test('BASE_PRICES matches SIZES and all 6 shape x size combinations have exact HKD parity', () => {
  const expectedCombos = [
    ['round', '4"', 518],
    ['round', '5"', 628],
    ['round', '6"', 738],
    ['round', '8"', 1228],
    ['heart', '6"', 698],
    ['heart', '8"', 938],
  ];

  assert.equal(Object.keys(BASE_PRICES.round).length, 4);
  assert.equal(Object.keys(BASE_PRICES.heart).length, 2);

  for (const [shape, size, expectedPrice] of expectedCombos) {
    assert.equal(BASE_PRICES[shape][size], expectedPrice);

    const frontendSize = SIZES[shape].find((s) => s.id === size);
    assert.ok(frontendSize, `Missing SIZES entry for ${shape} ${size}`);
    assert.equal(frontendSize.price, expectedPrice);

    const state = createDefaultState();
    state.shape = shape;
    state.size = size;
    const { pricing, extraColorCount } = computeFrontendTotal(state);
    const spi = computeVerifiedTotal(
      stateToSpiOptions(state, { extraColorCount, letterCount: pricing.letterCount })
    );

    assert.equal(pricing.basePrice, expectedPrice);
    assert.equal(pricing.total, expectedPrice);
    assert.equal(spi.shape, shape);
    assert.equal(spi.size, size);
    assert.equal(spi.total, pricing.total);
  }
});

test('normalizeSize handles quote variants, URL-decoded values, and shape-safe fallback', () => {
  assert.equal(normalizeSize('round', '4'), '4"');
  assert.equal(normalizeSize('round', '4"'), '4"');
  assert.equal(normalizeSize('round', ' 5″ '), '5"');
  assert.equal(normalizeSize('round', '8”'), '8"');
  assert.equal(normalizeSize('round', decodeURIComponent('8%22')), '8"');
  assert.equal(normalizeSize('heart', '8'), '8"');
  assert.equal(normalizeSize('heart', '6"'), '6"');
  // 4" and 5" do not exist on heart -> safely fall back to 6"
  assert.equal(normalizeSize('heart', '4"'), '6"');
  assert.equal(normalizeSize('heart', '5"'), '6"');
  assert.equal(normalizeSize('round', '99"'), '6"');
  assert.equal(normalizeSize('round', ''), '6"');
});

test('multi-color zone counting supports 0..5 extra colors and matches SPI HKD total', () => {
  for (let distinctCount = 0; distinctCount <= 6; distinctCount += 1) {
    const state = createDefaultState();
    state.shape = 'round';
    state.size = '6"';
    state.styleAColorOption = 'multi';
    applyZoneColors(state, distinctCount);

    const { pricing, tintedColors, extraColorCount, extraColorCost } = computeFrontendTotal(
      state,
      { multiColorPaid: true }
    );

    const expectedExtra = Math.max(0, distinctCount - 1);
    assert.equal(tintedColors.length, distinctCount);
    assert.equal(extraColorCount, expectedExtra);
    assert.equal(extraColorCost, expectedExtra * 20);
    assert.equal(pricing.total, 738 + expectedExtra * 20);

    const spi = computeVerifiedTotal(
      stateToSpiOptions(state, { extraColorCount, letterCount: pricing.letterCount })
    );
    assert.equal(spi.total, pricing.total);
  }
});

test('getDistinctTintedColors ignores white variants and deduplicates hex case-insensitively', () => {
  const zones = {
    base: '#fffdf7',
    crown: '#F7C8D6',
    middle: '#ffffff',
    rim: '#f7c8d6',
    bottom: '  #FFFDF7  ',
    swags: '#B5DCFA',
  };

  const tinted = getDistinctTintedColors(zones);
  assert.equal(tinted.length, 2);
});

test('noSideSwag color counting excludes hidden swags zone when integrated', () => {
  const state = createDefaultState();
  state.shape = 'round';
  state.size = '6"';
  state.pipingStyle = 'A';
  state.styleAColorOption = 'multi';
  setAllZonesWhite(state);
  state.zones.crown = '#F7C8D6';
  state.zones.rim = '#F7C8D6';
  state.zones.bottom = '#F7C8D6';
  state.zones.swags = '#B5DCFA'; // unique color on side swags only

  state.addons.noSideSwag = false;
  const withSwag = computeFrontendTotal(state, { multiColorPaid: true });
  assert.equal(withSwag.extraColorCount, 1);
  assert.equal(withSwag.pricing.total, 738 + 20);

  // Once noSideSwag is enabled, hidden swags colour should not incur extra color fee.
  state.addons.noSideSwag = true;
  assert.equal(isMultiColorZones(state.zones), true);
  assert.equal(isMultiColorZones(state.zones, { excludeSwags: true }), false);
  assert.deepEqual(getDistinctTintedColors(state.zones, { excludeSwags: true }), ['#F7C8D6']);
  assert.deepEqual(getDistinctTintedColors(state.zones, { noSideSwag: true }), ['#F7C8D6']);

  const withoutSwag = computeFrontendTotal(state, { multiColorPaid: true });
  assert.equal(withoutSwag.extraColorCount, 0);
  assert.equal(withoutSwag.pricing.total, 738);

  const spi = computeVerifiedTotal(
    stateToSpiOptions(state, {
      extraColorCount: withoutSwag.extraColorCount,
      letterCount: withoutSwag.pricing.letterCount,
    })
  );
  assert.equal(spi.total, withoutSwag.pricing.total);
});

test('single flower (+60) vs double flower (+90) and bow (+40) pricing parity', () => {
  assert.equal(FLOWER_SINGLE_PRICE, 60);
  assert.equal(FLOWER_DOUBLE_PRICE, 90);

  const state = createDefaultState();
  state.shape = 'heart';
  state.size = '6"';

  // Flower unchecked even with flowerColorMode='double' charges +0
  state.addons.flower = false;
  state.addons.flowerColorMode = 'double';
  let fe = computeFrontendTotal(state);
  let spi = computeVerifiedTotal(
    stateToSpiOptions(state, { extraColorCount: 0, letterCount: 0 })
  );
  assert.equal(fe.pricing.total, 698);
  assert.equal(spi.total, 698);

  // Single flower (+60)
  state.addons.flower = true;
  state.addons.flowerColorMode = 'single';
  fe = computeFrontendTotal(state);
  spi = computeVerifiedTotal(stateToSpiOptions(state, { extraColorCount: 0, letterCount: 0 }));
  assert.equal(fe.pricing.total, 758);
  assert.equal(spi.total, 758);

  // Double flower (+90)
  state.addons.flowerColorMode = 'double';
  fe = computeFrontendTotal(state);
  spi = computeVerifiedTotal(stateToSpiOptions(state, { extraColorCount: 0, letterCount: 0 }));
  assert.equal(fe.pricing.total, 788);
  assert.equal(spi.total, 788);

  // Bow (+40)
  state.addons.flower = false;
  state.addons.bow = true;
  fe = computeFrontendTotal(state);
  spi = computeVerifiedTotal(stateToSpiOptions(state, { extraColorCount: 0, letterCount: 0 }));
  assert.equal(fe.pricing.total, 738);
  assert.equal(spi.total, 738);
});

test('alphabet whitespace stripping, empty text, and 24-char SPI cap match parity', () => {
  const state = createDefaultState();
  state.shape = 'round';
  state.size = '6"';
  state.addons.alphabet = true;

  // "  HAPPY   BDAY  " -> 9 non-whitespace chars * 12 = +108 -> 738 + 108 = 846
  state.addons.alphabetText = '  HAPPY   BDAY  ';
  let fe = computeFrontendTotal(state);
  let spi = computeVerifiedTotal(
    stateToSpiOptions(state, { extraColorCount: 0, letterCount: fe.pricing.letterCount })
  );
  assert.equal(fe.pricing.letterCount, 9);
  assert.equal(fe.pricing.total, 846);
  assert.equal(spi.total, 846);

  // Whitespace-only -> 0 letters -> +0
  state.addons.alphabetText = '   \t\n  ';
  fe = computeFrontendTotal(state);
  spi = computeVerifiedTotal(
    stateToSpiOptions(state, { extraColorCount: 0, letterCount: fe.pricing.letterCount })
  );
  assert.equal(fe.pricing.letterCount, 0);
  assert.equal(fe.pricing.total, 738);
  assert.equal(spi.total, 738);

  // Max UI input 24 chars -> 24 * 12 = +288 -> 1026
  state.addons.alphabetText = 'A'.repeat(24);
  fe = computeFrontendTotal(state);
  spi = computeVerifiedTotal(
    stateToSpiOptions(state, { extraColorCount: 0, letterCount: fe.pricing.letterCount })
  );
  assert.equal(fe.pricing.letterCount, 24);
  assert.equal(fe.pricing.total, 1026);
  assert.equal(spi.total, 1026);

  // SPI caps tampered alphaQty > 24 at 24 and clamps negative values to 0
  assert.equal(computeVerifiedTotal({ shape: 'round', size: '6"', alphaQty: '99' }).total, 1026);
  assert.equal(computeVerifiedTotal({ shape: 'round', size: '6"', alphaQty: '-5' }).total, 738);
});

test('caramel (+20) and ganache (+20) sauces match SPI parity', () => {
  const state = createDefaultState();
  state.shape = 'round';
  state.size = '5"';

  state.addons.caramel = true;
  state.addons.ganache = false;
  let fe = computeFrontendTotal(state);
  let spi = computeVerifiedTotal(stateToSpiOptions(state, { extraColorCount: 0, letterCount: 0 }));
  assert.equal(fe.pricing.total, 648);
  assert.equal(spi.total, 648);

  state.addons.caramel = false;
  state.addons.ganache = true;
  fe = computeFrontendTotal(state);
  spi = computeVerifiedTotal(stateToSpiOptions(state, { extraColorCount: 0, letterCount: 0 }));
  assert.equal(fe.pricing.total, 648);
  assert.equal(spi.total, 648);

  state.addons.caramel = true;
  state.addons.ganache = true;
  fe = computeFrontendTotal(state);
  spi = computeVerifiedTotal(stateToSpiOptions(state, { extraColorCount: 0, letterCount: 0 }));
  assert.equal(fe.pricing.total, 668);
  assert.equal(spi.total, 668);
});

test('full kitchen-sink combination matches QA-07 and maximum possible add-ons across locales', () => {
  // QA-07: Round 8" (1228) + 4 distinct non-white colours (3 extra = +60) + Double Flower (+90)
  // + Satin Bow (+40) + "TWENTY NINE" (10 letters = +120) + Caramel (+20) + Ganache (+20) = 1578
  const qa07 = createDefaultState();
  qa07.shape = 'round';
  qa07.size = '8"';
  qa07.styleAColorOption = 'multi';
  applyZoneColors(qa07, 4);
  qa07.addons.flower = true;
  qa07.addons.flowerColorMode = 'double';
  qa07.addons.bow = true;
  qa07.addons.alphabet = true;
  qa07.addons.alphabetText = 'TWENTY NINE';
  qa07.addons.caramel = true;
  qa07.addons.ganache = true;

  for (const lang of ['en', 'zh-HK', 'zh-CN']) {
    const fe = computeFrontendTotal(qa07, { multiColorPaid: true, lang });
    const spi = computeVerifiedTotal(
      stateToSpiOptions(qa07, {
        extraColorCount: fe.extraColorCount,
        letterCount: fe.pricing.letterCount,
      })
    );
    assert.equal(fe.pricing.total, 1578);
    assert.equal(spi.total, 1578);
  }

  // Max combination: 6 distinct colors (5 extra = +100) + 24 letters (+288) = 1786
  const maxState = createDefaultState();
  maxState.shape = 'round';
  maxState.size = '8"';
  maxState.styleAColorOption = 'multi';
  applyZoneColors(maxState, 6);
  maxState.addons.flower = true;
  maxState.addons.flowerColorMode = 'double';
  maxState.addons.bow = true;
  maxState.addons.alphabet = true;
  maxState.addons.alphabetText = 'ABCDEFGHIJKLMNOPQRSTUVWX';
  maxState.addons.caramel = true;
  maxState.addons.ganache = true;

  const feMax = computeFrontendTotal(maxState, { multiColorPaid: true });
  const spiMax = computeVerifiedTotal(
    stateToSpiOptions(maxState, {
      extraColorCount: feMax.extraColorCount,
      letterCount: feMax.pricing.letterCount,
    })
  );
  assert.equal(feMax.pricing.total, 1786);
  assert.equal(spiMax.total, 1786);
});

test('price tampering in handoff URL (total=1) is ignored by SPI getCatalogItems', async () => {
  const tamperedUrl = new URL(
    buildWixCartHandoffUrl(
      {
        orderRef: 'BA-SEC-01',
        shape: 'round',
        size: '8"',
        extraColorCount: 2,
        addons: {
          flower: true,
          flowerColorMode: 'double',
          bow: true,
          alphabetLetters: 5,
          caramel: true,
          ganache: true,
        },
        total: 1, // tampered client total
      },
      'en'
    )
  );
  tamperedUrl.searchParams.set('total', '1');
  assert.equal(tamperedUrl.searchParams.get('total'), '1');

  const q = tamperedUrl.searchParams;
  const options = {
    orderRef: q.get('rid'),
    shape: q.get('shape'),
    size: q.get('size'),
    extraColors: q.get('extraColors') || '0',
    flower: q.get('flower') || '',
    bow: q.get('bow') || '0',
    alphaQty: q.get('alphaQty') || '0',
    caramel: q.get('caramel') || '0',
    ganache: q.get('ganache') || '0',
    total: q.get('total'), // explicitly pass tampered field to confirm SPI ignores it
  };

  // Expected: 1228 + (2*20=40) + 90 + 40 + (5*12=60) + 20 + 20 = 1498
  const expectedVerified = 1498;
  assert.equal(computeVerifiedTotal(options).total, expectedVerified);

  const spiRes = await getCatalogItems({
    catalogReferences: [
      {
        catalogReference: {
          appId: '11111111-1111-4111-8111-111111111111',
          catalogItemId: options.orderRef,
          options,
        },
        quantity: 1,
      },
    ],
  });

  assert.equal(spiRes.catalogItems.length, 1);
  const item = spiRes.catalogItems[0];
  assert.equal(item.data.price, String(expectedVerified));
  assert.equal(item.data.itemType.preset, 'PHYSICAL');
  assert.equal(item.data.quantityAvailable, 1);
  assert.equal(item.data.physicalProperties.shippable, true);
  assert.equal(item.data.physicalProperties.sku, 'BA-SEC-01');
  assert.equal(item.data.productName.original, 'Custom Burn Away Cake (Round 8")');
  assert.equal(item.data.descriptionLines[0].plainText.original, 'BA-SEC-01');
});
