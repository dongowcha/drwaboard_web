import { useMemo } from 'react';
import {
  FIXED_BOARD_COLOR,
  MONTH_NAMES,
  SIZES,
  WEEKDAY_LABELS,
  WHITE_HEX,
} from '../constants/cakeOptions.js';
import { getText } from '../i18n/translations.js';
import {
  escapeXml,
  getDaysInMonth,
  getFirstDayOfMonth,
  getPaleBaseColor,
  shadeHex,
  tintWithWhite,
} from './colorAndFormat.js';
import {
  sanitizeFontName,
  sanitizeHexColor,
  sanitizeImageDataUrl,
} from './security.js';

function heartPoint(t, cx, cy, scale) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = -(
    13 * Math.cos(t) -
    4.2 * Math.cos(2 * t) -
    1.6 * Math.cos(3 * t) -
    0.6 * Math.cos(4 * t)
  );
  return { x: cx + x * scale, y: cy + y * scale };
}

function buildHeartPath(cx, cy, scale, steps = 80) {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const p = heartPoint(t, cx, cy, scale);
    d += i === 0 ? `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}` : ` L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

function sampleCirclePath(cx, cy, radius, count) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    const deg = ((a + Math.PI / 2) * 180) / Math.PI;
    pts.push({ x, y, deg });
  }
  return pts;
}

function sampleHeartPath(cx, cy, scale, count) {
  const denseN = 360;
  const dense = [];
  const cumLen = [0];
  for (let i = 0; i <= denseN; i++) {
    const t = (i / denseN) * Math.PI * 2;
    const p = heartPoint(t, cx, cy, scale);
    dense.push(p);
    if (i > 0) {
      const prev = dense[i - 1];
      cumLen.push(cumLen[i - 1] + Math.hypot(p.x - prev.x, p.y - prev.y));
    }
  }
  const totalLen = cumLen[denseN];
  const pts = [];
  let cursor = 0;

  for (let i = 0; i < count; i++) {
    const target = (i / count) * totalLen;
    while (cursor < denseN - 1 && cumLen[cursor + 1] < target) cursor++;
    const segLen = Math.max(0.0001, cumLen[cursor + 1] - cumLen[cursor]);
    const f = (target - cumLen[cursor]) / segLen;
    const p0 = dense[cursor];
    const p1 = dense[cursor + 1];
    const x = p0.x + (p1.x - p0.x) * f;
    const y = p0.y + (p1.y - p0.y) * f;
    const deg = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;
    pts.push({ x, y, deg });
  }
  return pts;
}

function sampleSideArc(leftX, rightX, baseY, sag, count) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0.5 : i / (count - 1);
    const x = leftX + u * (rightX - leftX);
    const y = baseY + Math.sin(u * Math.PI) * sag;
    const dyDu = Math.cos(u * Math.PI) * Math.PI * sag;
    const dxDu = rightX - leftX;
    const deg = (Math.atan2(dyDu, dxDu) * 180) / Math.PI;
    pts.push({ x, y, deg });
  }
  return pts;
}

function buildBurnPath(cx, cy, radius, steps = 56) {
  if (radius <= 0.5) return '';
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const wobble =
      1 +
      0.065 * Math.sin(5 * t + 0.4) +
      0.045 * Math.cos(8 * t - 0.8) +
      0.025 * Math.sin(13 * t);
    const r = radius * wobble;
    const x = cx + Math.cos(t) * r;
    const y = cy + Math.sin(t) * r;
    d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} Z`;
}

function renderStarRosette(x, y, r, color, scaleX = 1, scaleY = 1) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -22);
  const light = shadeHex(safeColor, 18);
  let d = '';
  const spikes = 6;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.46;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    d += i === 0 ? `M ${px.toFixed(1)} ${py.toFixed(1)}` : ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  d += ' Z';
  return `
    <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${scaleX.toFixed(2)},${scaleY.toFixed(2)})">
      <path d="${d}" fill="${safeColor}" stroke="${dark}" stroke-width="0.72" stroke-linejoin="round"/>
      <circle cx="${(-r * 0.14).toFixed(1)}" cy="${(-r * 0.14).toFixed(1)}" r="${(r * 0.24).toFixed(1)}" fill="${light}"/>
    </g>`;
}

function renderVerticalE08Drop(x, y, scale, color) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -23);
  const light = shadeHex(safeColor, 18);
  const deep = shadeHex(safeColor, -32);
  const s = 12 * scale;
  return `
    <g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
      <circle cx="0" cy="${(s * 0.55).toFixed(1)}" r="${(s * 1.1).toFixed(1)}" fill="transparent"/>
      <path d="M 0 ${(-s * 0.42).toFixed(1)}
               C ${(s * 0.72).toFixed(1)} ${(-s * 0.32).toFixed(1)}, ${(s * 0.96).toFixed(1)} ${(s * 0.34).toFixed(1)}, ${(s * 0.42).toFixed(1)} ${(s * 0.88).toFixed(1)}
               L 0 ${(s * 1.48).toFixed(1)}
               L ${(-s * 0.42).toFixed(1)} ${(s * 0.88).toFixed(1)}
               C ${(-s * 0.96).toFixed(1)} ${(s * 0.34).toFixed(1)}, ${(-s * 0.72).toFixed(1)} ${(-s * 0.32).toFixed(1)}, 0 ${(-s * 0.42).toFixed(1)} Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.88" stroke-linejoin="round"/>
      <path d="M ${(-s * 0.46).toFixed(1)} ${(s * 0.04).toFixed(1)} Q ${(-s * 0.34).toFixed(1)} ${(s * 0.66).toFixed(1)} ${(-s * 0.08).toFixed(1)} ${(s * 1.24).toFixed(1)}"
        fill="none" stroke="${dark}" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M ${(s * 0.46).toFixed(1)} ${(s * 0.04).toFixed(1)} Q ${(s * 0.34).toFixed(1)} ${(s * 0.66).toFixed(1)} ${(s * 0.08).toFixed(1)} ${(s * 1.24).toFixed(1)}"
        fill="none" stroke="${dark}" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M 0 ${(-s * 0.24).toFixed(1)} L 0 ${(s * 1.32).toFixed(1)}"
        fill="none" stroke="${deep}" stroke-width="0.85" stroke-linecap="round" opacity="0.8"/>
      <path d="M ${(-s * 0.24).toFixed(1)} ${(-s * 0.14).toFixed(1)} Q ${(-s * 0.22).toFixed(1)} ${(s * 0.46).toFixed(1)} ${(-s * 0.04).toFixed(1)} ${(s * 1.05).toFixed(1)}"
        fill="none" stroke="${light}" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M ${(s * 0.24).toFixed(1)} ${(-s * 0.14).toFixed(1)} Q ${(s * 0.22).toFixed(1)} ${(s * 0.46).toFixed(1)} ${(s * 0.04).toFixed(1)} ${(s * 1.05).toFixed(1)}"
        fill="none" stroke="${light}" stroke-width="1.05" stroke-linecap="round"/>
    </g>`;
}

function renderShellUnits(pts, size, color) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -20);
  const deep = shadeHex(safeColor, -30);
  const light = shadeHex(safeColor, 16);
  const s = size;

  return pts
    .map(
      (p) => `
      <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
        <path d="M ${(-s * 0.92).toFixed(1)} ${(s * 0.22).toFixed(1)}
                 C ${(-s * 0.96).toFixed(1)} ${(-s * 0.72).toFixed(1)}, ${(-s * 0.12).toFixed(1)} ${(-s * 0.92).toFixed(1)}, ${(s * 0.42).toFixed(1)} ${(-s * 0.36).toFixed(1)}
                 C ${(s * 0.78).toFixed(1)} ${(s * 0.02).toFixed(1)}, ${(s * 1.02).toFixed(1)} ${(s * 0.22).toFixed(1)}, ${(s * 0.92).toFixed(1)} ${(s * 0.44).toFixed(1)}
                 C ${(s * 0.34).toFixed(1)} ${(s * 0.56).toFixed(1)}, ${(-s * 0.68).toFixed(1)} ${(s * 0.54).toFixed(1)}, ${(-s * 0.92).toFixed(1)} ${(s * 0.22).toFixed(1)} Z"
          fill="${safeColor}" stroke="${dark}" stroke-width="0.82" stroke-linejoin="round"/>
        <path d="M ${(-s * 0.68).toFixed(1)} ${(-s * 0.12).toFixed(1)} C ${(-s * 0.18).toFixed(1)} ${(-s * 0.62).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(-s * 0.28).toFixed(1)}, ${(s * 0.74).toFixed(1)} ${(s * 0.24).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M ${(-s * 0.66).toFixed(1)} ${(s * 0.08).toFixed(1)} C ${(-s * 0.14).toFixed(1)} ${(-s * 0.34).toFixed(1)}, ${(s * 0.34).toFixed(1)} ${(-s * 0.06).toFixed(1)}, ${(s * 0.76).toFixed(1)} ${(s * 0.32).toFixed(1)}"
          fill="none" stroke="${dark}" stroke-width="0.9" stroke-linecap="round"/>
        <path d="M ${(-s * 0.56).toFixed(1)} ${(s * 0.28).toFixed(1)} C ${(-s * 0.08).toFixed(1)} ${(-s * 0.04).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(s * 0.14).toFixed(1)}, ${(s * 0.68).toFixed(1)} ${(s * 0.38).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="0.85" stroke-linecap="round"/>
        <path d="M ${(-s * 0.36).toFixed(1)} ${(s * 0.38).toFixed(1)} Q ${(s * 0.12).toFixed(1)} ${(s * 0.24).toFixed(1)} ${(s * 0.56).toFixed(1)} ${(s * 0.42).toFixed(1)}"
          fill="none" stroke="${deep}" stroke-width="0.65" opacity="0.7" stroke-linecap="round"/>
      </g>`
    )
    .join('');
}

