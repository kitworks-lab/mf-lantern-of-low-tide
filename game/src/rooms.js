// Offscreen-cached painterly 1280x720 maritime gouache scenes + live animated atmosphere.

import {
  circ, createOffscreen, drawGlintStar, mulberry32, paintCloudBank, paintLightCone,
  paintLightGlow, paintPaperGrain, paintStoneMasonry, paintTimberPlanks, paintWaveStrokes,
} from './art-helpers.js';
import { drawBarnaby, drawMaren, drawPipGull, drawSable } from './characters.js';
import { ROOMS } from './story.js';

const W = 1280, H = 720, PI = Math.PI, TAU = PI * 2;
const cache = { quay: null, boathouse: null, lanternClosed: null, lanternOpen: null };

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

function box(c, x, y, w, h, fill, stroke, lw) {
  if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
  if (stroke) { c.strokeStyle = stroke; if (lw != null) c.lineWidth = lw; c.strokeRect(x, y, w, h); }
}

function poly(c, pts, fill, stroke, lw) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; if (lw != null) c.lineWidth = lw; c.stroke(); }
}

function lines(c, segs, stroke, lw) {
  c.strokeStyle = stroke;
  if (lw != null) c.lineWidth = lw;
  c.beginPath();
  for (const [x1, y1, x2, y2] of segs) { c.moveTo(x1, y1); c.lineTo(x2, y2); }
  c.stroke();
}

function drawWallLantern(c, x, y, coneLen = 190, alpha = 0.24) {
  lines(c, [[x - 10, y - 6, x + 10, y - 6], [x, y - 6, x, y + 2]], '#182028', 2.6);
  paintLightCone(c, x, y + 12, PI / 2, 0.44, coneLen, '255,198,98', alpha);
  paintLightGlow(c, x, y + 10, 56, 'rgba(255,204,104,0.52)');
  box(c, x - 7, y, 14, 3, '#251b12');
  box(c, x - 5, y + 3, 10, 14, '#ffe59c', '#291c0e', 1.6);
}

