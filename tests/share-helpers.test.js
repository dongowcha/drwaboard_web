import test from 'node:test';
import assert from 'node:assert/strict';

import { FLAVOURS, SIZES, STYLE_A_EXTRA_COLOR_PRICE } from '../src/constants/cakeOptions.js';
import {
  calculateCakePricing,
  createDefaultState,
  getDistinctTintedColors,
} from '../src/utils/colorAndFormat.js';
import {
  buildShareDesignUrl,
  buildSocialShareText,
  buildWhatsAppShareUrl,
  decodeDesignFromShareParam,
  encodeDesignToShareParam,
} from '../src/utils/shareHelpers.js';

const ALLOWLISTED_FONTS = new Set([
  'Great Vibes',
  'Dancing Script',
  'Playfair Display',
  'Pacifico',
  'Sacramento',
  'Caveat',
  'Fredoka',
  'Quicksand',
  'DM Sans',
]);

test('encodeDesignToShareParam and decodeDesignFromShareParam round-trip EN/HK/CN Unicode designs without binary photos', () => {
  const state = createDefaultState();
  state.shape = 'heart';
  state.size = '8"';
  state.flavour = 'truffle-raspberry';
  state.heartColorOption = 'multi';
  state.zones = {
    base: '#F7C8D6',
    crown: '#C94C5A',
    middle: '#F7C8D6',
    rim: '#82314A',
    bottom: '#3B3430',
    swags: '#F7C8D6',
  };
  state.topMode = 'message';
  state.topMsg = {
    text: '生日快樂 🎂\n點火驚喜 Burn Away!',
    font: 'Playfair Display',
    color: '#C86D51',
    size: 21,
  };
  state.revealMode = 'message';
  state.revealMsg = {
    text: '永远爱你 ♥ 周年纪念',
    font: 'Dancing Script',
    color: '#8A63A8',
    size: 22,
  };
  state.burnPct = 45;
  state.topImage = 'data:image/png;base64,' + 'A'.repeat(20000);
  state.topImageName = 'couple-top.png';
  state.revealImage = 'data:image/jpeg;base64,' + 'B'.repeat(20000);
  state.revealImageName = 'surprise.jpg';
  state.addons = {
    ...state.addons,
    noSideSwag: true,
    noBurnawayLayer: false,
    flower: true,
    flowerColorMode: 'double',
    flowerColor1: '#F7C8D6',
    flowerColor2: '#BFDDF0',
    bow: true,
    bowColor: '#6D1B2A',
    alphabet: true,
    alphabetText: 'HAPPY BDAY',
    alphabetColor: '#3B312C',
    caramel: true,
    ganache: true,
  };

  const param = encodeDesignToShareParam(state, 'zh-HK');
  assert.equal(typeof param, 'string');
  assert.match(param, /^[A-Za-z0-9_-]+$/);
  // Binary images must be excluded so the share param stays compact
  assert.ok(param.length < 4000, `Share param unexpectedly large: ${param.length}`);
  assert.ok(!param.includes('AAAA'));
  assert.ok(!param.includes('BBBB'));

  const decoded = decodeDesignFromShareParam(param);
  assert.ok(decoded, 'Expected valid decoded payload');
  assert.equal(decoded.lang, 'zh-HK');

  const patch = decoded.statePatch;
  assert.equal(patch.shape, 'heart');
  assert.equal(patch.size, '8"');
  assert.equal(patch.flavour, 'truffle-raspberry');
  assert.equal(patch.heartColorOption, 'multi');
  assert.equal(patch.zones.crown, '#C94C5A');
  assert.equal(patch.topMsg.text, state.topMsg.text);
  assert.equal(patch.topMsg.font, 'Playfair Display');
  assert.equal(patch.revealMsg.text, state.revealMsg.text);
  assert.equal(patch.burnPct, 45);
  assert.equal(patch.addons.noSideSwag, true);
  assert.equal(patch.addons.flower, true);
  assert.equal(patch.addons.flowerColorMode, 'double');
  assert.equal(patch.addons.bow, true);
  assert.equal(patch.addons.alphabet, true);
  assert.equal(patch.addons.alphabetText, 'HAPPY BDAY');
  assert.equal(patch.addons.caramel, true);
  assert.equal(patch.addons.ganache, true);
  assert.equal(patch.topImage || null, null);
  assert.equal(patch.revealImage || null, null);
});