function renderRopeUnits(pts, size, color) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -22);
  const light = shadeHex(safeColor, 18);
  const s = size;

  return pts
    .map(
      (p) => `
      <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
        <path d="M ${(-s * 0.86).toFixed(1)} ${(s * 0.42).toFixed(1)}
                 C ${(-s * 0.56).toFixed(1)} ${(-s * 0.66).toFixed(1)}, ${(s * 0.18).toFixed(1)} ${(-s * 0.74).toFixed(1)}, ${(s * 0.88).toFixed(1)} ${(-s * 0.34).toFixed(1)}
                 C ${(s * 0.58).toFixed(1)} ${(s * 0.58).toFixed(1)}, ${(-s * 0.18).toFixed(1)} ${(s * 0.68).toFixed(1)}, ${(-s * 0.86).toFixed(1)} ${(s * 0.42).toFixed(1)} Z"
          fill="${safeColor}" stroke="${dark}" stroke-width="0.82" stroke-linejoin="round"/>
        <path d="M ${(-s * 0.64).toFixed(1)} ${(s * 0.22).toFixed(1)} C ${(-s * 0.28).toFixed(1)} ${(-s * 0.42).toFixed(1)}, ${(s * 0.22).toFixed(1)} ${(-s * 0.46).toFixed(1)}, ${(s * 0.64).toFixed(1)} ${(-s * 0.18).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M ${(-s * 0.56).toFixed(1)} ${(s * 0.36).toFixed(1)} C ${(-s * 0.18).toFixed(1)} ${(-s * 0.18).toFixed(1)}, ${(s * 0.26).toFixed(1)} ${(-s * 0.22).toFixed(1)}, ${(s * 0.62).toFixed(1)} ${(s * 0.02).toFixed(1)}"
          fill="none" stroke="${dark}" stroke-width="0.9" stroke-linecap="round"/>
        <path d="M ${(-s * 0.34).toFixed(1)} ${(s * 0.46).toFixed(1)} C 0 ${(s * 0.08).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(s * 0.04).toFixed(1)}, ${(s * 0.52).toFixed(1)} ${(s * 0.18).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="0.8" stroke-linecap="round"/>
      </g>`
    )
    .join('');
}

function renderDropUnits(pts, size, color) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -18);
  const softShadow = shadeHex(safeColor, -11);
  const light = shadeHex(safeColor, 20);
  const r = size * 0.72;
  const h = size * 1.15;

  return pts
    .map(
      (p) => `
      <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
        <path d="M 0 ${(-h).toFixed(1)}
                 C ${(r * 0.28).toFixed(1)} ${(-h * 0.44).toFixed(1)}, ${(r * 1.06).toFixed(1)} ${(-r * 0.12).toFixed(1)}, ${(r * 0.94).toFixed(1)} ${(r * 0.48).toFixed(1)}
                 C ${(r * 0.82).toFixed(1)} ${(r * 0.98).toFixed(1)}, ${(-r * 0.82).toFixed(1)} ${(r * 0.98).toFixed(1)}, ${(-r * 0.94).toFixed(1)} ${(r * 0.48).toFixed(1)}
                 C ${(-r * 1.06).toFixed(1)} ${(-r * 0.12).toFixed(1)}, ${(-r * 0.28).toFixed(1)} ${(-h * 0.44).toFixed(1)}, 0 ${(-h).toFixed(1)} Z"
          fill="${safeColor}" stroke="${dark}" stroke-width="0.82" stroke-linejoin="round"/>
        <path d="M ${(-r * 0.62).toFixed(1)} ${(r * 0.58).toFixed(1)} Q 0 ${(r * 0.96).toFixed(1)} ${(r * 0.72).toFixed(1)} ${(r * 0.44).toFixed(1)}"
          fill="none" stroke="${softShadow}" stroke-width="1.45" stroke-linecap="round" opacity="0.7"/>
        <path d="M ${(-r * 0.36).toFixed(1)} ${(r * 0.32).toFixed(1)} C ${(-r * 0.46).toFixed(1)} ${(-r * 0.08).toFixed(1)}, ${(-r * 0.18).toFixed(1)} ${(-h * 0.46).toFixed(1)}, ${(-r * 0.04).toFixed(1)} ${(-h * 0.68).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.3" stroke-linecap="round" opacity="0.9"/>
      </g>`
    )
    .join('');
}

function renderSwagBorder(
  anchors,
  depth,
  drapeSign,
  closed,
  color,
  scale = 1,
  { includeRosettes = true } = {}
) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -21);
  const light = shadeHex(safeColor, 17);
  const segCount = closed ? anchors.length : anchors.length - 1;
  const swDark = (9.0 * scale).toFixed(2);
  const swFill = (7.2 * scale).toFixed(2);
  const swLight = (1.3 * scale).toFixed(2);
  const swGroove = (1.0 * scale).toFixed(2);
  const offset = 2.3 * scale;
  let arches = '';
  let rosettes = '';

  for (let i = 0; i < segCount; i++) {
    const p0 = anchors[i];
    const p1 = anchors[(i + 1) % anchors.length];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = dy / len;
    const ny = -dx / len;
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;

    const cxMain = mx + nx * depth * drapeSign;
    const cyMain = my + ny * depth * drapeSign;
    const cxOut = mx + nx * (depth + offset) * drapeSign;
    const cyOut = my + ny * (depth + offset) * drapeSign;
    const cxIn = mx + nx * (depth - offset) * drapeSign;
    const cyIn = my + ny * (depth - offset) * drapeSign;

    const dMain = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${cxMain.toFixed(1)} ${cyMain.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    const dOut = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${cxOut.toFixed(1)} ${cyOut.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    const dIn = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${cxIn.toFixed(1)} ${cyIn.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;

    arches += `
      <path d="${dMain}" fill="none" stroke="transparent" stroke-width="${(16 * scale).toFixed(1)}" stroke-linecap="round"/>
      <path d="${dMain}" fill="none" stroke="${dark}" stroke-width="${swDark}" stroke-linecap="round"/>
      <path d="${dMain}" fill="none" stroke="${safeColor}" stroke-width="${swFill}" stroke-linecap="round"/>
      <path d="${dOut}" fill="none" stroke="${light}" stroke-width="${swLight}" stroke-linecap="round"/>
      <path d="${dMain}" fill="none" stroke="${dark}" stroke-width="${swGroove}" stroke-linecap="round" opacity="0.85"/>
      <path d="${dIn}" fill="none" stroke="${light}" stroke-width="${swLight}" stroke-linecap="round"/>`;
  }

  if (includeRosettes) {
    anchors.forEach((p) => {
      rosettes += renderStarRosette(p.x, p.y, 5.8 * scale, safeColor);
    });
  }

  return arches + rosettes;
}

function renderRuffleUnits(pts, size, color) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -24);
  const midShadow = shadeHex(safeColor, -12);
  const light = shadeHex(safeColor, 16);
  const rim = shadeHex(safeColor, 26);
  const s = size;

  return pts
    .map((p, idx) => {
      const wave = idx % 2 === 0 ? 1 : -1;
      return `
        <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
          <path d="M ${(-s * 0.72).toFixed(1)} ${(s * 0.56).toFixed(1)}
                   C ${(-s * 0.88).toFixed(1)} ${(-s * 0.18).toFixed(1)}, ${(-s * 0.28).toFixed(1)} ${(-s * 0.92).toFixed(1)}, ${(s * 0.14 * wave).toFixed(1)} ${(-s * 0.84).toFixed(1)}
                   C ${(s * 0.62).toFixed(1)} ${(-s * 0.72).toFixed(1)}, ${(s * 0.82).toFixed(1)} ${(s * 0.08).toFixed(1)}, ${(s * 0.62).toFixed(1)} ${(s * 0.56).toFixed(1)} Z"
            fill="${midShadow}" stroke="${dark}" stroke-width="0.72"/>
          <path d="M ${(-s * 0.52).toFixed(1)} ${(s * 0.52).toFixed(1)}
                   C ${(-s * 0.62).toFixed(1)} ${(-s * 0.22).toFixed(1)}, ${(-s * 0.14).toFixed(1)} ${(-s * 0.84).toFixed(1)}, ${(s * 0.24).toFixed(1)} ${(-s * 0.76).toFixed(1)}
                   C ${(s * 0.66).toFixed(1)} ${(-s * 0.66).toFixed(1)}, ${(s * 0.42).toFixed(1)} ${(s * 0.14).toFixed(1)}, ${(s * 0.34).toFixed(1)} ${(s * 0.54).toFixed(1)} Z"
            fill="${safeColor}" stroke="${dark}" stroke-width="0.72"/>
          <path d="M ${(-s * 0.46).toFixed(1)} ${(-s * 0.18).toFixed(1)}
                   C ${(-s * 0.22).toFixed(1)} ${(-s * 0.82).toFixed(1)}, ${(s * 0.22).toFixed(1)} ${(-s * 0.82).toFixed(1)}, ${(s * 0.48).toFixed(1)} ${(-s * 0.28).toFixed(1)}"
            fill="none" stroke="${rim}" stroke-width="1.35" stroke-linecap="round"/>
          <path d="M ${(s * 0.04).toFixed(1)} ${(-s * 0.48).toFixed(1)} Q ${(s * 0.22).toFixed(1)} 0 ${(s * 0.12).toFixed(1)} ${(s * 0.48).toFixed(1)}"
            fill="none" stroke="${light}" stroke-width="0.85" stroke-linecap="round" opacity="0.85"/>
        </g>`;
    })
    .join('');
}