function buildQuayStatic() {
  return createOffscreen(W, H, (c) => {
    box(c, 0, 0, W, 336, grad(c, 0, 0, 0, 326, [[0, '#0f1e30'], [0.26, '#1c384f'], [0.52, '#3c4c63'], [0.73, '#8f5a55'], [0.89, '#df8f52'], [1, '#f6c87e']]));
    for (const [by, bh, col] of [[218, 22, 'rgba(222,126,76,0.16)'], [246, 18, 'rgba(246,176,96,0.22)'], [270, 16, 'rgba(255,212,130,0.26)']]) box(c, 190, by, 890, bh, col);
    paintCloudBank(c, 210, 96, 840, 62, '#2d455b', '#e59a5c', 21);
    paintCloudBank(c, 250, 178, 760, 44, '#5a4d5c', '#f5bf74', 47);

    const rand = mulberry32(88);
    c.fillStyle = '#fff3d4';
    for (let i = 0; i < 42; i++) {
      c.globalAlpha = 0.25 + rand() * 0.55;
      circ(c, rand() * W, 36 + rand() * 116, 0.7 + rand() * 1.2, '#fff3d4');
    }
    c.globalAlpha = 1;
    paintLightGlow(c, 286, 94, 42, 'rgba(252,232,178,0.22)');
    circ(c, 286, 94, 16, '#fce7b3');
    circ(c, 294, 90, 14.5, '#193247');

    c.fillStyle = '#243a4d';
    c.beginPath();
    c.moveTo(0, 276); c.lineTo(130, 246); c.quadraticCurveTo(215, 228, 292, 254);
    c.quadraticCurveTo(374, 242, 438, 266); c.lineTo(540, 268);
    c.quadraticCurveTo(665, 222, 810, 258); c.quadraticCurveTo(930, 232, 1080, 250);
    c.lineTo(1280, 256); c.lineTo(1280, 316); c.lineTo(0, 316); c.closePath(); c.fill();

    poly(c, [210, 292, 270, 274, 324, 284, 568, 284, 582, 304, 210, 304], '#182735');
    poly(c, [548, 284, 552, 248, 560, 248, 564, 284], '#13202c');
    c.fillRect(550, 242, 12, 6);
    poly(c, [549, 242, 556, 233, 563, 242], '#13202c');
    paintLightGlow(c, 556, 245, 14, 'rgba(255,212,126,0.65)');
    circ(c, 556, 245, 2.2, '#ffe9a8');

    box(c, 0, 290, W, 200, grad(c, 0, 290, 0, 488, [[0, '#3e6274'], [0.24, '#21475a'], [0.65, '#122c3c'], [1, '#0a1924']]));
    paintWaveStrokes(c, 210, 296, 860, 152, ['#e8a462', '#528094', '#1d4456', '#0e2534'], 68, 93, 0.3);

    c.save();
    paintStoneMasonry(c, 355, 198, 278, 248, 9, 6, ['#46515c', '#39434d', '#535d66', '#2e3842'], 44);
    c.fillStyle = '#254257';
    c.beginPath(); c.arc(494, 302, 78, PI, TAU); c.lineTo(572, 438); c.lineTo(416, 438); c.closePath(); c.fill();
    c.fillStyle = grad(c, 0, 224, 0, 360, [[0, '#4f4c5e'], [0.54, '#df9156'], [1, '#23475a']]);
    c.beginPath(); c.arc(494, 302, 74, PI, TAU); c.lineTo(568, 360); c.lineTo(420, 360); c.closePath(); c.fill();
    c.strokeStyle = '#d39f64'; c.lineWidth = 4;
    c.beginPath(); c.arc(494, 302, 78, PI, TAU); c.stroke();
    lines(c, [[494, 224, 494, 248]], '#182028', 3);
    paintLightGlow(c, 494, 260, 82, 'rgba(255,198,96,0.56)');
    box(c, 486, 248, 16, 22, '#ffe59c', '#291c0e', 2);
    drawWallLantern(c, 386, 268, 210, 0.24);
    drawWallLantern(c, 602, 268, 210, 0.24);
    c.restore();

    paintTimberPlanks(c, 0, 128, 258, 362, 16, ['#3a2d26', '#46372e', '#322620', '#403129'], 12, false);
    poly(c, [0, 146, 282, 146, 248, 86, 0, 86], '#1e2c3a', '#0e161f', 3);
    box(c, 46, 174, 186, 36, '#231b15', '#b48a4b', 2);
    c.fillStyle = '#f0d494'; c.font = 'bold 14px Georgia, serif'; c.textAlign = 'center';
    c.fillText('SALT BOATHOUSE', 139, 197);
    paintLightGlow(c, 226, 290, 56, 'rgba(255,192,92,0.35)');
    box(c, 216, 264, 34, 52, '#f2b85c', '#241a14', 3);
    lines(c, [[233, 264, 233, 316], [216, 290, 250, 290]], '#241a14', 3);
    paintTimberPlanks(c, 84, 256, 114, 226, 5, ['#5a3d28', '#684830', '#4f3522'], 19, true);
    box(c, 84, 256, 114, 226, null, '#1f150e', 4);
    c.fillStyle = '#1d2228'; c.fillRect(84, 290, 32, 7); c.fillRect(84, 424, 32, 7);
    circ(c, 178, 376, 8, null, '#e7be62', 3);
    drawWallLantern(c, 142, 232, 230, 0.2);

    paintStoneMasonry(c, 1028, 56, 252, 434, 15, 5, ['#535d67', '#444e59', '#626b73', '#39434d'], 71);
    paintLightGlow(c, 1150, 42, 150, 'rgba(255,206,112,0.25)');
    box(c, 1082, 200, 132, 28, '#1e252d', '#c89b52', 2);
    for (const [rx, ry] of [[1088, 206], [1208, 206], [1088, 222], [1208, 222]]) circ(c, rx, ry, 1.5, '#e7c16c');
    c.fillStyle = '#f4d998'; c.font = 'bold 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText('LANTERN STEPS', 1148, 218);
    c.fillStyle = '#241b16';
    c.beginPath(); c.arc(1148, 286, 48, PI, TAU); c.lineTo(1196, 444); c.lineTo(1100, 444); c.closePath();
    c.fill(); c.strokeStyle = '#c59958'; c.lineWidth = 3; c.stroke();
    paintTimberPlanks(c, 1106, 286, 84, 158, 4, ['#493325', '#583d2c', '#3d2a1e'], 77, true);
    for (let s = 0; s < 5; s++) box(c, 1044 + s * 8, 442 + s * 11, 178 - s * 8, 12, s % 2 ? '#576068' : '#687178', '#252d36', 1.4);

    box(c, 0, 444, W, 196, grad(c, 0, 444, 0, 636, [[0, '#3f3630'], [0.45, '#332c28'], [1, '#1c1918']]));
    paintTimberPlanks(c, 0, 452, W, 180, 12, ['#4a3c32', '#3d3129', '#44372e', '#352b24'], 52, false);
    c.strokeStyle = 'rgba(18,14,10,0.35)'; c.lineWidth = 1.4;
    for (let i = -2; i <= 14; i++) {
      c.beginPath(); c.moveTo(494 + (i - 6) * 62, 448); c.lineTo(494 + (i - 6) * 142, 640); c.stroke();
    }
    for (const [gx, gy, gr, a] of [[386, 488, 120, 0.25], [494, 492, 160, 0.24], [602, 488, 120, 0.25], [168, 512, 125, 0.22]]) {
      paintLightGlow(c, gx, gy, gr, `rgba(255,186,88,${a})`);
    }
    c.fillStyle = 'rgba(255,212,126,0.16)';
    for (const [rx, ry, rw] of [[358, 474, 54], [462, 486, 68], [576, 476, 52], [134, 496, 58]]) c.fillRect(rx, ry, rw, 3);

    box(c, 486, 224, 18, 240, '#38251a', '#18100b', 2);
    box(c, 486, 224, 92, 15, '#38251a', '#18100b', 2);
    lines(c, [[504, 274, 542, 239]], '#38251a', 9);

    c.fillStyle = '#252e37'; c.strokeStyle = '#0e1318'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(652, 496, 22, 7, 0, 0, TAU); c.fill();
    c.fillRect(638, 456, 28, 40); c.strokeRect(638, 456, 28, 40);
    c.beginPath(); c.ellipse(652, 456, 18, 6, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#c4a26e'; c.lineWidth = 4;
    for (let r = 0; r < 3; r++) { c.beginPath(); c.ellipse(652, 488 - r * 5, 19 + r * 1.5, 5, 0, 0, TAU); c.stroke(); }
    for (let k = 0; k < 4; k++) {
      c.strokeStyle = k % 2 ? '#9c7948' : '#bd9862'; c.lineWidth = 3.5;
      c.beginPath(); c.ellipse(608, 514, 12 + k * 5, 4 + k * 1.6, -0.06, 0, TAU); c.stroke();
    }

    paintTimberPlanks(c, 846, 424, 110, 74, 4, ['#8c7456', '#7a6347', '#967d5e'], 63, false);
    box(c, 846, 424, 110, 74, null, '#2c2116', 2.4);
    box(c, 840, 416, 122, 12, '#a38968', '#2c2116', 2.4);
    c.strokeStyle = '#2e5745'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(858, 496); c.quadraticCurveTo(836, 508, 822, 498); c.stroke();

    paintPaperGrain(c, W, H, 101, 0.042);
  });
}

function drawSpratBundle(c, x, y, sway) {
  c.save(); c.translate(x, y); c.rotate(sway);
  lines(c, [[0, -14, 0, 14]], '#a98958', 2);
  for (const [dx, rot, c1, c2] of [[-9, -0.14, '#d3e1e8', '#987247'], [0, 0.02, '#e4edf2', '#b0824d'], [9, 0.16, '#becdd6', '#85603b']]) {
    c.save(); c.translate(dx, 28); c.rotate(rot);
    c.fillStyle = grad(c, -4, -18, 4, 18, [[0, c2], [0.5, c1], [1, '#587080']]);
    c.strokeStyle = '#3d2817'; c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(0, -18); c.quadraticCurveTo(6, -2, 3, 14); c.lineTo(6, 21); c.lineTo(0, 17);
    c.lineTo(-6, 21); c.lineTo(-3, 14); c.quadraticCurveTo(-6, -2, 0, -18); c.closePath();
    c.fill(); c.stroke();
    circ(c, 1.5, -11, 1.2, '#1a1c20');
    c.restore();
  }
  box(c, -6, 8, 12, 4, '#c49d62');
  c.restore();
}

function buildBoathouseStatic() {
  return createOffscreen(W, H, (c) => {
    paintTimberPlanks(c, 0, 0, W, 476, 15, ['#6c4729', '#5e3c22', '#764f2f', '#55361e'], 201, false);
    paintTimberPlanks(c, 0, 390, W, 86, 32, ['#4b301c', '#422a18', '#52341f'], 219, true);
    box(c, 0, 384, W, 8, '#321f12');
    box(c, 0, 0, W, 84, '#2d1c10');

    c.strokeStyle = '#3b2415'; c.lineWidth = 14;
    for (const tx of [240, 640, 1040]) {
      c.beginPath(); c.moveTo(tx - 190, 96); c.lineTo(tx, 18); c.lineTo(tx + 190, 96); c.stroke();
      lines(c, [[tx, 20, tx, 96], [tx - 90, 96, tx, 52], [tx + 90, 96, tx, 52]], '#3b2415', 10);
      c.lineWidth = 14;
    }
    box(c, 0, 88, W, 16, '#3c2515', '#190e07', 2);
    for (const px of [18, 198, 472, 744, 1226]) box(c, px, 88, 24, 396, '#3e2717', '#1b1008', 2);

    lines(c, [[418, 102, 418, 168]], '#9c7d50', 2.6);
    circ(c, 418, 182, 16, '#3e8476', '#1e423b', 1.6);
    circ(c, 412, 176, 4.5, 'rgba(216,255,240,0.48)');

    box(c, 1062, 146, 146, 164, '#204257');
    box(c, 1068, 152, 134, 152, grad(c, 0, 146, 0, 260, [[0, '#1c394d'], [0.7, '#cb8250'], [1, '#1a3c4e']]));
    box(c, 1062, 146, 146, 164, null, '#2a1a10', 6);
    lines(c, [[1135, 146, 1135, 310], [1062, 228, 1208, 228]], '#2a1a10', 3);

    paintTimberPlanks(c, 56, 206, 126, 284, 5, ['#4c3220', '#5a3b26', '#422b1b'], 211, true);
    box(c, 56, 206, 126, 284, null, '#1f130a', 5);
    c.fillStyle = '#23282e'; c.fillRect(56, 256, 36, 8); c.fillRect(56, 428, 36, 8);
    circ(c, 160, 354, 8, null, '#e5be62', 3);
    paintLightGlow(c, 120, 490, 62, 'rgba(130,198,224,0.28)');

    box(c, 232, 228, 142, 16, '#2e1d11', '#140c06', 2);
    c.strokeStyle = '#1c2228'; c.lineWidth = 3;
    for (const hx of [260, 304, 348]) {
      c.beginPath(); c.moveTo(hx, 244); c.lineTo(hx, 266); c.arc(hx + 5, 268, 5, PI, 0, true); c.stroke();
    }

    box(c, 344, 412, 126, 15, '#472c1a', '#1d1109', 2);
    c.fillStyle = 'rgba(218,240,246,0.34)'; c.strokeStyle = 'rgba(255,242,210,0.6)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(446, 386, 11, 24, 0, 0, TAU); c.fill(); c.stroke();

    box(c, 498, 290, 214, 154, '#8b633c', '#2e1c0f', 5);
    box(c, 512, 302, 186, 128, '#efe0be');
    box(c, 517, 307, 176, 118, null, '#7e6645', 1.3);
    c.fillStyle = 'rgba(92,148,168,0.32)';
    c.beginPath(); c.moveTo(518, 370); c.quadraticCurveTo(568, 336, 614, 358);
    c.quadraticCurveTo(656, 378, 692, 324); c.lineTo(692, 424); c.lineTo(518, 424); c.closePath(); c.fill();
    c.strokeStyle = '#3a6275'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(518, 370); c.quadraticCurveTo(568, 336, 614, 358); c.quadraticCurveTo(656, 378, 692, 324); c.stroke();
    c.strokeStyle = '#b43528'; c.lineWidth = 1.4; c.setLineDash([4, 3]);
    c.beginPath(); c.moveTo(540, 404); c.quadraticCurveTo(605, 386, 668, 344); c.stroke(); c.setLineDash([]);
    lines(c, [[538, 322, 538, 340], [529, 331, 547, 331]], '#75532b', 1.1);
    c.strokeStyle = '#b43528'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(606, 370, 38, 19, -0.1, 0, TAU); c.stroke();
    c.fillStyle = '#8b241b'; c.font = 'bold 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText('LOW TIDE: IV', 606, 368);
    c.font = 'bold 10px Georgia, serif';
    c.fillText('WREN · II · AMBER', 606, 382);
    for (const [px, py] of [[520, 308], [688, 308], [540, 404], [668, 344]]) {
      circ(c, px, py, 3.8, '#d4332a', '#4a100c', 1);
      circ(c, px - 1, py - 1, 1.2, '#ffae9e');
    }
    box(c, 492, 444, 226, 12, '#492e1b');

    paintTimberPlanks(c, 0, 476, W, 164, 9, ['#543824', '#49301e', '#5d3e28', '#3e2919'], 223, false);

    lines(c, [[944, 0, 944, 146]], '#1b1410', 3);
    paintLightCone(c, 944, 164, PI / 2, 0.72, 420, '255,204,114', 0.25);
    paintLightGlow(c, 944, 160, 126, 'rgba(255,214,128,0.62)');
    poly(c, [914, 154, 974, 154, 960, 138, 928, 138], '#b9863c', '#33200a', 1.6);
    circ(c, 944, 159, 10, '#fff2c2');
    paintLightGlow(c, 480, 260, 180, 'rgba(255,196,104,0.16)');

    paintPaperGrain(c, W, H, 209, 0.042);
  });
}

function buildLanternStatic(shutterOpen) {
  return createOffscreen(W, H, (c) => {
    box(c, 0, 0, W, 310, grad(c, 0, 0, 0, 300, [[0, '#06101c'], [0.55, '#112840'], [1, '#20435c']]));
    const rand = mulberry32(314);
    for (let i = 0; i < 78; i++) {
      c.globalAlpha = 0.28 + rand() * 0.68;
      circ(c, rand() * W, 36 + rand() * 224, 0.7 + rand() * 1.3, '#f8f0d8');
    }
    c.globalAlpha = 1;

    paintLightGlow(c, 194, 204, 92, 'rgba(222,238,255,0.34)');
    circ(c, 194, 204, 21, '#f8f1db');
    circ(c, 204, 199, 18.5, '#132c44');

    box(c, 0, 276, W, 150, grad(c, 0, 276, 0, 424, [[0, '#1b3f57'], [0.45, '#10293d'], [1, '#081724']]));
    paintWaveStrokes(c, 20, 282, W - 40, 128, ['#9bc4de', '#3e6e88', '#1c445c', '#5a8ea8'], 85, 322, 0.36);
    paintWaveStrokes(c, 146, 284, 100, 118, ['#dceefa', '#9ac5de'], 24, 333, 0.45);
    box(c, 280, 304, 420, 12, '#0e1a26');

    if (!shutterOpen) {
      for (let sy = 88; sy < 392; sy += 26) {
        box(c, 260, sy, 760, 22, sy % 52 ? '#252d36' : '#2c353f');
        box(c, 280 + ((sy * 7) % 520), sy + 2, 74, 14, 'rgba(164,72,34,0.42)');
        box(c, 260, sy, 760, 22, null, '#12171d', 2);
      }
    } else {
      box(c, 244, 92, 30, 304, '#2b343e', '#11161c', 2);
      box(c, 1018, 92, 30, 304, '#2b343e', '#11161c', 2);
    }

    c.strokeStyle = '#1c2632'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(0, 134); c.quadraticCurveTo(640, 22, 1280, 134); c.stroke();
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, 256); c.quadraticCurveTo(640, 178, 1280, 256); c.stroke();
    c.lineWidth = 8;
    for (const [bx, tx] of [[96, 176], [268, 334], [470, 502], [750, 722], [1018, 944], [1182, 1094]]) {
      c.beginPath(); c.moveTo(bx, 412); c.quadraticCurveTo(bx + (tx - bx) * 0.35, 220, tx, 42); c.stroke();
    }

    paintStoneMasonry(c, 0, 412, W, 94, 3, 14, ['#3a444f', '#303944', '#444f5a'], 341);
    for (const rx of [60, 210, 360, 500, 690, 840, 990, 1140, 1245]) {
      box(c, rx - 3, 384, 6, 30, '#9c722c');
      circ(c, rx, 384, 4.5, '#f2ca70', '#3d280c', 1.2);
      box(c, rx - 6, 410, 12, 4, '#b9883b');
    }
    for (const [ry, h] of [[383, 6], [400, 5]]) {
      box(c, 0, ry, W, h, grad(c, 0, ry, 0, ry + h, [[0, '#fae094'], [0.5, '#c8943c'], [1, '#6c4916']]), '#33210b', 1);
    }

    box(c, 0, 492, W, 150, grad(c, 0, 492, 0, 640, [[0, '#27313c'], [1, '#141b24']]));
    c.strokeStyle = 'rgba(255,224,168,0.08)'; c.lineWidth = 1.4;
    for (let i = 0; i < 16; i++) {
      c.beginPath(); c.moveTo(640 + (i - 8) * 76, 492); c.lineTo(640 + (i - 8) * 140, 640); c.stroke();
    }

    c.fillStyle = '#121820';
    c.beginPath(); c.ellipse(134, 514, 72, 24, 0, 0, TAU); c.fill();
    c.strokeStyle = '#c49442'; c.lineWidth = 4;
    c.beginPath(); c.arc(134, 490, 72, PI, TAU); c.stroke();
    for (let t = 0; t < 4; t++) box(c, 88 + t * 14, 476 + t * 14, 58, 7, '#3a4654');

    box(c, 284, 342, 48, 152, '#2a333d', '#11161d', 2);
    c.save(); c.translate(308, 342);
    circ(c, 0, 0, 38, shutterOpen ? '#d6a34a' : '#8d5334', '#23160d', 3);
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); c.stroke();
    }
    circ(c, 0, 0, 12, shutterOpen ? '#ffe091' : '#a85a32');
    c.restore();

    lines(c, [[892, 404, 892, 344]], '#a87d34', 6);
    c.save(); c.translate(892, 340); c.rotate(-0.18);
    box(c, -38, -9, 86, 18, '#d9a84c', '#36230a', 2);
    box(c, 46, -8, 6, 16, '#9fe3f5');
    c.restore();

    poly(c, [1018, 412, 1208, 392, 1218, 526, 1030, 536], '#53301d', '#1f110a', 2.4);
    poly(c, [1054, 416, 1158, 404, 1168, 450, 1062, 462], '#f2e5c6', '#6f5a3e', 1.4);

    paintPaperGrain(c, W, H, 307, 0.042);
  });
}