test('buildShareDesignUrl emits valid URL in Node and round-trips through ?d= parameter', () => {
  const state = createDefaultState();
  state.shape = 'round';
  state.size = '5"';
  state.topMsg.text = 'Happy Birthday!';

  const defaultUrlStr = buildShareDesignUrl(state, 'en');
  const defaultUrl = new URL(defaultUrlStr);
  assert.equal(defaultUrl.origin, 'https://studio.twentyninecake.com');
  const dParam = defaultUrl.searchParams.get('d');
  assert.ok(dParam);
  assert.match(dParam, /^[A-Za-z0-9_-]+$/);

  const decoded = decodeDesignFromShareParam(dParam);
  assert.equal(decoded?.lang, 'en');
  assert.equal(decoded?.statePatch?.shape, 'round');
  assert.equal(decoded?.statePatch?.size, '5"');
  assert.equal(decoded?.statePatch?.topMsg?.text, 'Happy Birthday!');

  const customUrl = new URL(
    buildShareDesignUrl(state, 'zh-CN', 'https://www.twentyninecake.com/burnawayboard')
  );
  assert.equal(customUrl.origin, 'https://www.twentyninecake.com');
  assert.equal(customUrl.pathname, '/burnawayboard');
  assert.equal(decodeDesignFromShareParam(customUrl.searchParams.get('d'))?.lang, 'zh-CN');
});

