import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

import { createDefaultState } from '../src/utils/colorAndFormat.js';
import {
  ALLOWED_WIX_ORIGINS,
  escapeHtml,
  getPreferredParentOrigin,
  isTrustedWixOrigin,
  sanitizeFontName,
  sanitizeHexColor,
  sanitizeImageDataUrl,
  sanitizeOrderRef,
  validateUploadedImageFile,
} from '../src/utils/security.js';

let esbuildUrl = '';
try {
  esbuildUrl = import.meta.resolve('esbuild');
} catch {
  esbuildUrl = '';
}

const jsxLoaderSource = `
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

let esbuildMod = null;
export async function initialize(data) {
  if (data?.esbuildUrl) {
    esbuildMod = await import(data.esbuildUrl);
  }
}

export async function load(url, context, nextLoad) {
  if (url.endsWith('.jsx')) {
    const raw = readFileSync(fileURLToPath(url), 'utf8');
    if (esbuildMod?.transformSync) {
      const transformed = esbuildMod.transformSync(raw, {
        loader: 'jsx',
        jsx: 'automatic',
        sourcefile: fileURLToPath(url),
      });
      return {
        shortCircuit: true,
        format: 'module',
        source: transformed.code,
      };
    }
    const stripped = raw
      .replace(/import\\s+\\{\\s*useMemo\\s*\\}\\s+from\\s+['"]react['"];?/, 'const useMemo = (fn) => fn();')
      .replace(/return\\s*\\(\\s*<svg[\\s\\S]*?\\/>\\s*\\);/, 'return null;');
    return {
      shortCircuit: true,
      format: 'module',
      source: stripped,
    };
  }
  return nextLoad(url, context);
}
`;

register(`data:text/javascript;base64,${Buffer.from(jsxLoaderSource, 'utf8').toString('base64')}`, {
  parentURL: import.meta.url,
  data: { esbuildUrl },
});

const { buildSideViewInnerSvg, buildTopViewInnerSvg } = await import('../src/utils/svgPiping.jsx');

test('isTrustedWixOrigin accepts legitimate Wix/studio origins and rejects spoofed or insecure origins', () => {
  for (const origin of ALLOWED_WIX_ORIGINS) {
    assert.equal(isTrustedWixOrigin(origin), true, `Expected trusted origin: ${origin}`);
  }

  assert.equal(isTrustedWixOrigin('https://mybakery.wixsite.com'), true);
  assert.equal(isTrustedWixOrigin('https://studio-site.wixstudio.com'), true);
  assert.equal(isTrustedWixOrigin('https://test.editorx.io'), true);
  assert.equal(isTrustedWixOrigin('https://static.filesusr.com'), true);
  assert.equal(isTrustedWixOrigin('https://editor.wix.com'), true);

  // Spoofed & invalid origins MUST be rejected
  assert.equal(isTrustedWixOrigin('https://twentyninecake.com.evil.com'), false);
  assert.equal(isTrustedWixOrigin('https://www.twentyninecake.com.attacker.io'), false);
  assert.equal(isTrustedWixOrigin('https://evil-twentyninecake.com'), false);
  assert.equal(isTrustedWixOrigin('http://www.twentyninecake.com'), false);
  assert.equal(isTrustedWixOrigin('https://wixsite.com.evil.com'), false);
  assert.equal(isTrustedWixOrigin('https://sub.sub.wixsite.com'), false);
  assert.equal(isTrustedWixOrigin('javascript:alert(1)'), false);
  assert.equal(isTrustedWixOrigin('https://www.twentyninecake.com evil'), false);
  assert.equal(isTrustedWixOrigin('null'), false);
  assert.equal(isTrustedWixOrigin(''), false);
  assert.equal(isTrustedWixOrigin(null), false);
  assert.equal(isTrustedWixOrigin(undefined), false);

  // Non-dev Node environment must reject localhost
  assert.equal(isTrustedWixOrigin('http://localhost:5173'), false);
  assert.equal(isTrustedWixOrigin('http://127.0.0.1:4173'), false);

  // Safe in Node without document
  assert.equal(getPreferredParentOrigin(), 'https://www.twentyninecake.com');
});

test('sanitizeHexColor normalizes 3/6-digit hex and blocks attribute injection', () => {
  assert.equal(sanitizeHexColor('#abc'), '#AABBCC');
  assert.equal(sanitizeHexColor('  #f7c8d6  '), '#F7C8D6');
  assert.equal(sanitizeHexColor('#123456'), '#123456');

  assert.equal(sanitizeHexColor('#FFF" onload="alert(1)'), '#FFFDF7');
  assert.equal(sanitizeHexColor('red', '#112233'), '#112233');
  assert.equal(sanitizeHexColor('rgb(255,0,0)'), '#FFFDF7');
  assert.equal(sanitizeHexColor('url(javascript:alert(1))'), '#FFFDF7');
  assert.equal(sanitizeHexColor('#12345'), '#FFFDF7');
  assert.equal(sanitizeHexColor(null), '#FFFDF7');
});