function renderClosedStar28Units(pts, size, color) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -25);
  const deep = shadeHex(safeColor, -34);
  const light = shadeHex(safeColor, 19);
  const rOuter = size * 0.88;
  const rInner = size * 0.5;
  const teeth = 8;

  return pts
    .map((p) => {
      let starPath = '';
      let groovePaths = '';
      let ridgePaths = '';

      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? rOuter : rInner;
        const vx = Math.cos(a) * rad;
        const vy = Math.sin(a) * rad;
        starPath += i === 0 ? `M ${vx.toFixed(1)} ${vy.toFixed(1)}` : ` L ${vx.toFixed(1)} ${vy.toFixed(1)}`;
        if (i % 2 === 1) {
          groovePaths += `<path d="M ${(vx * 0.26).toFixed(1)} ${(vy * 0.26).toFixed(1)} Q ${(vx * 0.64).toFixed(1)} ${(vy * 0.48).toFixed(1)} ${(vx * 1.02).toFixed(1)} ${(vy * 1.02).toFixed(1)}" fill="none" stroke="${deep}" stroke-width="0.72" stroke-linecap="round" opacity="0.75"/>`;
        } else {
          ridgePaths += `<path d="M ${(vx * 0.2).toFixed(1)} ${(vy * 0.2).toFixed(1)} L ${(vx * 0.78).toFixed(1)} ${(vy * 0.78).toFixed(1)}" fill="none" stroke="${light}" stroke-width="0.95" stroke-linecap="round" opacity="0.88"/>`;
        }
      }
      starPath += ' Z';

      return `
        <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
          <path d="${starPath}" fill="${safeColor}" stroke="${dark}" stroke-width="0.82" stroke-linejoin="round"/>
          ${groovePaths}
          ${ridgePaths}
          <circle cx="0" cy="0" r="${(size * 0.2).toFixed(1)}" fill="${light}" stroke="${dark}" stroke-width="0.5"/>
        </g>`;
    })
    .join('');
}

function renderClosedStarE08Units(pts, size, color) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -24);
  const deep = shadeHex(safeColor, -34);
  const light = shadeHex(safeColor, 19);
  const s = size * 1.06;

  return pts
    .map(
      (p) => `
      <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
        <path d="M ${(-s * 0.94).toFixed(1)} ${(s * 0.28).toFixed(1)}
                 C ${(-s * 1.05).toFixed(1)} ${(-s * 0.62).toFixed(1)}, ${(-s * 0.34).toFixed(1)} ${(-s * 0.98).toFixed(1)}, ${(s * 0.24).toFixed(1)} ${(-s * 0.72).toFixed(1)}
                 C ${(s * 0.78).toFixed(1)} ${(-s * 0.46).toFixed(1)}, ${(s * 1.06).toFixed(1)} ${(s * 0.08).toFixed(1)}, ${(s * 0.94).toFixed(1)} ${(s * 0.48).toFixed(1)}
                 C ${(s * 0.42).toFixed(1)} ${(s * 0.64).toFixed(1)}, ${(-s * 0.62).toFixed(1)} ${(s * 0.62).toFixed(1)}, ${(-s * 0.94).toFixed(1)} ${(s * 0.28).toFixed(1)} Z"
          fill="${safeColor}" stroke="${dark}" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M ${(-s * 0.76).toFixed(1)} ${(-s * 0.08).toFixed(1)} C ${(-s * 0.32).toFixed(1)} ${(-s * 0.76).toFixed(1)}, ${(s * 0.28).toFixed(1)} ${(-s * 0.56).toFixed(1)}, ${(s * 0.76).toFixed(1)} ${(s * 0.14).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M ${(-s * 0.72).toFixed(1)} ${(s * 0.12).toFixed(1)} C ${(-s * 0.24).toFixed(1)} ${(-s * 0.52).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(-s * 0.32).toFixed(1)}, ${(s * 0.8).toFixed(1)} ${(s * 0.26).toFixed(1)}"
          fill="none" stroke="${deep}" stroke-width="1.05" stroke-linecap="round"/>
        <path d="M ${(-s * 0.62).toFixed(1)} ${(s * 0.26).toFixed(1)} C ${(-s * 0.16).toFixed(1)} ${(-s * 0.26).toFixed(1)}, ${(s * 0.34).toFixed(1)} ${(-s * 0.08).toFixed(1)}, ${(s * 0.76).toFixed(1)} ${(s * 0.36).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M ${(-s * 0.48).toFixed(1)} ${(s * 0.4).toFixed(1)} C ${(-s * 0.08).toFixed(1)} ${(-s * 0.04).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(s * 0.12).toFixed(1)}, ${(s * 0.68).toFixed(1)} ${(s * 0.44).toFixed(1)}"
          fill="none" stroke="${dark}" stroke-width="0.95" stroke-linecap="round"/>
        <path d="M ${(-s * 0.24).toFixed(1)} ${(s * 0.48).toFixed(1)} Q ${(s * 0.16).toFixed(1)} ${(s * 0.28).toFixed(1)} ${(s * 0.56).toFixed(1)} ${(s * 0.48).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="0.9" stroke-linecap="round"/>
      </g>`
    )
    .join('');
}

function renderWhitePearlDot(x, y, radius) {
  const r = Number(radius);
  return `
    <g pointer-events="none">
      <circle cx="${(x + 0.35).toFixed(1)}" cy="${(y + 0.65).toFixed(1)}" r="${(r * 1.04).toFixed(2)}" fill="rgba(43, 38, 35, 0.16)"/>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#F6F3EC" stroke="#C8C0B4" stroke-width="0.72"/>
      <circle cx="${(x - r * 0.16).toFixed(1)}" cy="${(y - r * 0.16).toFixed(1)}" r="${(r * 0.68).toFixed(2)}" fill="#FFFFFF"/>
      <circle cx="${(x - r * 0.34).toFixed(1)}" cy="${(y - r * 0.34).toFixed(1)}" r="${(r * 0.28).toFixed(2)}" fill="#FFFFFF" opacity="0.95"/>
    </g>`;
}

function renderTinyNozzle3Border(
  anchors,
  depth,
  drapeSign,
  closed,
  color,
  scale = 1,
  { includeStrands = true, includeDots = true, pearlMode = false } = {}
) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  const dark = shadeHex(safeColor, -20);
  const light = shadeHex(safeColor, 18);
  const segCount = closed ? anchors.length : anchors.length - 1;
  const thinOuter = (2.6 * scale).toFixed(2);
  const thinFill = (1.85 * scale).toFixed(2);
  const thinLight = (0.7 * scale).toFixed(2);
  const dotR = (pearlMode ? 2.95 : 2.5) * scale;
  const midDotR = (pearlMode ? 2.3 : 2.0) * scale;
  let strands = '';
  let dots = '';

  for (let i = 0; i < segCount; i++) {
    const p0 = anchors[i];
    const p1 = anchors[(i + 1) % anchors.length];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = dy / len;
    const ny = -dx / len;
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;

    const d1 = depth * 0.68;
    const d2 = depth * 1.24;

    const c1x = mx + nx * d1 * drapeSign;
    const c1y = my + ny * d1 * drapeSign;
    const c2x = mx + nx * d2 * drapeSign;
    const c2y = my + ny * d2 * drapeSign;

    if (includeStrands) {
      const path1 = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      const path2 = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;

      strands += `
        <path d="${path1}" fill="none" stroke="transparent" stroke-width="14" stroke-linecap="round"/>
        <path d="${path2}" fill="none" stroke="transparent" stroke-width="14" stroke-linecap="round"/>
        <path d="${path1}" fill="none" stroke="${dark}" stroke-width="${thinOuter}" stroke-linecap="round"/>
        <path d="${path1}" fill="none" stroke="${safeColor}" stroke-width="${thinFill}" stroke-linecap="round"/>
        <path d="${path2}" fill="none" stroke="${dark}" stroke-width="${thinOuter}" stroke-linecap="round"/>
        <path d="${path2}" fill="none" stroke="${safeColor}" stroke-width="${thinFill}" stroke-linecap="round"/>
        <path d="${path2}" fill="none" stroke="${light}" stroke-width="${thinLight}" stroke-linecap="round" opacity="0.85"/>`;
    }

    if (includeDots) {
      const bx = 0.25 * p0.x + 0.5 * c2x + 0.25 * p1.x;
      const by = 0.25 * p0.y + 0.5 * c2y + 0.25 * p1.y;
      if (pearlMode) {
        dots += renderWhitePearlDot(bx, by, midDotR);
      } else {
        dots += `
          <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="10" fill="transparent"/>
          <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${midDotR.toFixed(2)}" fill="${safeColor}" stroke="${dark}" stroke-width="0.65"/>
          <circle cx="${(bx - 0.5 * scale).toFixed(1)}" cy="${(by - 0.5 * scale).toFixed(1)}" r="${(0.65 * scale).toFixed(2)}" fill="${light}" opacity="0.85"/>`;
      }
    }
  }

  if (includeDots) {
    anchors.forEach((p) => {
      if (pearlMode) {
        dots += renderWhitePearlDot(p.x, p.y, dotR);
      } else {
        dots += `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="10" fill="transparent"/>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${dotR.toFixed(2)}" fill="${safeColor}" stroke="${dark}" stroke-width="0.72"/>
          <circle cx="${(p.x - 0.6 * scale).toFixed(1)}" cy="${(p.y - 0.6 * scale).toFixed(1)}" r="${(0.8 * scale).toFixed(2)}" fill="${light}" opacity="0.85"/>`;
      }
    });
  }

  return `${includeStrands ? strands : ''}${includeDots ? dots : ''}`;
}

