// Expressive, rim-lit maritime gouache characters: Maren Sol, Barnaby Vane, Pip the Gull, and Sable.

import { circ, paintLightGlow } from './art-helpers.js';

export function drawMaren(ctx, x, y, scale, facing, walkPhase, walking, time, warmRim = '#ffcf86') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  const stride = walking ? Math.sin(walkPhase) : 0;
  const bob = walking ? Math.abs(Math.cos(walkPhase)) * 3.5 : Math.sin(time * 2.1) * 1.1;
  const sway = walking ? Math.sin(walkPhase) * 0.06 : Math.sin(time * 1.3) * 0.012;

  // Grounded multi-layer soft dock shadow
  ctx.fillStyle = 'rgba(6,11,18,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 3, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(6,11,18,0.46)';
  ctx.beginPath(); ctx.ellipse(0, 2, 23, 6.5, 0, 0, Math.PI * 2); ctx.fill();

  ctx.translate(0, -bob);

  // Dark navy boots
  ctx.fillStyle = '#182330'; ctx.strokeStyle = '#0c1118'; ctx.lineWidth = 1.6;
  for (const fx of [-7 + stride * 12, 7 - stride * 12]) {
    ctx.beginPath();
    ctx.moveTo(fx - 5, -24); ctx.lineTo(fx + 5, -24); ctx.lineTo(fx + 8, -2);
    ctx.quadraticCurveTo(fx + 11, 2, fx + 2, 2); ctx.lineTo(fx - 6, 2); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Navy wool skirt/trousers under cape
  ctx.fillStyle = '#1e3044';
  ctx.beginPath(); ctx.moveTo(-16, -64); ctx.lineTo(15, -64); ctx.lineTo(19, -20); ctx.lineTo(-19, -20); ctx.closePath(); ctx.fill();

  // Iconic flared burnt-terracotta raincape with warm rim-light
  ctx.save();
  ctx.rotate(sway);
  const cape = ctx.createLinearGradient(-28, -110, 26, -34);
  cape.addColorStop(0, '#dd6b40'); cape.addColorStop(0.55, '#b84927'); cape.addColorStop(1, '#792b16');
  ctx.fillStyle = cape; ctx.strokeStyle = '#3b150c'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -108); ctx.lineTo(12, -108);
  ctx.quadraticCurveTo(26, -84, 34, -40); ctx.quadraticCurveTo(6, -32, -32, -41);
  ctx.quadraticCurveTo(-24, -84, -12, -108); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Warm rim-light sweeping down terracotta raincape leading & trailing edges
  ctx.strokeStyle = warmRim; ctx.globalAlpha = 0.68; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(11, -106); ctx.quadraticCurveTo(25, -82, 32, -42); ctx.stroke();
  ctx.globalAlpha = 0.28; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-11, -104); ctx.quadraticCurveTo(-22, -80, -29, -43); ctx.stroke();
  ctx.globalAlpha = 1;

  // Shoulder mantle
  ctx.fillStyle = '#c85530'; ctx.strokeStyle = '#471a0e'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-15, -108); ctx.lineTo(15, -108);
  ctx.quadraticCurveTo(24, -92, 23, -82); ctx.quadraticCurveTo(0, -76, -24, -82);
  ctx.quadraticCurveTo(-22, -94, -15, -108); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Crisp turned-up navy coat collar with subtle cream lapel highlight
  ctx.fillStyle = '#1b2d3f'; ctx.strokeStyle = '#0d1722'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-12, -113); ctx.lineTo(13, -114); ctx.lineTo(15, -104);
  ctx.lineTo(4, -100); ctx.lineTo(-13, -105); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = warmRim; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(2, -113); ctx.lineTo(13, -114); ctx.lineTo(14, -105); ctx.stroke();
  ctx.globalAlpha = 1;

  // Brass clasp & Inspector's Satchel
  circ(ctx, 6, -100, 3.6, '#f2ca70', '#5a3b10', 1);
  ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-10, -104); ctx.lineTo(12, -62); ctx.stroke();
  ctx.fillStyle = '#7c4c26'; ctx.strokeStyle = '#2d1a0b'; ctx.lineWidth = 1.6;
  ctx.fillRect(6, -66, 17, 15); ctx.strokeRect(6, -66, 17, 15);
  ctx.fillStyle = '#f0c86d'; ctx.fillRect(12, -60, 5, 4);
  ctx.restore();

  // Head & expressive profile
  ctx.fillStyle = '#e7bfa0'; ctx.strokeStyle = '#4d2c1e'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(2, -122, 10.5, 12.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  circ(ctx, -8, -121, 6.5, '#3b241d');
  const blink = (time % 4.6) > 4.48;
  ctx.fillStyle = '#1b1d24';
  if (blink) ctx.fillRect(5, -123, 4, 1.3);
  else circ(ctx, 7.2, -123, 1.7, '#1b1d24');

  // Wide-brimmed tilted oilskin hat with warm rim-light along brim
  ctx.save();
  ctx.translate(1, -132); ctx.rotate(-0.08);
  ctx.fillStyle = '#1d2b38'; ctx.strokeStyle = '#0d141c'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(0, 2, 26, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a3d4e';
  ctx.beginPath(); ctx.moveTo(-13, 1); ctx.quadraticCurveTo(-11, -16, 1, -16); ctx.quadraticCurveTo(13, -15, 13, 1); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Warm rim-light along oilskin hat brim & crown
  ctx.strokeStyle = warmRim; ctx.globalAlpha = 0.72; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(0, 1.4, 25, 5.5, 0, -Math.PI * 0.15, Math.PI * 0.25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -15.5); ctx.quadraticCurveTo(12, -14, 12.5, 0); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f2be59'; ctx.fillRect(-12.5, -3.5, 25, 3.6);
  circ(ctx, 7, -2, 2, '#fff0bc');
  ctx.restore();
  ctx.restore();
}

export function drawBarnaby(ctx, x, y, scale, state) {
  const time = state.time;
  const mood = state.flags.beaconLit ? 'happy' : state.memory.fedPip ? 'warm' : 'grumpy';
  const breath = Math.sin(time * 1.7 + 1) * 1.4;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft grounded dock shadow
  ctx.fillStyle = 'rgba(6,11,18,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 3, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(6,11,18,0.46)';
  ctx.beginPath(); ctx.ellipse(0, 3, 27, 7, 0, 0, Math.PI * 2); ctx.fill();

  ctx.translate(0, -breath);

  // Sturdy sea-boots
  ctx.fillStyle = '#161c24';
  ctx.fillRect(-15, -36, 11, 37); ctx.fillRect(5, -36, 11, 37);

  // Broad-shouldered navy peacoat + lapel
  const coat = ctx.createLinearGradient(-24, -108, 24, -34);
  coat.addColorStop(0, '#2c445c'); coat.addColorStop(1, '#142232');
  ctx.fillStyle = coat; ctx.strokeStyle = '#0a121b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-22, -106); ctx.lineTo(22, -106); ctx.lineTo(26, -34); ctx.lineTo(-26, -34); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Cream knit sweater collar & crisp golden double-breasted peacoat buttons
  ctx.fillStyle = '#dfd5c0'; ctx.fillRect(-9, -108, 18, 16);
  ctx.strokeStyle = '#101d2b'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, -92); ctx.lineTo(0, -35); ctx.stroke();
  for (const by of [-86, -71, -56, -42]) {
    for (const bx of [-9, 9]) {
      circ(ctx, bx, by, 2.7, '#f0c965', '#47310e', 1);
      circ(ctx, bx - 0.7, by - 0.7, 0.9, '#fff4cf');
    }
  }

  // Posture shifts with memory
  ctx.strokeStyle = '#203347'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'happy') { ctx.moveTo(-20, -96); ctx.lineTo(-28, -126); }
  else if (mood === 'warm') { ctx.moveTo(-20, -96); ctx.lineTo(-28, -72); ctx.lineTo(-16, -64); }
  else { ctx.moveTo(-21, -92); ctx.lineTo(14, -76); }
  ctx.stroke();

  // Head + silver muttonchops & mustache
  ctx.fillStyle = '#dfa988';
  ctx.beginPath(); ctx.ellipse(0, -122, 13, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e5e9ef';
  for (const [ox, oy, rx, ry, rot] of [[-11, -118, 6, 8.5, 0.2], [11, -118, 6, 8.5, -0.2], [-4, -115, 6, 3.2, -0.1], [4, -115, 6, 3.2, 0.1]]) {
    ctx.beginPath(); ctx.ellipse(ox, oy, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
  }
  circ(ctx, -5, -124, 1.8, '#1b2029'); circ(ctx, 2.5, -124, 1.8, '#1b2029');

  // Detailed harbormaster cap + glossy visor peak
  ctx.fillStyle = '#18293a'; ctx.strokeStyle = '#0c151f'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(0, -135, 18.5, 9.5, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e9c367'; ctx.fillRect(-14, -137.5, 28, 3);
  circ(ctx, -3, -140, 2.2, '#f8dc86');
  // Lacquered visor projecting forward with crisp sheen
  ctx.fillStyle = '#0a121b';
  ctx.beginPath();
  ctx.moveTo(-24, -131); ctx.quadraticCurveTo(-12, -137, 13, -134);
  ctx.quadraticCurveTo(-4, -128, -24, -131); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(204,228,248,0.45)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-20, -132); ctx.quadraticCurveTo(-10, -135, 2, -134); ctx.stroke();

  // Briar pipe with warm glowing ember & curling smoke wisps
  ctx.strokeStyle = '#63331a'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-8, -114); ctx.quadraticCurveTo(-20, -111, -24, -117); ctx.stroke();
  ctx.fillStyle = '#824322'; ctx.strokeStyle = '#331708'; ctx.lineWidth = 1.2;
  ctx.fillRect(-26.5, -122.5, 5.5, 6.5); ctx.strokeRect(-26.5, -122.5, 5.5, 6.5);
  const emberPulse = 0.72 + 0.28 * Math.sin(time * 5.2);
  paintLightGlow(ctx, -23.8, -122.5, 12, `rgba(255,126,38,${0.52 * emberPulse})`);
  circ(ctx, -23.8, -122.5, 2.2, '#ff8e36');
  circ(ctx, -23.8, -122.8, 1.1, '#ffe49c');

  // Subtle curling smoke wisps
  ctx.strokeStyle = 'rgba(232,240,248,0.34)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const p = (time * 0.38 + i * 0.33) % 1;
    const sx = -24 - p * 10 + Math.sin(time * 1.6 + i * 2) * 4;
    const sy = -126 - p * 34;
    ctx.globalAlpha = (1 - p) * 0.42;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 5);
    ctx.bezierCurveTo(sx - 5, sy, sx + 5, sy - 6, sx - 2, sy - 11);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawPipGull(ctx, x, y, state) {
  const time = state.time, fed = state.flags.pipFed;
  const gx = fed ? x + 26 : x, gy = fed ? y + 8 : y;
  const bob = Math.sin(time * (fed ? 4.5 : 2.3)) * (fed ? 2.2 : 1.0);

  ctx.save();
  ctx.translate(gx, gy + bob);

  if (!fed) {
    paintLightGlow(ctx, 2, 12, 22, 'rgba(255,222,130,0.55)');
    circ(ctx, 3, 13, 8.5, '#e8ba58', '#47300e', 1.6);
    circ(ctx, 3, 13, 5.5, '#aee9f5');
  } else {
    ctx.fillStyle = '#c9d7e0'; ctx.strokeStyle = '#5c4128'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(-20, 14, 11, 3.8, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  ctx.strokeStyle = '#e5a438'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-4, 12); ctx.moveTo(4, 0); ctx.lineTo(4, 12); ctx.stroke();
  ctx.fillStyle = '#d1342f'; ctx.fillRect(2, 5, 4.5, 3);

  ctx.fillStyle = '#f2efe8'; ctx.strokeStyle = '#2d3944'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(0, -4, 18, 11, -0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#73889a';
  ctx.beginPath(); ctx.ellipse(4, -5, 13, 7, -0.1, 0, Math.PI * 2); ctx.fill();

  const headY = fed ? -12 + Math.abs(Math.sin(time * 5)) * 6 : -17;
  circ(ctx, -11, headY, 8.5, '#f7f5f0', '#2d3944', 1.6);
  ctx.fillStyle = '#f2b830';
  ctx.beginPath(); ctx.moveTo(-18, headY - 1); ctx.lineTo(-29, headY + 2); ctx.lineTo(-18, headY + 4); ctx.closePath();
  ctx.fill(); ctx.stroke();
  circ(ctx, -13.5, headY - 1.5, 1.7, '#181c20');
  ctx.restore();
}

export function drawSable(ctx, x, y, state) {
  const time = state.time;
  const warm = state.memory.spokePolitely || state.memory.fedPip || state.flags.beaconLit;
  const tick = Math.floor(time * 2) % 2;
  const nod = Math.sin(time * 1.9) * 1.8;

  ctx.save();
  ctx.translate(x, y);
  paintLightGlow(ctx, 0, -64, 96, 'rgba(255,198,108,0.26)');

  // Verdigris copper torso
  const torso = ctx.createLinearGradient(-34, -82, 34, 8);
  torso.addColorStop(0, '#5a948a'); torso.addColorStop(0.55, '#35665e'); torso.addColorStop(1, '#1d3c39');
  ctx.fillStyle = torso; ctx.strokeStyle = '#142322'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-26, -78); ctx.lineTo(26, -78); ctx.lineTo(36, 12); ctx.lineTo(-36, 12); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Ticking brass pendulum gauge recessed into torso
  ctx.fillStyle = '#b9853b'; ctx.strokeStyle = '#2d1c0c'; ctx.lineWidth = 1.6;
  ctx.fillRect(-18, -68, 36, 40); ctx.strokeRect(-18, -68, 36, 40);
  // Dark arched pendulum window + engraved tick marks
  ctx.fillStyle = '#1c140c';
  ctx.beginPath(); ctx.arc(0, -52, 13, Math.PI, Math.PI * 2); ctx.lineTo(13, -32); ctx.lineTo(-13, -32); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d9b162'; ctx.lineWidth = 1;
  for (let i = -3; i <= 3; i++) {
    const a = Math.PI / 2 + i * 0.22;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 10, -56 + Math.sin(a) * 16);
    ctx.lineTo(Math.cos(a) * 12, -56 + Math.sin(a) * 19);
    ctx.stroke();
  }
  // Swinging brass pendulum arm & bob
  const pend = Math.sin(time * 3.1) * 0.42;
  ctx.save(); ctx.translate(0, -58); ctx.rotate(pend);
  ctx.strokeStyle = '#f5d278'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 18); ctx.stroke();
  circ(ctx, 0, 19, 3.8, '#ffe28d', '#5c3c12', 1);
  ctx.restore();
  // Corner rivets on chest plate
  for (const [rx, ry] of [[-14, -64], [14, -64], [-14, -32], [14, -32]]) circ(ctx, rx, ry, 1.4, '#f5d994', '#38220b', 0.6);

  // Articulated brass arm + feather quill
  ctx.strokeStyle = '#c89242'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-26, -68); ctx.lineTo(-48, -32); ctx.lineTo(-36, -6 + Math.sin(time * 3.4) * 2); ctx.stroke();
  ctx.strokeStyle = '#f5ebd6'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-36, -6); ctx.lineTo(-52, -24); ctx.stroke();

  // Neck pistons
  ctx.fillStyle = '#d3a24e'; ctx.fillRect(-10, -94, 20, 16);

  // Riveted vintage copper dome head
  ctx.save();
  ctx.translate(0, -110 + nod);
  const head = ctx.createLinearGradient(-26, -24, 26, 20);
  head.addColorStop(0, '#f3b97a'); head.addColorStop(0.5, '#c27138'); head.addColorStop(1, '#5e3116');
  ctx.fillStyle = head; ctx.strokeStyle = '#2b160b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 26, Math.PI, Math.PI * 2);
  ctx.lineTo(26, 16); ctx.quadraticCurveTo(0, 24, -26, 16); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Copper seam band & vintage rivets across dome crown
  ctx.strokeStyle = 'rgba(62,30,14,0.55)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-25, -4); ctx.quadraticCurveTo(0, -11, 25, -4); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + 0.25 + i * 0.44;
    circ(ctx, Math.cos(a) * 21.5, Math.sin(a) * 21.5, 1.8, '#fae09e', '#3d200d', 0.8);
  }
  for (const rx of [-20, -10, 0, 10, 20]) circ(ctx, rx, 14, 1.5, '#f2cc80', '#3d200d', 0.7);

  // Verdigris crest & steam puff
  ctx.fillStyle = '#57988d'; ctx.fillRect(-4, -34, 8, 10); ctx.strokeRect(-4, -34, 8, 10);
  if (warm) {
    const p = (time * 0.7) % 1;
    circ(ctx, 0, -38 - p * 18, 3 + p * 5, `rgba(255,244,220,${(1 - p) * 0.45})`);
  }

  // Twin glowing amber dial-eyes with radial aura & ticking hands
  for (const dx of [-10, 10]) {
    paintLightGlow(ctx, dx, 3, 15, warm ? 'rgba(255,222,118,0.55)' : 'rgba(244,178,72,0.42)');
    circ(ctx, dx, 3, 8.2, '#1f150c');
    circ(ctx, dx, 3, 5.9, warm ? '#ffe38c' : '#f0aa43');
    const a = (warm ? -0.4 : -1.1) + tick * 0.25;
    ctx.strokeStyle = '#1f150c'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(dx, 3); ctx.lineTo(dx + Math.cos(a) * 4.8, 3 + Math.sin(a) * 4.8); ctx.stroke();
  }
  circ(ctx, -10, 3, 10, null, '#fae193', 1.8);
  ctx.restore();
  ctx.restore();
}