test('sanitizeFontName enforces strict allowlist and blocks CSS injection', () => {
  const allowed = [
    'Great Vibes',
    'Dancing Script',
    'Playfair Display',
    'Pacifico',
    'Sacramento',
    'Caveat',
    'Fredoka',
    'Quicksand',
    'DM Sans',
  ];
  for (const font of allowed) {
    assert.equal(sanitizeFontName(font), font);
  }

  assert.equal(sanitizeFontName("Great Vibes';background:url(https://evil.com)"), 'Great Vibes');
  assert.equal(sanitizeFontName('Playfair Display";alert(1)'), 'Great Vibes');
  assert.equal(sanitizeFontName('<script>alert(1)</script>', 'Quicksand'), 'Quicksand');
  assert.equal(sanitizeFontName('Comic Sans MS'), 'Great Vibes');
  assert.equal(sanitizeFontName(''), 'Great Vibes');
  assert.equal(sanitizeFontName(undefined), 'Great Vibes');
});

test('sanitizeImageDataUrl permits raster base64 data URLs and blocks SVG/HTML/JS XSS', () => {
  const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB';
  const validJpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  const validWebp = 'data:image/webp;base64,UklGRh4AAABXRUJQ';
  const validGif = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

  assert.equal(sanitizeImageDataUrl(validPng), validPng);
  assert.equal(sanitizeImageDataUrl(validJpeg), validJpeg);
  assert.equal(sanitizeImageDataUrl(validWebp), validWebp);
  assert.equal(sanitizeImageDataUrl(validGif), validGif);

  // XSS vectors MUST return null
  assert.equal(sanitizeImageDataUrl('data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9ImFsZXJ0KDEpIj48L3N2Zz4='), null);
  assert.equal(sanitizeImageDataUrl('data:image/svg+xml,<svg onload=alert(1)>'), null);
  assert.equal(sanitizeImageDataUrl('data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg=='), null);
  assert.equal(sanitizeImageDataUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeImageDataUrl('https://evil.com/image.png'), null);
  assert.equal(sanitizeImageDataUrl('data:image/png;base64,AAAA" onload="alert(1)'), null);
  assert.equal(sanitizeImageDataUrl('data:image/png;base64,' + 'A'.repeat(15_000_000)), null);
  assert.equal(sanitizeImageDataUrl(null), null);
});

test('validateUploadedImageFile checks MIME allowlist, empty size, and 10MB max limit', () => {
  assert.deepEqual(validateUploadedImageFile({ type: 'image/png', size: 1024 }), { ok: true });
  assert.deepEqual(validateUploadedImageFile({ type: 'image/jpeg', size: 5_000_000 }), { ok: true });
  assert.deepEqual(validateUploadedImageFile({ type: 'image/webp', size: 2048 }), { ok: true });
  assert.deepEqual(validateUploadedImageFile({ type: 'image/gif', size: 512 }), { ok: true });

  assert.deepEqual(validateUploadedImageFile({ type: 'image/svg+xml', size: 256 }), {
    ok: false,
    reason: 'invalid_type',
  });
  assert.deepEqual(validateUploadedImageFile({ type: 'text/html', size: 128 }), {
    ok: false,
    reason: 'invalid_type',
  });
  assert.deepEqual(validateUploadedImageFile(null), {
    ok: false,
    reason: 'invalid_type',
  });

  const zeroRes = validateUploadedImageFile({ type: 'image/png', size: 0 });
  assert.equal(zeroRes.ok, false);

  assert.deepEqual(
    validateUploadedImageFile({ type: 'image/png', size: 10 * 1024 * 1024 + 1 }),
    { ok: false, reason: 'too_large' }
  );
});

test('sanitizeOrderRef and escapeHtml enforce strict formatting and escaping', () => {
  assert.equal(sanitizeOrderRef('  ba-m5k9x-7f3q  '), 'BA-M5K9X-7F3Q');
  assert.equal(sanitizeOrderRef('BA-1234'), 'BA-1234');
  assert.equal(sanitizeOrderRef('BA-12'), null);
  assert.equal(sanitizeOrderRef('ORDER-12345'), null);
  assert.equal(sanitizeOrderRef('BA-ABC<script>'), null);
  assert.equal(sanitizeOrderRef(`BA-${'A'.repeat(37)}`), null);
  assert.equal(sanitizeOrderRef(null), null);

  const escaped = escapeHtml(`<script>alert("xss")</script>'&`);
  assert.ok(!escaped.includes('<'));
  assert.ok(!escaped.includes('>'));
  assert.ok(!escaped.includes('"'));
  assert.ok(!escaped.includes("'"));
  assert.ok(escaped.includes('&lt;script&gt;'));
  assert.ok(escaped.includes('&quot;'));
  assert.ok(escaped.includes('&amp;'));
});