function renderStyledBorder({
  style,
  placement,
  color,
  zoneId,
  interactive = true,
  cx = 180,
  cy = 176,
  leftX = 78,
  rightX = 282,
  y = 136,
  sag = 0,
  unitScale = 1,
}) {
  const safeColor = sanitizeHexColor(color, WHITE_HEX);
  let inner = '';

  if (placement === 'round-top') {
    if (style === 'shell') inner = renderShellUnits(sampleCirclePath(cx, cy, 108, 22), 14.5 * unitScale, safeColor);
    else if (style === 'rope') inner = renderRopeUnits(sampleCirclePath(cx, cy, 108, 28), 13.5 * unitScale, safeColor);
    else if (style === 'drop') inner = renderDropUnits(sampleCirclePath(cx, cy, 104, 24), 13.5 * unitScale, safeColor);
    else if (style === 'swag') inner = renderSwagBorder(sampleCirclePath(cx, cy, 100, 12), 20 * unitScale, 1, true, safeColor, unitScale);
    else if (style === 'closed28') inner = renderClosedStar28Units(sampleCirclePath(cx, cy, 107, 22), 14.5 * unitScale, safeColor);
    else if (style === 'closedE08') inner = renderClosedStarE08Units(sampleCirclePath(cx, cy, 108, 19), 15.2 * unitScale, safeColor);
    else if (style === 'tiny3') inner = renderTinyNozzle3Border(sampleCirclePath(cx, cy, 100, 14), 15 * unitScale, 1, true, safeColor, unitScale);
    else inner = renderRuffleUnits(sampleCirclePath(cx, cy, 107, 32), 13.5 * unitScale, safeColor);
  } else if (placement === 'heart-top') {
    if (style === 'shell') inner = renderShellUnits(sampleHeartPath(cx, cy + 4, 6.72, 26), 13.2 * unitScale, safeColor);
    else if (style === 'rope') inner = renderRopeUnits(sampleHeartPath(cx, cy + 4, 6.72, 32), 12.2 * unitScale, safeColor);
    else if (style === 'drop') inner = renderDropUnits(sampleHeartPath(cx, cy + 4, 6.45, 28), 12.2 * unitScale, safeColor);
    else if (style === 'swag') inner = renderSwagBorder(sampleHeartPath(cx, cy + 4, 6.25, 14), 18 * unitScale, 1, true, safeColor, unitScale);
    else if (style === 'closed28') inner = renderClosedStar28Units(sampleHeartPath(cx, cy + 4, 6.66, 26), 13.0 * unitScale, safeColor);
    else if (style === 'closedE08') inner = renderClosedStarE08Units(sampleHeartPath(cx, cy + 4, 6.7, 22), 13.8 * unitScale, safeColor);
    else if (style === 'tiny3') inner = renderTinyNozzle3Border(sampleHeartPath(cx, cy + 4, 6.25, 16), 13 * unitScale, 1, true, safeColor, unitScale);
    else inner = renderRuffleUnits(sampleHeartPath(cx, cy + 4, 6.68, 36), 12.4 * unitScale, safeColor);
  } else if (placement === 'side-top' || placement === 'side-bottom') {
    const isBottom = placement === 'side-bottom';
    const xStart = leftX + 4;
    const xEnd = rightX - 4;
    const spanRatio = Math.max(0.8, (xEnd - xStart) / 196);
    if (style === 'shell') {
      inner = renderShellUnits(sampleSideArc(xStart, xEnd, y, sag, Math.round(12 * spanRatio)), 12.6 * unitScale, safeColor);
    } else if (style === 'rope') {
      inner = renderRopeUnits(sampleSideArc(xStart, xEnd, y, sag, Math.round(15 * spanRatio)), 11.8 * unitScale, safeColor);
    } else if (style === 'drop') {
      inner = renderDropUnits(sampleSideArc(xStart, xEnd, y + (isBottom ? 0 : 1.5), sag, Math.round(13 * spanRatio)), 11.4 * unitScale, safeColor);
    } else if (style === 'swag') {
      inner = renderSwagBorder(sampleSideArc(leftX + 2, rightX - 2, y - (isBottom ? 6 : 3), sag, 6), 14 * unitScale, -1, false, safeColor, unitScale * 0.9);
    } else if (style === 'closed28') {
      inner = renderClosedStar28Units(sampleSideArc(xStart, xEnd, y, sag, Math.round(12 * spanRatio)), 12.4 * unitScale, safeColor);
    } else if (style === 'closedE08') {
      inner = renderClosedStarE08Units(sampleSideArc(xStart, xEnd, y, sag, Math.round(10 * spanRatio)), 13.2 * unitScale, safeColor);
    } else if (style === 'tiny3') {
      inner = renderTinyNozzle3Border(sampleSideArc(leftX + 3, rightX - 3, y - (isBottom ? 5 : 2), sag, 7), 12 * unitScale, -1, false, safeColor, unitScale * 0.95);
    } else {
      inner = renderRuffleUnits(sampleSideArc(xStart, xEnd, y, sag, Math.round(17 * spanRatio)), 11.8 * unitScale, safeColor);
    }
  }

  return interactive ? `<g class="paint-zone" data-zone="${escapeXml(zoneId)}">${inner}</g>` : `<g>${inner}</g>`;
}

function renderFrontSatinBow(x, y, scale, color, tailDrop = 112) {
  const safeColor = sanitizeHexColor(color, '#1B3A63');
  const safeScale = Number.isFinite(Number(scale)) ? Number(scale) : 1;
  const dark = shadeHex(safeColor, -24);
  const deep = shadeHex(safeColor, -34);
  const sheen = tintWithWhite(safeColor, 0.36);
  const t = Number.isFinite(Number(tailDrop)) ? Number(tailDrop) : 112;

  return `
    <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${safeScale})" pointer-events="none">
      <g opacity="0.16" transform="translate(0, 2.6)">
        <path d="M -5 0 C -22 -14, -44 -14, -46 -2 C -47 8, -28 11, -5 4 Z" fill="#2B2623"/>
        <path d="M 5 0 C 22 -14, 44 -14, 46 -2 C 47 8, 28 11, 5 4 Z" fill="#2B2623"/>
        <path d="M -4 4 C -28 18, -50 56, -68 ${t} L -61 ${(t + 4).toFixed(1)} C -44 58, -22 22, 0 7 Z" fill="#2B2623"/>
        <path d="M 4 4 C 28 18, 50 56, 68 ${t} L 61 ${(t + 4).toFixed(1)} C 44 58, 22 22, 0 7 Z" fill="#2B2623"/>
      </g>

      <path d="M -4 3 C -28 16, -50 54, -67 ${t} L -60 ${(t + 3.5).toFixed(1)} C -44 56, -22 21, -1 6 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="M -4 4 C -26 17, -47 54, -63 ${(t + 1.5).toFixed(1)}"
        fill="none" stroke="${sheen}" stroke-width="1.35" stroke-linecap="round" opacity="0.65"/>

      <path d="M 4 3 C 28 16, 50 54, 67 ${t} L 60 ${(t + 3.5).toFixed(1)} C 44 56, 22 21, 1 6 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="M 4 4 C 26 17, 47 54, 63 ${(t + 1.5).toFixed(1)}"
        fill="none" stroke="${sheen}" stroke-width="1.35" stroke-linecap="round" opacity="0.65"/>

      <path d="M -3 -1 C -19 -14, -44 -15, -46 -2 C -47 8, -26 11, -3 4 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M -8 -2 C -21 -9, -37 -9, -41 -2 C -41 2, -26 4, -8 2 Z"
        fill="${deep}" opacity="0.32"/>
      <path d="M -7 -4 C -20 -11, -37 -11, -42 -4"
        fill="none" stroke="${sheen}" stroke-width="1.45" stroke-linecap="round" opacity="0.72"/>

      <path d="M 3 -1 C 19 -14, 44 -15, 46 -2 C 47 8, 26 11, 3 4 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M 8 -2 C 21 -9, 37 -9, 41 -2 C 41 2, 26 4, 8 2 Z"
        fill="${deep}" opacity="0.32"/>
      <path d="M 7 -4 C 20 -11, 37 -11, 42 -4"
        fill="none" stroke="${sheen}" stroke-width="1.45" stroke-linecap="round" opacity="0.72"/>

      <rect x="-5.8" y="-4.2" width="11.6" height="9.4" rx="2.6" fill="${safeColor}" stroke="${dark}" stroke-width="1"/>
      <path d="M -3.5 -2.2 L 3.5 -2.2" stroke="${sheen}" stroke-width="1.35" stroke-linecap="round" opacity="0.78"/>
      <path d="M -3.5 2.4 L 3.5 2.4" stroke="${deep}" stroke-width="0.9" stroke-linecap="round" opacity="0.5"/>
    </g>`;
}

function renderShoulderSatinBow(x, y, side, color, tailDrop = 114) {
  const safeColor = sanitizeHexColor(color, '#1B3A63');
  const safeSide = Number(side) < 0 ? -1 : 1;
  const dark = shadeHex(safeColor, -24);
  const sheen = tintWithWhite(safeColor, 0.36);
  const t = Number.isFinite(Number(tailDrop)) ? Number(tailDrop) : 114;

  return `
    <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${safeSide}, 1)" pointer-events="none">
      <path d="M 1 2 C 13 22, 16 68, 12 ${t} L 5 ${(t + 3).toFixed(1)} C 9 66, 7 24, -2 5 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M 1 4 C 10 24, 13 68, 9 ${(t + 1).toFixed(1)}"
        fill="none" stroke="${sheen}" stroke-width="1.2" stroke-linecap="round" opacity="0.62"/>
      <path d="M 2 3 C 16 14, 24 38, 28 ${(t * 0.48).toFixed(1)} L 23 ${(t * 0.51).toFixed(1)} C 18 38, 11 18, 0 6 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.85" stroke-linejoin="round"/>
      <path d="M 0 -2 C 11 -13, 18 -6, 15 3 C 12 9, 4 8, -1 3 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="M 2 -4 C 9 -9, 13 -5, 12 0"
        fill="none" stroke="${sheen}" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
      <rect x="-3.5" y="-3.5" width="7.2" height="8" rx="2" fill="${safeColor}" stroke="${dark}" stroke-width="0.9"/>
    </g>`;
}