function drawFerry(c, x, y, scale, lit, time) {
  c.save(); c.translate(x, y + Math.sin(time * 2.2) * 2.2); c.scale(scale, scale);
  if (lit) {
    paintLightGlow(c, 0, 14, 72, 'rgba(255,214,116,0.42)');
    c.strokeStyle = 'rgba(240,248,252,0.72)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-62, 12); c.quadraticCurveTo(-96, 15, -130, 10); c.stroke();
  }
  poly(c, [-58, 0, 54, 0, 66, -12, -50, -12], '#14202c');
  lines(c, [[-52, -7, 60, -7]], '#c89b52', 1.4);
  lines(c, [[28, -12, 28, -38]], '#182430', 2);
  box(c, -32, -26, 62, 15, '#d7cfc0');
  box(c, -6, -42, 14, 18, '#9c3c28');
  box(c, -6, -42, 14, 5, '#182028');
  for (const px of [-22, -10, 4, 18]) {
    paintLightGlow(c, px, -18, 9, 'rgba(255,204,96,0.55)');
    circ(c, px, -18, 2.8, lit ? '#ffeb9e' : '#f4ba58');
  }
  paintLightGlow(c, 56, -16, lit ? 34 : 22, 'rgba(255,214,118,0.76)');
  circ(c, 56, -16, 2.4, '#fff2bc');
  for (let p = 0; p < 3; p++) {
    const t = (time * 0.45 + p * 0.34) % 1;
    circ(c, 1 - t * 28, -46 - t * 26, 4 + t * 9, `rgba(232,238,246,${(1 - t) * 0.55})`);
  }
  c.restore();
}