test('decodeDesignFromShareParam rejects corrupted payloads and neutralizes tampered XSS/invalid fields', () => {
  assert.equal(decodeDesignFromShareParam(''), null);
  assert.equal(decodeDesignFromShareParam(null), null);
  assert.equal(decodeDesignFromShareParam('!!!not-base64!!!'), null);

  const encodeRawJson = (obj) =>
    Buffer.from(JSON.stringify(obj), 'utf8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

  // Wrong schema version or invalid shape must return null
  assert.equal(decodeDesignFromShareParam(encodeRawJson({ v: 99, shape: 'round', size: '6"' })), null);
  assert.equal(decodeDesignFromShareParam(encodeRawJson({ v: 1, shape: 'triangle', size: '6"' })), null);
  assert.equal(
    decodeDesignFromShareParam(
      Buffer.from('{not valid json', 'utf8').toString('base64url')
    ),
    null
  );

  // Invalid size for heart, invalid flavour, or invalid pipingStyle must return null
  assert.equal(
    decodeDesignFromShareParam(encodeRawJson({ v: 1, shape: 'heart', size: '4"' })),
    null
  );
  assert.equal(
    decodeDesignFromShareParam(
      encodeRawJson({ v: 1, shape: 'round', size: '6"', flavour: 'evil-flavour' })
    ),
    null
  );
  assert.equal(
    decodeDesignFromShareParam(
      encodeRawJson({ v: 1, shape: 'round', size: '6"', pipingStyle: 'Z' })
    ),
    null
  );

  // Tampered XSS font, hex injection, and out-of-range numbers with valid structure
  const tampered = encodeRawJson({
    v: 1,
    lang: 'en',
    shape: 'heart',
    size: '6"',
    flavour: 'earl-grey',
    pipingStyle: 'A',
    zones: {
      base: '#FFF" onload="alert(1)',
      crown: 'javascript:alert(1)',
      middle: '#123',
      rim: '#456',
      bottom: '#789',
      swags: '#ABC',
    },
    topMode: 'calendar',
    calendar: {
      year: 2026,
      month: 2,
      day: 15,
      heartEnabled: true,
      heartColor: '#E00" onclick="xss()',
      font: "Great Vibes';background:url(https://evil.com)",
      color: '#5A4" onmouseover="xss()',
    },
    topMsg: {
      text: 'Hello',
      font: 'EvilFont;url(1)',
      color: 'red" onload="xss()',
      size: 999,
    },
    revealMode: 'message',
    revealMsg: {
      text: 'Surprise',
      font: '<script>',
      color: '#000" onfocus="xss()',
      size: 20,
    },
    burnPct: 500,
    addons: {
      bow: true,
      bowColor: '#000" onload="xss()',
    },
  });

  const result = decodeDesignFromShareParam(tampered);
  assert.ok(result !== null);
  const p = result.statePatch;
  assert.ok(SIZES[p.shape].some((s) => s.id === p.size), 'Size must be valid for shape');
  assert.ok(FLAVOURS.some((f) => f.id === p.flavour), 'Flavour must be valid');
  assert.ok(p.pipingStyle === 'A' || p.pipingStyle === 'B');
  assert.match(p.zones.base, /^#[0-9A-F]{6}$/);
  assert.match(p.zones.crown, /^#[0-9A-F]{6}$/);
  assert.match(p.calendar.heartColor, /^#[0-9A-F]{6}$/);
  assert.match(p.calendar.color, /^#[0-9A-F]{6}$/);
  assert.match(p.topMsg.color, /^#[0-9A-F]{6}$/);
  assert.match(p.revealMsg.color, /^#[0-9A-F]{6}$/);
  assert.match(p.addons.bowColor, /^#[0-9A-F]{6}$/);
  assert.ok(ALLOWLISTED_FONTS.has(p.calendar.font));
  assert.ok(ALLOWLISTED_FONTS.has(p.topMsg.font));
  assert.ok(ALLOWLISTED_FONTS.has(p.revealMsg.font));
  assert.ok(p.burnPct >= 0 && p.burnPct <= 100);
  assert.ok(p.topMsg.size >= 10 && p.topMsg.size <= 36);
});

test('buildSocialShareText and buildWhatsAppShareUrl format localized captions across en, zh-HK, and zh-CN', () => {
  const state = createDefaultState();
  state.shape = 'round';
  state.size = '6"';
  state.addons.bow = true;
  const tinted = getDistinctTintedColors(state.zones);
  const pricing = calculateCakePricing(state, 0, 0, tinted, 'en');
  const shareUrl = buildShareDesignUrl(state, 'en');
  const activeFlavour = FLAVOURS[0];

  const enText = buildSocialShareText({
    state,
    pricing,
    shapeTitle: 'Round',
    styleLabel: 'Style A (Single Color)',
    activeFlavour,
    lang: 'en',
    shareUrl,
  });
  assert.ok(enText.includes(shareUrl));
  assert.ok(enText.includes('778'));
  assert.ok(enText.includes('Round') || enText.includes('6"'));

  const hkText = buildSocialShareText({
    state,
    pricing,
    shapeTitle: '圓形',
    styleLabel: 'A 款',
    activeFlavour,
    lang: 'zh-HK',
    shareUrl,
  });
  assert.ok(hkText.includes(shareUrl));
  assert.ok(hkText.includes('778'));
  assert.match(hkText, /[\u4e00-\u9fff]/);

  const cnText = buildSocialShareText({
    state,
    pricing,
    shapeTitle: '圆形',
    styleLabel: 'A 款',
    activeFlavour,
    lang: 'zh-CN',
    shareUrl,
  });
  assert.ok(cnText.includes(shareUrl));
  assert.ok(cnText.includes('778'));
  assert.match(cnText, /[\u4e00-\u9fff]/);

  const waUrl = buildWhatsAppShareUrl(hkText);
  const parsedWa = new URL(waUrl);
  assert.equal(parsedWa.origin, 'https://wa.me');
  assert.equal(parsedWa.searchParams.get('text'), hkText);
});