function renderTopPerimeterBow(x, y, deg, scale, color) {
  const safeColor = sanitizeHexColor(color, '#1B3A63');
  const safeScale = Number.isFinite(Number(scale)) ? Number(scale) : 1;
  const dark = shadeHex(safeColor, -24);
  const deep = shadeHex(safeColor, -34);
  const sheen = tintWithWhite(safeColor, 0.36);

  return `
    <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${safeScale})" pointer-events="none">
      <path d="M -3 2 C -15 11, -24 22, -32 34 L -26 37 C -18 25, -10 15, 0 5 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M 3 2 C 15 11, 24 22, 32 34 L 26 37 C 18 25, 10 15, 0 5 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M -3 3 C -13 12, -21 22, -29 35"
        fill="none" stroke="${sheen}" stroke-width="1.2" stroke-linecap="round" opacity="0.65"/>
      <path d="M 3 3 C 13 12, 21 22, 29 35"
        fill="none" stroke="${sheen}" stroke-width="1.2" stroke-linecap="round" opacity="0.65"/>

      <path d="M -3 -1 C -16 -12, -37 -12, -39 -1 C -40 7, -22 10, -3 4 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="M 3 -1 C 16 -12, 37 -12, 39 -1 C 40 7, 22 10, 3 4 Z"
        fill="${safeColor}" stroke="${dark}" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="M -7 -3 C -18 -9, -31 -9, -35 -3"
        fill="none" stroke="${sheen}" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
      <path d="M 7 -3 C 18 -9, 31 -9, 35 -3"
        fill="none" stroke="${sheen}" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
      <path d="M -7 -1 C -18 -6, -30 -6, -33 -1"
        fill="none" stroke="${deep}" stroke-width="0.8" opacity="0.35"/>
      <path d="M 7 -1 C 18 -6, 30 -6, 33 -1"
        fill="none" stroke="${deep}" stroke-width="0.8" opacity="0.35"/>

      <rect x="-5" y="-3.8" width="10" height="8.2" rx="2.3" fill="${safeColor}" stroke="${dark}" stroke-width="0.95"/>
      <path d="M -3 -1.8 L 3 -1.8" stroke="${sheen}" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>
    </g>`;
}

function renderTopViewBows(cx, cy, isHeart, color) {
  const safeColor = sanitizeHexColor(color, '#1B3A63');
  if (isHeart) {
    return `
      <g class="addon-bows-top" pointer-events="none">
        ${renderTopPerimeterBow(cx, cy + 100, 0, 0.92, safeColor)}
        ${renderTopPerimeterBow(cx - 94, cy - 36, 122, 0.85, safeColor)}
        ${renderTopPerimeterBow(cx + 94, cy - 36, -122, 0.85, safeColor)}
      </g>`;
  }
  const r = 114;
  return `
    <g class="addon-bows-top" pointer-events="none">
      ${renderTopPerimeterBow(cx, cy + r, 0, 0.96, safeColor)}
      ${renderTopPerimeterBow(cx + r, cy, -90, 0.92, safeColor)}
      ${renderTopPerimeterBow(cx, cy - r, 180, 0.92, safeColor)}
      ${renderTopPerimeterBow(cx - r, cy, 90, 0.92, safeColor)}
    </g>`;
}

const FLOWER_SLOT_PATTERN = [0, 1, 0, 0, 1];

function isLightWhiteFlower(hex) {
  const lower = sanitizeHexColor(hex, '#F7C8D6').toLowerCase();
  return (
    lower === '#ffffff' ||
    lower === '#fff' ||
    lower === '#fffdf7' ||
    lower === WHITE_HEX.toLowerCase()
  );
}

function renderMiniBloom(x, y, hex = '#F7C8D6', scale = 1, rotDeg = 0) {
  const safeHex = sanitizeHexColor(hex, '#F7C8D6');
  const tx = Number(x).toFixed(1);
  const ty = Number(y).toFixed(1);
  const sc = Number(scale).toFixed(2);
  const rot = Number(rotDeg).toFixed(1);

  if (isLightWhiteFlower(safeHex)) {
    return `
      <g transform="translate(${tx},${ty}) rotate(${rot}) scale(${sc})" pointer-events="none">
        <ellipse cx="0.8" cy="1.6" rx="7.2" ry="6.2" fill="rgba(74, 48, 42, 0.16)"/>
        <circle cx="-3.3" cy="-2.0" r="3.0" fill="#DCE6C6"/>
        <circle cx="3.2" cy="-1.8" r="2.9" fill="#E6EED4"/>
        <circle cx="0.2" cy="-3.7" r="2.8" fill="#F4F5E6"/>
        <circle cx="-3.5" cy="1.9" r="2.9" fill="#EEF2DF"/>
        <circle cx="3.3" cy="2.0" r="3.0" fill="#DCE6C6"/>
        <circle cx="0.0" cy="3.4" r="2.8" fill="#F3F4E4"/>
        <circle cx="-1.3" cy="-0.5" r="2.7" fill="#FAFBF2"/>
        <circle cx="1.7" cy="0.4" r="2.5" fill="#FFFFFF"/>
        <circle cx="0.1" cy="-0.1" r="1.3" fill="#C9D8AD" opacity="0.88"/>
      </g>`;
  }

  const outerFill = shadeHex(safeHex, -8);
  const outerStroke = shadeHex(safeHex, -24);
  const midFill = tintWithWhite(safeHex, 0.24);
  const innerFill = tintWithWhite(safeHex, 0.56);
  const centerDot = shadeHex(safeHex, -26);

  return `
    <g transform="translate(${tx},${ty}) rotate(${rot}) scale(${sc})" pointer-events="none">
      <ellipse cx="0.9" cy="1.8" rx="8.4" ry="7.1" fill="rgba(74, 48, 42, 0.18)"/>
      <g fill="${outerFill}" stroke="${outerStroke}" stroke-width="0.48">
        <circle cx="0" cy="-4.8" r="3.2"/>
        <circle cx="4.2" cy="-2.5" r="3.2"/>
        <circle cx="4.4" cy="2.2" r="3.2"/>
        <circle cx="0.2" cy="4.8" r="3.2"/>
        <circle cx="-4.3" cy="2.4" r="3.2"/>
        <circle cx="-4.3" cy="-2.4" r="3.2"/>
      </g>
      <g fill="${midFill}">
        <circle cx="0" cy="-3.0" r="2.4"/>
        <circle cx="2.7" cy="-1.3" r="2.3"/>
        <circle cx="2.5" cy="1.9" r="2.3"/>
        <circle cx="-0.2" cy="2.9" r="2.3"/>
        <circle cx="-2.7" cy="1.6" r="2.3"/>
        <circle cx="-2.6" cy="-1.5" r="2.3"/>
      </g>
      <circle cx="0" cy="0" r="2.2" fill="${innerFill}"/>
      <circle cx="0.3" cy="0.3" r="1.1" fill="${centerDot}" opacity="0.72"/>
    </g>`;
}

function getFlowerColorsFromAddons(addons) {
  const c1 = sanitizeHexColor(addons?.flowerColor1, '#F7C8D6');
  const c2 =
    addons?.flowerColorMode === 'double'
      ? sanitizeHexColor(addons?.flowerColor2, WHITE_HEX)
      : c1;
  return [c1, c2];
}

function renderTopViewFlowers(cx, cy, isHeart, addons) {
  const [color1, color2] = getFlowerColorsFromAddons(addons);
  const pts = isHeart
    ? sampleHeartPath(cx, cy + 4, 6.72, 24)
    : sampleCirclePath(cx, cy, 108, 26);

  const items = pts.map((p, i) => {
    const slot = FLOWER_SLOT_PATTERN[i % FLOWER_SLOT_PATTERN.length];
    const bloomHex = slot === 0 ? color1 : color2;
    const radialNudge = i % 3 === 0 ? 2.6 : i % 3 === 1 ? -2.2 : 0.4;
    const dx = p.x - cx;
    const dy = p.y - cy;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const fx = p.x + (dx / dist) * radialNudge;
    const fy = p.y + (dy / dist) * radialNudge;
    const baseScale = isHeart ? 0.88 : 0.96;
    const scale =
      slot === 0
        ? baseScale + (i % 3) * 0.08
        : baseScale - 0.08 + (i % 2) * 0.08;
    const rot = (i * 53) % 360;
    return renderMiniBloom(fx, fy, bloomHex, scale, rot);
  });

  return `<g class="addon-flowers-top" pointer-events="none">${items.join('')}</g>`;
}

function renderSideViewFlowers({ leftX, rightX, topY, botY, stackStep, addons }) {
  const [color1, color2] = getFlowerColorsFromAddons(addons);
  const topCrownY = topY - stackStep * 2 + 1;
  const topPts = sampleSideArc(leftX + 5, rightX - 5, topCrownY, 2.5, 12);
  const bottomPts = sampleSideArc(leftX + 4, rightX - 4, botY + 1, 6, 12);

  const topBlooms = topPts.map((p, i) => {
    const u = i / (topPts.length - 1);
    const depth = Math.sin(u * Math.PI);
    const slot = FLOWER_SLOT_PATTERN[i % FLOWER_SLOT_PATTERN.length];
    const bloomHex = slot === 0 ? color1 : color2;
    const staggerY = i % 2 === 0 ? -2.0 : 1.4;
    const scale = (slot === 0 ? 0.94 : 0.84) * (0.78 + depth * 0.24);
    const rot = (i * 39) % 360;
    return renderMiniBloom(p.x, p.y + staggerY, bloomHex, scale, rot);
  });

  const bottomBlooms = bottomPts.map((p, i) => {
    const u = i / (bottomPts.length - 1);
    const depth = Math.sin(u * Math.PI);
    const slot = FLOWER_SLOT_PATTERN[(i + 2) % FLOWER_SLOT_PATTERN.length];
    const bloomHex = slot === 0 ? color1 : color2;
    const staggerY = i % 2 === 0 ? 1.4 : -1.6;
    const scale = (slot === 0 ? 0.94 : 0.84) * (0.8 + depth * 0.22);
    const rot = (i * 61) % 360;
    return renderMiniBloom(p.x, p.y + staggerY, bloomHex, scale, rot);
  });

  return `<g class="addon-flowers-side" pointer-events="none">${topBlooms.join('')}${bottomBlooms.join('')}</g>`;
}