function drawFresnelRig(c, state) {
  const cx = 592, cy = 296, lit = state.flags.beaconLit, mounted = state.flags.loupeMounted, time = state.time;
  c.save();
  poly(c, [cx - 56, 502, cx - 38, 396, cx + 38, 396, cx + 56, 502], '#252f3a', '#0e141b', 2.4);
  box(c, cx - 64, 384, 128, 16, '#c89640', '#0e141b');

  if (lit) {
    const sweep = Math.sin(time * 0.9) * 0.16;
    paintLightCone(c, cx, cy, -0.14 + sweep, 0.24, 680, '255,210,108', 0.44);
    paintLightCone(c, cx, cy, PI + 0.14 - sweep, 0.24, 620, '255,210,108', 0.36);
    paintLightGlow(c, cx, cy, 210, 'rgba(255,224,134,0.74)');
  } else paintLightGlow(c, cx, cy, 124, 'rgba(255,198,106,0.34)');

  c.fillStyle = grad(c, cx - 72, cy - 110, cx + 72, cy + 88, [[0, lit ? '#fff5c8' : '#7ba9bc'], [0.5, lit ? '#f8c35c' : '#d8eff5'], [1, lit ? '#d6882c' : '#4a7284']]);
  c.strokeStyle = '#c4923e'; c.lineWidth = 3;
  c.beginPath();
  c.moveTo(cx - 56, cy - 110); c.lineTo(cx + 56, cy - 110);
  c.quadraticCurveTo(cx + 90, cy, cx + 56, cy + 88); c.lineTo(cx - 56, cy + 88);
  c.quadraticCurveTo(cx - 90, cy, cx - 56, cy - 110); c.closePath();
  c.fill(); c.stroke();

  for (let r = -88; r <= 68; r += 22) {
    const w = 66 - Math.abs(r) * 0.14;
    c.fillStyle = lit ? 'rgba(255,244,196,0.36)' : 'rgba(218,246,255,0.28)';
    c.beginPath();
    c.moveTo(cx - w, cy + r); c.quadraticCurveTo(cx, cy + r + 9, cx + w, cy + r);
    c.lineTo(cx + w * 0.94, cy + r + 11); c.quadraticCurveTo(cx, cy + r + 18, cx - w * 0.94, cy + r + 11);
    c.closePath(); c.fill();
    c.strokeStyle = lit ? 'rgba(255,250,224,0.9)' : 'rgba(235,250,255,0.68)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(cx - w, cy + r); c.quadraticCurveTo(cx, cy + r + 9, cx + w, cy + r); c.stroke();
  }
  c.strokeStyle = '#b98534'; c.lineWidth = 2.6;
  for (const off of [-34, 34]) {
    c.beginPath(); c.moveTo(cx + off, cy - 110); c.quadraticCurveTo(cx + off * 1.45, cy, cx + off, cy + 88); c.stroke();
  }
  box(c, cx - 64, cy - 122, 128, 14, '#c8953d');
  poly(c, [cx - 32, cy - 122, cx, cy - 154, cx + 32, cy - 122], '#c8953d');

  circ(c, cx, cy, 42, null, lit ? 'rgba(255,234,158,0.85)' : 'rgba(196,236,248,0.65)', 3);
  circ(c, cx, cy, 34, '#8b6120', '#2d1c08', 2.4);
  if (mounted || lit) {
    const core = c.createRadialGradient(cx - 6, cy - 6, 3, cx, cy, 24);
    core.addColorStop(0, '#ffffff'); core.addColorStop(0.5, lit ? '#ffd978' : '#b4f0fa'); core.addColorStop(1, lit ? '#e08b28' : '#3a8096');
    circ(c, cx, cy, 24, core);
  } else {
    circ(c, cx, cy, 22, '#182430');
    c.strokeStyle = '#f2c86c'; c.setLineDash([4, 4]);
    c.beginPath(); c.arc(cx, cy, 18, 0, TAU); c.stroke(); c.setLineDash([]);
  }
  c.restore();
}

