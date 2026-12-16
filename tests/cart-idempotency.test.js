import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

import {
  buildCartBridgePayload,
  buildWixCartHandoffUrl,
  computeDesignFingerprint,
  generateOrderRef,
  isLegacyBridgeFalseRejection,
  sanitizeCartErrorMessage,
  WIX_BURNAWAY_PAGE_URL,
  WIX_CART_HANDOFF_URL,
  WIX_CART_PAGE_URL,
  WIX_STORE_URL,
} from '../src/utils/wixHandoff.js';

const MOCK_STATE_KEY = Symbol.for('twentynine.wixCartMockState');

const mockState = {
  cartLineItems: [],
  getCurrentCartCalls: 0,
  addToCurrentCartCalls: 0,
  getCurrentCartError: null,
  omitReturnedItem: false,
  dbSaveCalls: [],
  dbThrowError: null,
  dbReturnValue: null,
};

globalThis[MOCK_STATE_KEY] = mockState;

const loaderSource = `
const MOCK_KEY = 'twentynine.wixCartMockState';

export async function resolve(specifier, context, nextResolve) {
  if (specifier === 'wix-web-module') {
    return { shortCircuit: true, url: 'mock:wix-web-module' };
  }
  if (specifier === 'wix-ecom-backend') {
    return { shortCircuit: true, url: 'mock:wix-ecom-backend' };
  }
  if (specifier === 'backend/customCakeDb.web') {
    return { shortCircuit: true, url: 'mock:wix-custom-cake-db' };
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url === 'mock:wix-web-module') {
    return {
      shortCircuit: true,
      format: 'module',
      source: \`
        export const Permissions = Object.freeze({
          Anyone: 'Anyone',
          Admin: 'Admin',
          SiteMember: 'SiteMember',
        });
        export function webMethod(_permissions, fn) {
          return fn;
        }
      \`,
    };
  }
  if (url === 'mock:wix-ecom-backend') {
    return {
      shortCircuit: true,
      format: 'module',
      source: \`
        const KEY = Symbol.for('\${MOCK_KEY}');
        export const currentCart = {
          async getCurrentCart() {
            const st = globalThis[KEY];
            st.getCurrentCartCalls += 1;
            if (st.getCurrentCartError) {
              throw st.getCurrentCartError;
            }
            return { _id: 'cart-test-1', lineItems: st.cartLineItems.map((x) => structuredClone(x)) };
          },
          async addToCurrentCart({ lineItems } = {}) {
            const st = globalThis[KEY];
            st.addToCurrentCartCalls += 1;
            if (st.omitReturnedItem) {
              return { _id: 'cart-test-1', lineItems: [] };
            }
            for (const item of lineItems || []) {
              st.cartLineItems.push(structuredClone(item));
            }
            return { _id: 'cart-test-1', lineItems: st.cartLineItems.map((x) => structuredClone(x)) };
          },
        };
      \`,
    };
  }
  if (url === 'mock:wix-custom-cake-db') {
    return {
      shortCircuit: true,
      format: 'module',
      source: \`
        const KEY = Symbol.for('\${MOCK_KEY}');
        export async function saveCustomCakeDesignSafe(orderRef, designPayload) {
          const st = globalThis[KEY];
          st.dbSaveCalls.push({ orderRef, designPayload });
          if (st.dbThrowError) {
            throw st.dbThrowError;
          }
          return st.dbReturnValue || { saved: true, orderRef };
        }
      \`,
    };
  }
  return nextLoad(url, context);
}
`;

register(`data:text/javascript;base64,${Buffer.from(loaderSource, 'utf8').toString('base64')}`, {
  parentURL: import.meta.url,
});

const {
  addCustomCakeToCart,
  buildCustomCakeLineItem,
  checkOrderRefInCart,
  executeAddCustomCake,
  findExistingOrderRefItem,
  normalizeCartInput,
} = await import('../wix/backend/customCakeCart.web.js');

const TEST_APP_ID = '11111111-1111-4111-8111-111111111111';

function resetMocks() {
  mockState.cartLineItems = [];
  mockState.getCurrentCartCalls = 0;
  mockState.addToCurrentCartCalls = 0;
  mockState.getCurrentCartError = null;
  mockState.omitReturnedItem = false;
  mockState.dbSaveCalls = [];
  mockState.dbThrowError = null;
  mockState.dbReturnValue = null;
}