function renderCalendarSvg(calendar, cx, cy, isHeart) {
  const parsedYear = Number.parseInt(calendar?.year, 10);
  const year = Number.isFinite(parsedYear) ? parsedYear : 2026;
  const parsedMonth = Number.parseInt(calendar?.month, 10);
  const month = Number.isFinite(parsedMonth) && parsedMonth >= 0 && parsedMonth <= 11 ? parsedMonth : 0;
  const parsedDay = Number.parseInt(calendar?.day, 10);
  const day = Number.isFinite(parsedDay) ? parsedDay : 1;
  const heartEnabled = Boolean(calendar?.heartEnabled);
  const heartColor = sanitizeHexColor(calendar?.heartColor, '#E05A73');
  const font = sanitizeFontName(calendar?.font, 'Great Vibes');
  const color = sanitizeHexColor(calendar?.color, '#5A463F');

  const daysInMonth = getDaysInMonth(year, month);
  const startDay = getFirstDayOfMonth(year, month);
  const totalCells = startDay + daysInMonth;
  const numRows = Math.ceil(totalCells / 7);
  const monthTitle = `${MONTH_NAMES[month]} ${year}`;

  const colStep = isHeart ? 12.6 : 15.2;
  const startX = cx - colStep * 3;
  const titleY = isHeart ? cy - 22 : cy - 35;
  const titleSize = isHeart ? 14 : 16.5;
  const ruleY = titleY + 5.5;
  const weekY = titleY + 14.5;
  const firstRowY = weekY + (numRows >= 6 ? 10.2 : 11.5);
  const rowStep = isHeart ? (numRows >= 6 ? 9.6 : 11) : numRows >= 6 ? 11.4 : 12.8;
  const dayFontSize = isHeart ? 6.8 : 8;
  const weekFontSize = isHeart ? 5.2 : 6;

  let out = '<g data-wafer-calendar="true">';
  out += `
    <text x="${cx}" y="${titleY.toFixed(1)}" text-anchor="middle"
      font-family="'${escapeXml(font)}', cursive, serif" font-size="${titleSize}" font-weight="600"
      fill="${color}">${escapeXml(monthTitle)}</text>
    <line x1="${(cx - colStep * 2.8).toFixed(1)}" y1="${ruleY.toFixed(1)}" x2="${(cx + colStep * 2.8).toFixed(1)}" y2="${ruleY.toFixed(1)}"
      stroke="${color}" stroke-width="0.6" opacity="0.32"/>`;

  WEEKDAY_LABELS.forEach((wd, i) => {
    const x = startX + i * colStep;
    out += `
      <text x="${x.toFixed(1)}" y="${weekY.toFixed(1)}" text-anchor="middle"
        font-family="'Quicksand', 'DM Sans', sans-serif" font-size="${weekFontSize}" font-weight="700"
        fill="${color}" opacity="0.72">${escapeXml(wd)}</text>`;
  });

  for (let d = 1; d <= daysInMonth; d++) {
    const cellIdx = startDay + (d - 1);
    const col = cellIdx % 7;
    const row = Math.floor(cellIdx / 7);
    const x = startX + col * colStep;
    const y = firstRowY + row * rowStep;
    const isSpecial = d === day;

    if (isSpecial && heartEnabled) {
      const hs = isHeart ? 0.56 : 0.66;
      out += `
        <g transform="translate(${x.toFixed(1)},${(y - 2.1).toFixed(1)}) rotate(-5) scale(${hs})">
          <path d="M 0 -5 C -3 -11, -12 -9, -11 -1 C -10 5, -3 8.5, 0 11.5 C 3 8.5, 10 5, 11 -1 C 12 -9, 3 -11, 0 -5 Z"
            fill="${heartColor}" fill-opacity="0.14" stroke="${heartColor}" stroke-width="1.9"
            stroke-linecap="round" stroke-linejoin="round"/>
        </g>`;
    }

    out += `
      <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle"
        font-family="'Quicksand', 'DM Sans', sans-serif" font-size="${dayFontSize}"
        font-weight="${isSpecial && heartEnabled ? '700' : '600'}"
        fill="${isSpecial && heartEnabled ? heartColor : color}">${d}</text>`;
  }

  out += '</g>';
  return out;
}

function renderMultilineSvgText(cx, cy, text, font, color, size, isHeart) {
  const safeFont = sanitizeFontName(font, 'Great Vibes');
  const safeColor = sanitizeHexColor(color, '#5A463F');
  const parsedSize = Number(size);
  const safeSize = Number.isFinite(parsedSize) && parsedSize > 0 ? Math.min(72, Math.max(6, parsedSize)) : 18;
  const lines = String(text || '').split(/\r?\n/).slice(0, 4);
  const effectiveSize = isHeart ? Math.max(10, safeSize * 0.86) : safeSize;
  const lineHeight = effectiveSize * 1.28;
  const startY = cy - ((lines.length - 1) * lineHeight) / 2 + effectiveSize * 0.34 + (isHeart ? 6 : 0);

  return lines
    .map(
      (line, i) => `
      <text x="${cx}" y="${(startY + i * lineHeight).toFixed(1)}" text-anchor="middle"
        font-family="'${escapeXml(safeFont)}', cursive, serif" font-size="${effectiveSize.toFixed(1)}" font-weight="600"
        fill="${safeColor}">${escapeXml(line)}</text>`
    )
    .join('');
}