test('buildTopViewInnerSvg and buildSideViewInnerSvg neutralize XSS across colors, fonts, images, and text', () => {
  const malicious = createDefaultState();
  malicious.shape = 'round';
  malicious.size = '6"';
  malicious.pipingStyle = 'A';
  malicious.styleAColorOption = 'multi';
  malicious.zones = {
    base: '#FFF" onload="alert(1)',
    crown: 'red" onclick="evil()',
    middle: '#123" onmouseover="evil()',
    rim: 'javascript:alert(1)',
    bottom: '#AAA"><script>alert(1)</script>',
    swags: '#BBB" onfocus="evil()',
  };
  malicious.calendar = {
    year: 2026,
    month: 5,
    day: 14,
    heartEnabled: true,
    heartColor: '#E05" onload="alert(1)',
    font: "Great Vibes';background:url(https://evil.com)",
    color: '#5A4" onclick="alert(1)',
  };
  malicious.topMode = 'message';
  malicious.topMsg = {
    text: '<script>alert(1)</script>\n<img src=x onerror=alert(2)>',
    font: "Dancing Script';alert(1)",
    color: '#222" onmouseover="alert(3)',
    size: 18,
  };
  malicious.revealMode = 'message';
  malicious.revealMsg = {
    text: '"><svg onload=alert(4)>',
    font: 'EvilFont;url(https://evil.com)',
    color: 'blue" onload="alert(5)',
    size: 20,
  };
  malicious.addons = {
    ...malicious.addons,
    flower: true,
    flowerColorMode: 'double',
    flowerColor1: '#F00" onload="alert(6)',
    flowerColor2: 'javascript:alert(7)',
    bow: true,
    bowColor: '#1B3" onclick="alert(8)',
    alphabet: true,
    alphabetText: '<script>alert(9)</script><img onerror=alert(10)>',
    alphabetColor: '#C86" onfocus="alert(11)',
  };

  const topSvgMsg = buildTopViewInnerSvg(malicious, 'en');
  const sideSvg = buildSideViewInnerSvg(malicious);

  for (const svg of [topSvgMsg, sideSvg]) {
    assert.ok(!svg.includes('<script'));
    assert.ok(!svg.includes('<img'));
    assert.ok(!svg.includes('<svg'));
    assert.doesNotMatch(svg, /<[^>]*\bon[a-z]+\s*=/i);
    assert.ok(!svg.includes('" onload='));
    assert.ok(!svg.includes('" onclick='));
    assert.ok(!svg.includes('" onmouseover='));
    assert.ok(!svg.includes('" onfocus='));
    assert.ok(!svg.includes('javascript:'));
    assert.ok(!svg.includes('background:url'));
  }
  assert.ok(topSvgMsg.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(topSvgMsg.includes('&lt;img src=x onerror=alert(2)&gt;'));
  assert.ok(topSvgMsg.includes('&quot;&gt;&lt;svg onload=alert(4)&gt;'));
  assert.ok(sideSvg.includes('&lt;SCRIPT&gt;ALERT(9)&lt;/SCRIPT&gt;'));

  // Calendar mode XSS check
  const calState = { ...malicious, topMode: 'calendar' };
  const topSvgCal = buildTopViewInnerSvg(calState, 'en');
  assert.ok(!topSvgCal.includes('background:url'));
  assert.doesNotMatch(topSvgCal, /<[^>]*\bon[a-z]+\s*=/i);
  assert.ok(!topSvgCal.includes('" onload='));
  assert.ok(!topSvgCal.includes('" onclick='));

  // Photo mode blocks SVG/JS data URLs and permits valid raster data URLs
  const photoBlocked = {
    ...malicious,
    topMode: 'photo',
    topImage: 'data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9ImFsZXJ0KDEpIj48L3N2Zz4=',
    revealMode: 'photo',
    revealImage: 'javascript:alert(1)',
  };
  const topPhotoBlocked = buildTopViewInnerSvg(photoBlocked, 'en');
  assert.ok(!topPhotoBlocked.includes('<image '));
  assert.ok(!topPhotoBlocked.includes('data:image/svg+xml'));
  assert.ok(!topPhotoBlocked.includes('javascript:'));

  const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB';
  const photoAllowed = {
    ...malicious,
    topMode: 'photo',
    topImage: validPng,
    revealMode: 'photo',
    revealImage: validPng,
  };
  const topPhotoAllowed = buildTopViewInnerSvg(photoAllowed, 'en');
  assert.ok(topPhotoAllowed.includes(`<image href="${validPng}"`));
});