test('wixHandoff constants and generateOrderRef follow contract', () => {
  assert.ok(WIX_STORE_URL.startsWith('https://'));
  assert.ok(WIX_CART_HANDOFF_URL.startsWith('https://'));
  assert.ok(WIX_BURNAWAY_PAGE_URL.startsWith('https://'));

  const refs = new Set();
  for (let i = 0; i < 20; i += 1) {
    const ref = generateOrderRef();
    assert.match(ref, /^BA-[A-Z0-9-]{4,36}$/);
    refs.add(ref);
  }
  assert.equal(refs.size, 20);
});

test('computeDesignFingerprint is deterministic across key order and changes on design changes', () => {
  const specA = {
    shape: 'round',
    size: '6"',
    flavourId: 'earl-grey',
    pipingStyle: 'Style A',
    extraColorCount: 2,
    addons: {
      flower: true,
      flowerColorMode: 'double',
      bow: true,
      alphabetLetters: 5,
      caramel: false,
      ganache: true,
    },
    summaryLines: [
      { label: 'Shape', value: 'Round 6"' },
      { label: 'Flavour', value: 'Earl Grey' },
    ],
  };

  const specB = {
    size: '6"',
    shape: 'round',
    pipingStyle: 'Style A',
    flavourId: 'earl-grey',
    extraColorCount: 2,
    summaryLines: [
      { value: 'Earl Grey', label: 'Flavour' },
      { value: 'Round 6"', label: 'Shape' },
    ],
    addons: {
      ganache: true,
      caramel: false,
      alphabetLetters: 5,
      bow: true,
      flowerColorMode: 'double',
      flower: true,
    },
  };

  const fpA = computeDesignFingerprint(specA);
  const fpB = computeDesignFingerprint(specB);
  assert.equal(fpA, fpB);

  assert.notEqual(
    fpA,
    computeDesignFingerprint({ ...specA, size: '8"' })
  );
  assert.notEqual(
    fpA,
    computeDesignFingerprint({ ...specA, flavourId: 'truffle-raspberry' })
  );
  assert.notEqual(
    fpA,
    computeDesignFingerprint({ ...specA, addons: { ...specA.addons, caramel: true } })
  );
  assert.notEqual(
    fpA,
    computeDesignFingerprint({ ...specA, extraColorCount: 3 })
  );
});

test('buildCartBridgePayload and buildWixCartHandoffUrl keep single consistent orderRef', () => {
  const baseSpec = {
    shape: 'heart',
    size: '8"',
    flavourId: 'cookie-cream',
    pipingStyle: 'Heart — Multi-Color',
    extraColorCount: 1,
    total: 1098,
    addons: {
      flower: true,
      flowerColorMode: 'single',
      bow: true,
      alphabetLetters: 4,
      caramel: false,
      ganache: true,
    },
  };

  const payload = buildCartBridgePayload(baseSpec, 'zh-HK', 'req-fixed-1');
  const parsedUrl = new URL(payload.handoffUrl);

  assert.equal(payload.type, 'TWENTYNINE_ADD_CUSTOM_CAKE');
  assert.equal(payload.version, 2);
  assert.equal(payload.requestId, 'req-fixed-1');
  assert.equal(payload.lang, 'zh-HK');
  assert.match(payload.orderRef, /^BA-[A-Z0-9-]{4,36}$/);
  assert.equal(payload.orderRef, payload.spec.orderRef);
  assert.equal(parsedUrl.searchParams.get('rid'), payload.orderRef);
  assert.equal(parsedUrl.searchParams.get('v'), '2');
  assert.equal(parsedUrl.searchParams.get('lang'), 'zh-HK');
  assert.equal(parsedUrl.searchParams.get('shape'), 'heart');
  assert.equal(parsedUrl.searchParams.get('size'), '8"');
  assert.equal(parsedUrl.searchParams.get('extraColors'), '1');
  assert.equal(parsedUrl.searchParams.get('flower'), 'single');
  assert.equal(parsedUrl.searchParams.get('bow'), '1');
  assert.equal(parsedUrl.searchParams.get('alphaQty'), '4');
  assert.equal(parsedUrl.searchParams.get('caramel'), null);
  assert.equal(parsedUrl.searchParams.get('ganache'), '1');
  assert.equal(parsedUrl.searchParams.get('total'), '1098');

  // Reuses valid explicit orderRef
  const explicitPayload = buildCartBridgePayload(
    { ...baseSpec, orderRef: 'ba-custom-9988' },
    'en'
  );
  assert.equal(explicitPayload.orderRef, 'BA-CUSTOM-9988');
  assert.equal(explicitPayload.spec.orderRef, 'BA-CUSTOM-9988');
  assert.equal(new URL(explicitPayload.handoffUrl).searchParams.get('rid'), 'BA-CUSTOM-9988');

  // Replaces malformed orderRef
  const sanitizedUrl = new URL(
    buildWixCartHandoffUrl({ ...baseSpec, orderRef: 'invalid<script>' }, 'en')
  );
  assert.match(sanitizedUrl.searchParams.get('rid'), /^BA-[A-Z0-9-]{4,36}$/);
});