export function buildTopViewInnerSvg(state, lang = 'en') {
  const shapeKey = state?.shape === 'heart' ? 'heart' : 'round';
  const sizeObj = SIZES[shapeKey].find((s) => s.id === state?.size) || SIZES[shapeKey][0];
  const sc = Number(sizeObj.scale) || 1;
  const z = state?.zones || {};
  const cx = 180;
  const cy = 176;
  const isHeart = shapeKey === 'heart';
  const isRoundA = !isHeart && state?.pipingStyle === 'A';
  const isRoundB = !isHeart && state?.pipingStyle === 'B';
  const isStyleASingle = isRoundA && state?.styleAColorOption === 'single';
  const isHeartSingle = isHeart && (state?.heartColorOption || 'single') === 'single';
  const noBurnawayLayer = Boolean(state?.addons?.noBurnawayLayer);

  const zoneCrown = sanitizeHexColor(z.crown, '#F7C8D6');
  const zoneBase = sanitizeHexColor(z.base, WHITE_HEX);
  const zoneRim = sanitizeHexColor(z.rim, zoneCrown);
  const safeWhite = sanitizeHexColor(WHITE_HEX, '#FFFDF7');

  const baseColor = sanitizeHexColor(
    isStyleASingle
      ? getPaleBaseColor(zoneCrown)
      : isRoundB || isHeartSingle
        ? safeWhite
        : zoneBase,
    safeWhite
  );
  const crownStyle = isRoundA || isRoundB || isHeartSingle ? 'shell' : state?.crownStyle;
  const rimStyle = isRoundA || isRoundB || isHeartSingle ? 'shell' : state?.rimStyle;
  const rimColor = sanitizeHexColor(
    isRoundB || isHeartSingle ? zoneCrown : zoneRim,
    zoneCrown
  );

  const boardColor = sanitizeHexColor(FIXED_BOARD_COLOR, '#EFE7DC');
  const boardDark = shadeHex(boardColor, -13);
  const baseDark = shadeHex(baseColor, -11);

  const burnCenterY = isHeart ? cy + 8 : cy;
  const maxBurnR = isHeart ? 82 : 88;
  const parsedBurnPct = Number(state?.burnPct);
  const burnPct = Number.isFinite(parsedBurnPct) ? Math.min(100, Math.max(0, parsedBurnPct)) : 0;
  const burnR = noBurnawayLayer ? 0 : (burnPct / 100) * maxBurnR;
  const burnPathOuter = burnR > 0.5 ? buildBurnPath(cx, burnCenterY, burnR + 2.8) : '';
  const burnPathMid = burnR > 0.5 ? buildBurnPath(cx, burnCenterY, burnR + 0.8) : '';
  const burnPathInner = burnR > 0.5 ? buildBurnPath(cx, burnCenterY, Math.max(1, burnR - 1.2)) : '';

  let content = `
    <defs>
      <radialGradient id="topBoardGrad" cx="42%" cy="38%" r="68%">
        <stop offset="0%" stop-color="${shadeHex(boardColor, 9)}"/>
        <stop offset="100%" stop-color="${boardColor}"/>
      </radialGradient>
      <radialGradient id="topBaseGrad" cx="44%" cy="40%" r="65%">
        <stop offset="0%" stop-color="${shadeHex(baseColor, 5)}"/>
        <stop offset="100%" stop-color="${shadeHex(baseColor, -4)}"/>
      </radialGradient>
      <filter id="cakeDropShadow" x="-18%" y="-18%" width="136%" height="136%">
        <feDropShadow dx="0" dy="7" stdDeviation="6.5" flood-color="#2B2623" flood-opacity="0.15"/>
      </filter>
      <clipPath id="waferClipTop">
        ${isHeart ? `<path d="${buildHeartPath(cx, cy + 4, 5.1)}"/>` : `<circle cx="${cx}" cy="${cy}" r="82"/>`}
      </clipPath>
      <mask id="burnHoleMask">
        <rect x="0" y="0" width="360" height="360" fill="white"/>
        ${burnR > 0.5 ? `<path d="${burnPathMid}" fill="black"/>` : ''}
      </mask>
    </defs>

    <g>
      <circle cx="180" cy="180" r="165" fill="url(#topBoardGrad)" stroke="${boardDark}" stroke-width="2.4"/>
      <circle cx="180" cy="180" r="158" fill="none" stroke="${shadeHex(boardColor, -7)}" stroke-width="0.9" stroke-dasharray="3 3"/>
    </g>

    <g transform="translate(180,176) scale(${sc}) translate(-180,-176)" filter="url(#cakeDropShadow)">
  `;

  if (!isHeart) {
    content += `<circle ${
      isStyleASingle || isRoundB ? '' : 'class="paint-zone" data-zone="base"'
    } cx="${cx}" cy="${cy}" r="118" fill="url(#topBaseGrad)" stroke="${baseDark}" stroke-width="1.8"/>`;

    if (!noBurnawayLayer) {
      content += renderStyledBorder({
        style: crownStyle,
        placement: 'round-top',
        color: zoneCrown,
        zoneId: 'crown',
        cx,
        cy,
      });
    } else {
      // When No Burnaway Layer is checked, crown & middle piping are hidden and rim piping shows on top view
      content += renderStyledBorder({
        style: rimStyle,
        placement: 'round-top',
        color: rimColor,
        zoneId: isRoundB ? 'crown' : 'rim',
        cx,
        cy,
      });
    }
  } else {
    content += `<path ${
      isHeartSingle ? '' : 'class="paint-zone" data-zone="base"'
    } d="${buildHeartPath(cx, cy + 4, 7.25)}" fill="url(#topBaseGrad)" stroke="${baseDark}" stroke-width="1.8"/>`;

    if (!noBurnawayLayer) {
      content += renderStyledBorder({
        style: crownStyle,
        placement: 'heart-top',
        color: zoneCrown,
        zoneId: 'crown',
        cx,
        cy,
      });
    } else {
      // When No Burnaway Layer is checked, crown & middle piping are hidden and rim piping shows on top view
      content += renderStyledBorder({
        style: rimStyle,
        placement: 'heart-top',
        color: rimColor,
        zoneId: isHeartSingle ? 'crown' : 'rim',
        cx,
        cy,
      });
    }
  }

  content += '<g clip-path="url(#waferClipTop)">';
  content += `<rect x="${cx - 94}" y="${cy - 94}" width="188" height="188" fill="#FFF8EE"/>`;
  const safeRevealImage = sanitizeImageDataUrl(state?.revealImage);
  if (state?.revealMode === 'photo' && safeRevealImage) {
    content += `<image href="${escapeXml(safeRevealImage)}" x="${cx - 84}" y="${cy - 84}" width="168" height="168" preserveAspectRatio="xMidYMid slice"/>`;
  } else {
    content += renderMultilineSvgText(
      cx,
      cy,
      state?.revealMsg?.text || 'Hidden Reveal',
      state?.revealMsg?.font,
      state?.revealMsg?.color,
      state?.revealMsg?.size,
      isHeart
    );
  }

  if (!noBurnawayLayer) {
    content += '<g mask="url(#burnHoleMask)">';
    content += `<rect x="${cx - 94}" y="${cy - 94}" width="188" height="188" fill="#FFFDF9"/>`;
    if (state?.topMode === 'calendar') {
      content += renderCalendarSvg(state?.calendar, cx, cy, isHeart);
    } else if (state?.topMode === 'message') {
      content += renderMultilineSvgText(
        cx,
        cy,
        state?.topMsg?.text || 'Make a Wish!',
        state?.topMsg?.font,
        state?.topMsg?.color,
        state?.topMsg?.size,
        isHeart
      );
    } else if (state?.topMode === 'photo') {
      const safeTopImage = sanitizeImageDataUrl(state?.topImage);
      if (safeTopImage) {
        content += `<image href="${escapeXml(safeTopImage)}" x="${cx - 84}" y="${cy - 84}" width="168" height="168" preserveAspectRatio="xMidYMid slice"/>`;
      } else {
        content += `
          <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-family="'DM Sans', sans-serif" font-size="11" font-weight="600" fill="#9B8F87">${escapeXml(getText(lang, 'svgUploadTopPhoto'))}</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="'DM Sans', sans-serif" font-size="9" fill="#B5AAA2">${escapeXml(getText(lang, 'svgInStep4'))}</text>`;
      }
    }
    content += '</g>';

    if (burnPct > 0 && burnPct < 100) {
      content += `
        <path d="${burnPathOuter}" fill="none" stroke="#361E10" stroke-width="4.4" stroke-dasharray="6 2.5" opacity="0.88"/>
        <path d="${burnPathMid}" fill="none" stroke="#EA580C" stroke-width="3.2" opacity="0.95"/>
        <path d="${burnPathInner}" fill="none" stroke="#FDE047" stroke-width="1.5"/>`;
    }
  }
  content += '</g>';

  if (state?.addons?.flower) {
    content += renderTopViewFlowers(cx, cy, isHeart, state.addons);
  }
  if (state?.addons?.bow) {
    content += renderTopViewBows(cx, cy, isHeart, state.addons.bowColor);
  }
  if (state?.addons?.alphabet && String(state.addons.alphabetText || '').trim()) {
    const txt = String(state.addons.alphabetText).toUpperCase();
    const safeAlphabetColor = sanitizeHexColor(state.addons.alphabetColor, '#C86D51');
    content += `
      <defs>
        <path id="topBoardArc" d="M 46 218 A 140 140 0 0 0 314 218" />
      </defs>
      <text font-family="'Fredoka', 'DM Sans', sans-serif" font-size="13.5" font-weight="600" letter-spacing="3" fill="${safeAlphabetColor}">
        <textPath href="#topBoardArc" startOffset="50%" text-anchor="middle">${escapeXml(txt)}</textPath>
      </text>`;
  }

  content += '</g>';

  return content;
}