export function getPlayerScale(state) {
  const r = ROOMS[state.room], { yMin, yMax } = r.walkBounds;
  const t = Math.max(0, Math.min(1, (state.player.y - yMin) / Math.max(1, yMax - yMin)));
  return r.scaleRange.min + t * (r.scaleRange.max - r.scaleRange.min);
}

export function renderRoom(c, state, hoveredHotspotId) {
  const time = state.time, lit = state.flags.beaconLit;

  if (state.room === 'quay') {
    if (!cache.quay) cache.quay = buildQuayStatic();
    c.drawImage(cache.quay, 0, 0);

    c.save();
    for (let i = 0; i < 22; i++) {
      const rx = 240 + ((i * 57) % 740) + Math.sin(time * 1.4 + i) * 10;
      box(c, rx, 310 + (i % 7) * 18, 26 + (i % 3) * 16, 2.5, lit ? 'rgba(255,220,126,0.42)' : 'rgba(244,178,102,0.24)');
    }
    if (lit) {
      paintLightGlow(c, 456, 384, 150, 'rgba(255,210,104,0.42)');
      for (let i = 0; i < 12; i++) {
        const ww = 76 - i * 3 + Math.sin(time * 2.5 + i) * 14;
        box(c, 456 - ww / 2 + Math.sin(time * 1.8 + i) * 8, 368 + i * 7.5, ww, 3, `rgba(255,232,150,${0.56 - i * 0.035})`);
      }
    }
    c.restore();

    drawFerry(c, lit ? 456 : 354, lit ? 366 : 294, lit ? 0.92 : 0.52, lit, time);

    c.save(); c.translate(546, 239);
    c.rotate(Math.sin(time * 9) * state.bellSwing * 0.36 + Math.sin(time * 1.1) * 0.025);
    c.fillStyle = grad(c, -16, 0, 18, 42, [[0, '#fae091'], [0.5, '#c58f38'], [1, '#684515']]);
    c.strokeStyle = '#2b1b08'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-10, 6); c.quadraticCurveTo(-14, 30, -24, 46); c.lineTo(24, 46); c.quadraticCurveTo(14, 30, 10, 6); c.closePath();
    c.fill(); c.stroke();
    c.strokeStyle = '#b99764'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(0, 46); c.quadraticCurveTo(4, 108, -2, 164); c.stroke();
    c.restore();

    if (lit) {
      const aim = 2.74 + Math.sin(time * 0.65) * 0.06;
      paintLightCone(c, 1148, 66, aim, 0.17, 1120, '255,212,106', 0.44);
      paintLightCone(c, 1148, 66, aim - 0.03, 0.075, 1060, '255,238,176', 0.34);
      paintLightCone(c, 1148, 66, 2.98 + Math.sin(time * 0.65) * 0.05, 0.1, 860, '255,204,98', 0.18);
      paintLightGlow(c, 1148, 66, 175, 'rgba(255,228,144,0.88)');
      circ(c, 1148, 66, 14, '#fff8db');
    }

    const actors = [
      { y: 514, draw: () => drawBarnaby(c, 718, 514, 0.96, state) },
      { y: 492, draw: () => drawPipGull(c, 898, 404, state) },
      { y: state.player.y, draw: () => drawMaren(c, state.player.x, state.player.y, getPlayerScale(state), state.player.facing, state.player.walkPhase, state.player.walking, time, lit ? '#ffe69c' : '#ffbe78') },
    ];
    actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());
    c.fillStyle = '#121820'; c.fillRect(0, 476, 36, 170); c.fillRect(1244, 466, 36, 180);
  } else if (state.room === 'boathouse') {
    if (!cache.boathouse) cache.boathouse = buildBoathouseStatic();
    c.drawImage(cache.boathouse, 0, 0);

    for (const sx of state.flags.spratsTaken ? [260, 348] : [260, 304, 348]) drawSpratBundle(c, sx, 282, Math.sin(time * 1.4 + sx) * 0.035);

    if (!state.flags.oilTaken) {
      c.save(); c.translate(396, 396);
      paintLightGlow(c, 0, -6, 34, 'rgba(255,198,108,0.34)');
      lines(c, [[5, -8, 22, -24]], '#d88848', 3.5);
      poly(c, [-7, -8, 7, -8, 13, 15, -13, 15], grad(c, -12, -8, 12, 16, [[0, '#f3ad6d'], [0.5, '#c46a30'], [1, '#683015']]), '#33190b', 1.6);
      c.restore();
    }

    if (!state.flags.almanacTaken) {
      box(c, 634, 422, 36, 22, '#7b2c25', '#29100d', 1.6);
      box(c, 640, 428, 24, 3, '#f2cc6e');
    }

    drawSable(c, 944, 422, state);

    paintTimberPlanks(c, 822, 412, 286, 118, 5, ['#4c2f1c', '#5b3922', '#3f2616'], 241, false);
    box(c, 822, 412, 286, 118, null, '#1b0f07', 3);
    box(c, 812, 404, 306, 14, '#6f4629', '#1b0f07', 3);
    box(c, 832, 396, 266, 5, '#d7a84e');
    box(c, 860, 397, 68, 10, '#efe2c0');

    c.save(); c.translate(1046, 404);
    c.fillStyle = '#c8943c'; c.strokeStyle = '#38220a'; c.lineWidth = 1.4;
    c.fillRect(-14, -4, 28, 5); c.fillRect(-2.5, -42, 5, 38);
    circ(c, 0, -44, 3.5, '#fae094', '#38220a', 1);
    lines(c, [[-24, -36, 24, -36]], '#e5bc62', 2.4);
    for (const sx of [-22, 22]) {
      lines(c, [[sx, -36, sx - 8, -16], [sx, -36, sx + 8, -16]], '#b98d42', 1);
      c.fillStyle = '#e8c166'; c.beginPath(); c.arc(sx, -16, 9, 0, PI); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();

    drawMaren(c, state.player.x, state.player.y, getPlayerScale(state), state.player.facing, state.player.walkPhase, state.player.walking, time, '#ffd894');

    for (let i = 0; i < 14; i++) {
      circ(c, 800 + ((i * 37) % 280) + Math.sin(time * 0.8 + i) * 14, 174 + ((i * 29) % 220) + Math.cos(time * 0.6 + i) * 10, 1.5, 'rgba(255,224,150,0.38)');
    }
    c.fillStyle = '#f8e6bd';
    c.beginPath(); c.ellipse(944 + Math.cos(time * 2.8) * 32, 174 + Math.sin(time * 5.6) * 10, 3.5, 2, 0.3, 0, TAU); c.fill();
  } else if (state.room === 'lantern') {
    if (!cache.lanternClosed) cache.lanternClosed = buildLanternStatic(false);
    if (!cache.lanternOpen) cache.lanternOpen = buildLanternStatic(true);
    c.drawImage(state.flags.shutterOiled ? cache.lanternOpen : cache.lanternClosed, 0, 0);

    if (state.flags.shutterOiled) drawFerry(c, lit ? 446 : 418, 314, 0.78, lit, time);
    drawFresnelRig(c, state);
    drawMaren(c, state.player.x, state.player.y, getPlayerScale(state), state.player.facing, state.player.walkPhase, state.player.walking, time, lit ? '#ffe69c' : '#a9d2eb');
  }

  for (const d of state.dust) circ(c, d.x, d.y, d.r, `rgba(232,214,184,${d.alpha})`);
  for (const r of state.ripples) {
    c.strokeStyle = `rgba(248,214,128,${r.alpha})`; c.lineWidth = 2;
    c.beginPath(); c.ellipse(r.x, r.y, r.radius, r.radius * 0.42, 0, 0, TAU); c.stroke();
  }

  const roomDef = ROOMS[state.room];
  if (roomDef && state.started && !state.fresnel.open && !state.journalOpen) {
    for (const h of roomDef.hotspots) {
      const isHov = h.id === hoveredHotspotId;
      if (state.showHotspots) {
        const [rx, ry, rw, rh] = h.rect;
        c.save();
        c.strokeStyle = isHov ? 'rgba(255,224,134,0.92)' : 'rgba(245,206,118,0.56)';
        c.lineWidth = isHov ? 2.5 : 1.6;
        c.setLineDash([6, 4]); c.strokeRect(rx, ry, rw, rh); c.setLineDash([]);
        c.font = 'bold 13px Georgia, serif';
        const tw = c.measureText(h.name).width + 16;
        box(c, rx + rw / 2 - tw / 2, ry - 24, tw, 20, 'rgba(15,24,36,0.86)', '#c89c52', 1);
        c.fillStyle = '#f8e6bd'; c.textAlign = 'center'; c.fillText(h.name, rx + rw / 2, ry - 10);
        c.restore();
      } else if (h.glint) {
        const pulse = 0.38 + 0.34 * Math.sin(time * 2.4 + h.glint[0] * 0.03);
        drawGlintStar(c, h.glint[0], h.glint[1], isHov ? 9.5 : 5.8, isHov ? 0.95 : pulse);
      }
    }
  }
}