test('customCakeCart pure helpers normalize flat & nested specs, build line items, and detect existing orderRefs', () => {
  const flatNormalized = normalizeCartInput({
    orderRef: '  ba-flat-1234  ',
    shape: 'heart',
    size: '4"', // invalid for heart -> normalized to 6"
    extraColors: '99', // clamped to 10
    flower: 'double',
    bow: '1',
    alphaQty: '30', // clamped to 24
    caramel: '1',
    ganache: '0',
    lang: 'zh-CN',
  });

  assert.equal(flatNormalized.orderRef, 'BA-FLAT-1234');
  assert.equal(flatNormalized.shape, 'heart');
  assert.equal(flatNormalized.size, '6"');
  assert.equal(flatNormalized.extraColors, 10);
  assert.equal(flatNormalized.flower, 'double');
  assert.equal(flatNormalized.bow, true);
  assert.equal(flatNormalized.alphaQty, 24);
  assert.equal(flatNormalized.caramel, true);
  assert.equal(flatNormalized.ganache, false);
  assert.equal(flatNormalized.lang, 'zh-CN');

  const nestedNormalized = normalizeCartInput({
    spec: {
      orderRef: 'BA-NESTED-5678',
      shape: 'round',
      size: '8',
      flavourId: 'earl-grey',
      flavour: 'Earl Grey',
      pipingStyle: 'Style A',
      extraColorCount: 2,
      topImage: 'data:image/png;base64,AAAA',
      topImageName: 'cover.png',
      addons: {
        flower: true,
        flowerColorMode: 'single',
        bow: true,
        alphabet: true,
        alphabetText: '  HI   MOM ',
        caramel: false,
        ganache: true,
      },
    },
  });

  assert.equal(nestedNormalized.orderRef, 'BA-NESTED-5678');
  assert.equal(nestedNormalized.shape, 'round');
  assert.equal(nestedNormalized.size, '8"');
  assert.equal(nestedNormalized.extraColors, 2);
  assert.equal(nestedNormalized.flower, 'single');
  assert.equal(nestedNormalized.bow, true);
  assert.equal(nestedNormalized.alphaQty, 5);
  assert.equal(nestedNormalized.ganache, true);
  // Raw base64 photo must NEVER leak into designPayload stored in Wix Data
  assert.equal(nestedNormalized.designPayload.topDesign.hasPhoto, true);
  assert.equal(nestedNormalized.designPayload.topDesign.fileName, 'cover.png');
  assert.equal(nestedNormalized.designPayload.topDesign.topImage, undefined);

  const lineItem = buildCustomCakeLineItem(TEST_APP_ID, nestedNormalized);
  assert.equal(lineItem.quantity, 1);
  assert.equal(lineItem.catalogReference.appId, TEST_APP_ID);
  assert.equal(lineItem.catalogReference.catalogItemId, 'BA-NESTED-5678');
  assert.equal(lineItem.catalogReference.options.orderRef, 'BA-NESTED-5678');
  assert.equal(lineItem.catalogReference.options.size, '8"');
  assert.equal(lineItem.catalogReference.options.alphaQty, '5');

  const matchedDirect = findExistingOrderRefItem({ lineItems: [lineItem] }, 'ba-nested-5678');
  assert.ok(matchedDirect);
  const matchedNested = findExistingOrderRefItem(
    {
      cart: {
        lineItems: [
          {
            catalogReference: {
              appId: TEST_APP_ID,
              catalogItemId: 'OTHER',
              options: { orderRef: 'BA-OPT-9999' },
            },
          },
        ],
      },
    },
    'BA-OPT-9999'
  );
  assert.ok(matchedNested);
  assert.equal(findExistingOrderRefItem({ lineItems: [lineItem] }, 'BA-MISSING-0000'), null);
});

test('addCustomCakeToCart rejects unconfigured placeholder appId without mutating cart', async () => {
  resetMocks();
  const prevEnv = process.env.WIX_CUSTOM_CATALOG_APP_ID;
  delete process.env.WIX_CUSTOM_CATALOG_APP_ID;

  try {
    await assert.rejects(
      () =>
        addCustomCakeToCart({
          orderRef: 'BA-UNCONFIG-1',
          shape: 'round',
          size: '6"',
        }),
      /CUSTOM_CATALOG_APP_ID/
    );
    assert.equal(mockState.addToCurrentCartCalls, 0);
  } finally {
    if (prevEnv !== undefined) {
      process.env.WIX_CUSTOM_CATALOG_APP_ID = prevEnv;
    }
  }
});