export function buildSideViewInnerSvg(state) {
  const shapeKey = state?.shape === 'heart' ? 'heart' : 'round';
  const sizeObj = SIZES[shapeKey].find((s) => s.id === state?.size) || SIZES[shapeKey][0];
  const sc = Number(sizeObj.scale) || 1;
  const z = state?.zones || {};
  const isHeart = shapeKey === 'heart';
  const isRoundA = !isHeart && state?.pipingStyle === 'A';
  const isRoundB = !isHeart && state?.pipingStyle === 'B';
  const isStyleASingle = isRoundA && state?.styleAColorOption === 'single';
  const isHeartSingle = isHeart && (state?.heartColorOption || 'single') === 'single';
  const noSideSwag = Boolean(state?.addons?.noSideSwag);
  const noBurnawayLayer = Boolean(state?.addons?.noBurnawayLayer);

  const safeWhite = sanitizeHexColor(WHITE_HEX, '#FFFDF7');
  const zoneCrown = sanitizeHexColor(z.crown, '#F7C8D6');
  const zoneBase = sanitizeHexColor(z.base, safeWhite);
  const zoneMiddle = sanitizeHexColor(z.middle, safeWhite);
  const zoneRim = sanitizeHexColor(z.rim, zoneCrown);
  const zoneBottom = sanitizeHexColor(z.bottom, zoneCrown);
  const zoneSwags = sanitizeHexColor(z.swags, safeWhite);
  const zoneSwagsLower = sanitizeHexColor(z.swagsLower, zoneSwags);

  const baseColor = sanitizeHexColor(
    isStyleASingle
      ? getPaleBaseColor(zoneCrown)
      : isRoundB || isHeartSingle
        ? safeWhite
        : zoneBase,
    safeWhite
  );
  const middleColor = sanitizeHexColor(
    isStyleASingle || isRoundB || isHeartSingle ? safeWhite : zoneMiddle,
    safeWhite
  );
  const swagColor = sanitizeHexColor(
    isStyleASingle || isRoundB ? safeWhite : zoneSwags,
    safeWhite
  );

  const rimColor = sanitizeHexColor(isRoundB || isHeartSingle ? zoneCrown : zoneRim, zoneCrown);
  const bottomColor = sanitizeHexColor(
    isRoundB || isHeartSingle ? zoneCrown : zoneBottom,
    zoneCrown
  );
  const heartLowerSwagColor = sanitizeHexColor(
    isHeartSingle ? zoneCrown : swagColor,
    zoneCrown
  );

  const crownStyle = isRoundA || isRoundB || isHeartSingle ? 'shell' : state?.crownStyle;
  const middleStyle = isRoundA || isRoundB || isHeartSingle ? 'shell' : state?.middleStyle;
  const rimStyle = isRoundA || isRoundB || isHeartSingle ? 'shell' : state?.rimStyle;
  const bottomBorderStyle = isRoundA || isHeartSingle ? 'shell' : state?.bottomBorderStyle;

  const boardColor = sanitizeHexColor(FIXED_BOARD_COLOR, '#EFE7DC');
  const boardDark = shadeHex(boardColor, -14);
  const baseDark = shadeHex(baseColor, -11);

  const cakeW = 204;
  const cakeH = 120;
  const leftX = 180 - cakeW / 2;
  const rightX = 180 + cakeW / 2;
  const topY = 136;
  const botY = topY + cakeH;
  const stackStep = 13;

  let content = `
    <defs>
      <linearGradient id="sideBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${shadeHex(baseColor, -8)}"/>
        <stop offset="22%" stop-color="${baseColor}"/>
        <stop offset="76%" stop-color="${baseColor}"/>
        <stop offset="100%" stop-color="${shadeHex(baseColor, -10)}"/>
      </linearGradient>
      <filter id="sideDropShadow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="5" stdDeviation="4.5" flood-color="#2B2623" flood-opacity="0.13"/>
      </filter>
    </defs>

    <g>
      <ellipse cx="180" cy="274" rx="154" ry="20" fill="${shadeHex(boardColor, -9)}" stroke="${boardDark}" stroke-width="1.8"/>
      <ellipse cx="180" cy="267" rx="154" ry="18" fill="${boardColor}" stroke="${boardDark}" stroke-width="1.5"/>
    </g>

    <g transform="translate(180,264) scale(${sc}) translate(-180,-264)" filter="url(#sideDropShadow)">
  `;

  if (isHeart) {
    content += `
      <g ${isHeartSingle ? '' : 'class="paint-zone" data-zone="base"'}>
        <path d="M ${leftX} ${topY} L ${rightX} ${topY} L ${rightX} ${botY} Q 180 ${botY + 14} ${leftX} ${botY} Z"
          fill="url(#sideBodyGrad)" stroke="${baseDark}" stroke-width="1.5"/>
        <path d="M 180 ${topY + 4} L 180 ${botY + 6}" stroke="${shadeHex(baseColor, -12)}" stroke-width="2" opacity="0.5"/>
      </g>`;
  } else {
    content += `
      <path ${isStyleASingle || isRoundB ? '' : 'class="paint-zone" data-zone="base"'}
        d="M ${leftX} ${topY} L ${rightX} ${topY} L ${rightX} ${botY} Q 180 ${botY + 11} ${leftX} ${botY} Z"
        fill="url(#sideBodyGrad)" stroke="${baseDark}" stroke-width="1.5"/>`;
  }

  if (!noSideSwag) {
    if (isRoundA) {
      content += isStyleASingle ? '<g>' : '<g class="paint-zone" data-zone="swags">';

      const upperAnchors = sampleSideArc(leftX + 2, rightX - 2, topY + 13, 2, 3);
      content += renderSwagBorder(upperAnchors, 24, -1, false, swagColor, 0.96, {
        includeRosettes: false,
      });

      const starRow1Y = topY + 48;
      const starRow2Y = topY + 66;
      const starColumns = [
        { x: leftX + 6, r: 7.2, sx: 0.56, sy: 0.92 },
        { x: leftX + cakeW * 0.25, r: 7.6, sx: 1, sy: 1 },
        { x: leftX + cakeW * 0.75, r: 7.6, sx: 1, sy: 1 },
        { x: rightX - 6, r: 7.2, sx: 0.56, sy: 0.92 },
      ];

      starColumns.forEach(({ x, r, sx, sy }) => {
        if (!isStyleASingle) {
          content += `<rect x="${(x - 11).toFixed(1)}" y="${(starRow1Y - 10).toFixed(1)}" width="22" height="${(starRow2Y - starRow1Y + 20).toFixed(1)}" rx="8" fill="transparent"/>`;
        }
        content += renderStarRosette(x, starRow1Y, r, swagColor, sx, sy);
        content += renderStarRosette(x, starRow2Y, r, swagColor, sx, sy);
      });

      content += '</g>';
    } else if (isRoundB) {
      const upperRibbonColor = safeWhite;
      const upperRibbonDark = shadeHex(upperRibbonColor, -18);
      const upperRibbonLight = shadeHex(upperRibbonColor, 14);
      const ribbonAnchors = sampleSideArc(leftX + 2, rightX - 2, topY + 14, 2, 4);
      content += '<g>';
      for (let i = 0; i < ribbonAnchors.length - 1; i++) {
        const p0 = ribbonAnchors[i];
        const p1 = ribbonAnchors[i + 1];
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2 + 12;
        const dRib = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
        content += `
          <path d="${dRib}" fill="none" stroke="${upperRibbonDark}" stroke-width="9.5" stroke-linecap="round"/>
          <path d="${dRib}" fill="none" stroke="${upperRibbonColor}" stroke-width="7.8" stroke-linecap="round"/>
          <path d="${dRib}" fill="none" stroke="${upperRibbonLight}" stroke-width="1.6" stroke-linecap="round"/>`;
      }
      content += '</g>';

      const stringAnchors = [
        { x: leftX + 3, y: topY + 48 },
        { x: leftX + cakeW * 0.31, y: topY + 52 },
        { x: leftX + cakeW * 0.69, y: topY + 52 },
        { x: rightX - 3, y: topY + 48 },
      ];

      if (!noBurnawayLayer) {
        content += `<g class="paint-zone" data-zone="crown">${renderTinyNozzle3Border(
          stringAnchors,
          30,
          -1,
          false,
          zoneCrown,
          1.02,
          { includeStrands: true, includeDots: false }
        )}</g>`;
      }

      content += `<g>
        ${renderVerticalE08Drop(leftX + 6, topY + 48, 0.84, safeWhite)}
        ${renderVerticalE08Drop(leftX + cakeW * 0.31, topY + 52, 0.94, safeWhite)}
        ${renderVerticalE08Drop(leftX + cakeW * 0.69, topY + 52, 0.94, safeWhite)}
        ${renderVerticalE08Drop(rightX - 6, topY + 48, 0.84, safeWhite)}
      </g>`;

      content += `<g>${renderTinyNozzle3Border(
        stringAnchors,
        30,
        -1,
        false,
        safeWhite,
        1.02,
        { includeStrands: false, includeDots: true, pearlMode: true }
      )}</g>`;
    } else {
      const tier1 = [
        { x: leftX + 2, y: topY + 20 },
        { x: 180, y: topY + 24 },
        { x: rightX - 2, y: topY + 20 },
      ];
      const tier2 = [
        { x: leftX + 2, y: topY + 60 },
        { x: 180, y: topY + 64 },
        { x: rightX - 2, y: topY + 60 },
      ];
      content += isHeartSingle
        ? `<g>${renderSwagBorder(tier1, 30, -1, false, safeWhite)}</g>`
        : `<g class="paint-zone" data-zone="swags">${renderSwagBorder(tier1, 30, -1, false, swagColor)}</g>`;

      content += isHeartSingle
        ? `<g class="paint-zone" data-zone="crown">${renderSwagBorder(tier2, 30, -1, false, heartLowerSwagColor)}</g>`
        : `<g class="paint-zone" data-zone="swagsLower">${renderSwagBorder(tier2, 30, -1, false, zoneSwagsLower)}</g>`;
    }
  }

  const layerScale = 0.95;

  content += renderStyledBorder({
    style: rimStyle,
    placement: 'side-top',
    color: rimColor,
    zoneId: isRoundB || isHeartSingle ? 'crown' : 'rim',
    interactive: true,
    leftX,
    rightX,
    y: topY + 2,
    sag: 0,
    unitScale: layerScale,
  });

  if (!noBurnawayLayer) {
    content += renderStyledBorder({
      style: middleStyle,
      placement: 'side-top',
      color: middleColor,
      zoneId: 'middle',
      interactive: !isStyleASingle && !isRoundB && !isHeartSingle,
      leftX,
      rightX,
      y: topY + 2 - stackStep,
      sag: 0,
      unitScale: layerScale,
    });

    content += renderStyledBorder({
      style: crownStyle,
      placement: 'side-top',
      color: zoneCrown,
      zoneId: 'crown',
      interactive: true,
      leftX,
      rightX,
      y: topY + 2 - stackStep * 2,
      sag: 0,
      unitScale: layerScale,
    });
  }

  content += renderStyledBorder({
    style: bottomBorderStyle,
    placement: 'side-bottom',
    color: bottomColor,
    zoneId: isRoundB || isHeartSingle ? 'crown' : 'bottom',
    interactive: true,
    leftX,
    rightX,
    y: botY + 2,
    sag: 6,
    unitScale: layerScale,
  });

  if (state?.addons?.flower) {
    content += renderSideViewFlowers({
      leftX,
      rightX,
      topY,
      botY,
      stackStep,
      addons: state.addons,
    });
  }
  if (state?.addons?.bow) {
    const bowY = topY + 11;
    const tailReach = botY - bowY + 16;
    const safeBowColor = sanitizeHexColor(state.addons.bowColor, '#1B3A63');
    content += renderShoulderSatinBow(leftX + 1, bowY - 4, -1, safeBowColor, tailReach);
    content += renderShoulderSatinBow(rightX - 1, bowY - 4, 1, safeBowColor, tailReach);
    content += renderFrontSatinBow(180, bowY, 1.08, safeBowColor, tailReach);
  }

  content += '</g>';

  if (state?.addons?.alphabet && String(state.addons.alphabetText || '').trim()) {
    const safeAlphabetColor = sanitizeHexColor(state.addons.alphabetColor, '#C86D51');
    content += `
      <text x="180" y="282" text-anchor="middle" font-family="'Fredoka', 'DM Sans', sans-serif" font-size="12" font-weight="600" letter-spacing="2.5" fill="${safeAlphabetColor}">
        ${escapeXml(String(state.addons.alphabetText).toUpperCase())}
      </text>`;
  }

  return content;
}

export function BorderStyleThumbnail({ style, color }) {
  const inner = useMemo(() => {
    const fill = sanitizeHexColor(color, '#F7C8D6');
    if (style === 'shell') {
      return renderShellUnits(sampleSideArc(14, 86, 19, 0, 5), 11, fill);
    }
    if (style === 'rope') {
      return renderRopeUnits(sampleSideArc(12, 88, 17, 0, 7), 10.5, fill);
    }
    if (style === 'drop') {
      return renderDropUnits(sampleSideArc(14, 86, 20, 0, 6), 10.5, fill);
    }
    if (style === 'swag') {
      return renderSwagBorder(sampleSideArc(10, 90, 10, 0, 4), 18, -1, false, fill, 0.9);
    }
    if (style === 'closed28') {
      return renderClosedStar28Units(sampleSideArc(14, 86, 17, 0, 5), 11.2, fill);
    }
    if (style === 'closedE08') {
      return renderClosedStarE08Units(sampleSideArc(15, 85, 19, 0, 4), 12.2, fill);
    }
    if (style === 'tiny3') {
      return renderTinyNozzle3Border(sampleSideArc(10, 90, 9, 0, 4), 17, -1, false, fill, 0.95);
    }
    return renderRuffleUnits(sampleSideArc(12, 88, 19, 0, 8), 10.5, fill);
  }, [style, color]);

  return (
    <svg
      viewBox="0 0 100 32"
      aria-hidden="true"
      className="w-full h-7 rounded-lg bg-cream/75 border border-sand/70 overflow-hidden mb-1"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}