test('addCustomCakeToCart executes server-side idempotency and never calls addToCurrentCart twice for same orderRef', async () => {
  resetMocks();
  const prevEnv = process.env.WIX_CUSTOM_CATALOG_APP_ID;
  process.env.WIX_CUSTOM_CATALOG_APP_ID = TEST_APP_ID;

  try {
    // Even if initial getCurrentCart throws CART_NOT_FOUND, first call adds once
    mockState.getCurrentCartError = new Error('CART_NOT_FOUND');

    const first = await addCustomCakeToCart({
      orderRef: 'BA-IDEMP-0001',
      shape: 'round',
      size: '6"',
      extraColors: '1',
      bow: '1',
    });

    assert.equal(first.ok, true);
    assert.equal(first.duplicate, false);
    assert.equal(first.orderRef, 'BA-IDEMP-0001');
    assert.equal(mockState.addToCurrentCartCalls, 1);
    assert.equal(mockState.cartLineItems.length, 1);
    assert.equal(mockState.dbSaveCalls.length, 1);

    // Clear CART_NOT_FOUND error so getCurrentCart returns existing cart
    mockState.getCurrentCartError = null;

    // Second call with the SAME orderRef must detect duplicate and NOT call addToCurrentCart again
    const second = await addCustomCakeToCart({
      orderRef: 'BA-IDEMP-0001',
      shape: 'round',
      size: '6"',
      extraColors: '1',
      bow: '1',
    });

    assert.equal(second.ok, true);
    assert.equal(second.duplicate, true);
    assert.equal(second.orderRef, 'BA-IDEMP-0001');
    assert.equal(mockState.addToCurrentCartCalls, 1);
    assert.equal(mockState.cartLineItems.length, 1);

    // Distinct orderRef adds a second separate custom cake line item
    const third = await addCustomCakeToCart({
      orderRef: 'BA-IDEMP-0002',
      shape: 'heart',
      size: '8"',
    });

    assert.equal(third.ok, true);
    assert.equal(third.duplicate, false);
    assert.equal(third.orderRef, 'BA-IDEMP-0002');
    assert.equal(mockState.addToCurrentCartCalls, 2);
    assert.equal(mockState.cartLineItems.length, 2);
  } finally {
    if (prevEnv === undefined) {
      delete process.env.WIX_CUSTOM_CATALOG_APP_ID;
    } else {
      process.env.WIX_CUSTOM_CATALOG_APP_ID = prevEnv;
    }
  }
});

test('addCustomCakeToCart does not break cart addition if CustomCakeDesigns DB save fails, and throws if returned cart lacks item', async () => {
  resetMocks();
  const prevEnv = process.env.WIX_CUSTOM_CATALOG_APP_ID;
  process.env.WIX_CUSTOM_CATALOG_APP_ID = TEST_APP_ID;

  try {
    mockState.dbThrowError = new Error('WDE0025: Collection CustomCakeDesigns does not exist');
    const res = await addCustomCakeToCart({
      orderRef: 'BA-DBFAIL-0001',
      shape: 'round',
      size: '5"',
    });
    assert.equal(res.ok, true);
    assert.equal(res.duplicate, false);
    assert.equal(mockState.addToCurrentCartCalls, 1);

    mockState.dbThrowError = null;
    mockState.omitReturnedItem = true;
    await assert.rejects(
      () =>
        executeAddCustomCake(
          { orderRef: 'BA-MISSING-RET', shape: 'round', size: '6"' },
          { appId: TEST_APP_ID }
        ),
      /not returned by the ecom-catalog Service Plugin/
    );
  } finally {
    if (prevEnv === undefined) {
      delete process.env.WIX_CUSTOM_CATALOG_APP_ID;
    } else {
      process.env.WIX_CUSTOM_CATALOG_APP_ID = prevEnv;
    }
  }
});

test('isLegacyBridgeFalseRejection detects legacy Wix false rejection without matching real v2 errors', () => {
  assert.ok(WIX_CART_PAGE_URL.endsWith('/cart-page'));

  // Exact legacy Wix /burnawayboard false-rejection payload
  assert.equal(
    isLegacyBridgeFalseRejection(
      {
        type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
        ok: false,
        error: 'Could not add cake to cart.',
      },
      { ackReceived: false }
    ),
    true
  );

  // Must NOT match when v2 ACK was received or requestId/orderRef is present
  assert.equal(
    isLegacyBridgeFalseRejection(
      {
        type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
        ok: false,
        error: 'Could not add cake to cart.',
      },
      { ackReceived: true }
    ),
    false
  );
  assert.equal(
    isLegacyBridgeFalseRejection(
      {
        type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
        ok: false,
        requestId: 'req-123',
        orderRef: 'BA-TEST-1111',
        error: 'Could not add cake to cart.',
      },
      { ackReceived: false }
    ),
    false
  );
  // Must NOT match real errors with other messages
  assert.equal(
    isLegacyBridgeFalseRejection(
      {
        type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
        ok: false,
        error: 'Invalid custom cake specification.',
      },
      { ackReceived: false }
    ),
    false
  );
});

test('sanitizeCartErrorMessage hides raw Wix internal errors while preserving friendly copy', () => {
  const fallback = 'Could not confirm cart sync.';
  assert.equal(
    sanitizeCartErrorMessage(
      'Unable to handle the request. Contact the site administrator or view site monitoring logs for more information.',
      fallback
    ),
    fallback
  );
  assert.equal(
    sanitizeCartErrorMessage('Error: WDE0025 collection missing', fallback),
    fallback
  );
  assert.equal(
    sanitizeCartErrorMessage('CUSTOM_CATALOG_APP_ID is not configured', fallback),
    fallback
  );
  assert.equal(
    sanitizeCartErrorMessage('Please choose a cake size first.', fallback),
    'Please choose a cake size first.'
  );
});

test('findExistingOrderRefItem matches Wix v2 cart shapes and executeAddCustomCake recovers if item is in cart after add error', async () => {
  const v2Cart = {
    cart: {
      lineItems: [
        {
          source: {
            catalogReference: {
              appId: TEST_APP_ID,
              catalogItemId: 'BA-V2-9999',
              options: { orderRef: 'BA-V2-9999' },
            },
          },
          attributes: {
            physicalProperties: { sku: 'BA-V2-9999' },
          },
        },
      ],
    },
  };

  assert.ok(findExistingOrderRefItem(v2Cart, 'ba-v2-9999'));
  assert.ok(
    findExistingOrderRefItem(
      { lineItems: [{ physicalProperties: { sku: 'BA-SKU-4321' } }] },
      'BA-SKU-4321'
    )
  );

  // Simulate Wix throwing an error on addToCurrentCart after persisting the item in cart
  let getCalls = 0;
  const flakyCartApi = {
    async getCurrentCart() {
      getCalls += 1;
      if (getCalls === 1) {
        return { _id: 'cart-flaky', lineItems: [] };
      }
      return {
        _id: 'cart-flaky',
        lineItems: [
          {
            catalogReference: {
              appId: TEST_APP_ID,
              catalogItemId: 'BA-RECOVER-01',
              options: { orderRef: 'BA-RECOVER-01' },
            },
          },
        ],
      };
    },
    async addToCurrentCart() {
      throw new Error('Unable to handle the request.');
    },
  };

  const recovered = await executeAddCustomCake(
    { orderRef: 'BA-RECOVER-01', shape: 'round', size: '6"' },
    { appId: TEST_APP_ID, currentCartApi: flakyCartApi, saveDesignSafe: async () => ({ saved: true }) }
  );

  assert.equal(recovered.ok, true);
  assert.equal(recovered.duplicate, true);
  assert.equal(recovered.orderRef, 'BA-RECOVER-01');

  // Verify checkOrderRefInCart works against global mock state
  resetMocks();
  const prevEnv = process.env.WIX_CUSTOM_CATALOG_APP_ID;
  process.env.WIX_CUSTOM_CATALOG_APP_ID = TEST_APP_ID;
  try {
    const before = await checkOrderRefInCart('BA-CHK-0001');
    assert.equal(before.ok, true);
    assert.equal(before.inCart, false);

    await addCustomCakeToCart({ orderRef: 'BA-CHK-0001', shape: 'round', size: '6"' });

    const after = await checkOrderRefInCart('BA-CHK-0001');
    assert.equal(after.ok, true);
    assert.equal(after.inCart, true);
    assert.equal(after.itemCount, 1);
  } finally {
    if (prevEnv === undefined) {
      delete process.env.WIX_CUSTOM_CATALOG_APP_ID;
    } else {
      process.env.WIX_CUSTOM_CATALOG_APP_ID = prevEnv;
    }
  }
});
