// Painterly maritime gouache primitives, deterministic PRNG, handcrafted item icons, and character portraits.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createOffscreen(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  return c;
}

export function circ(ctx, x, y, r, fill, stroke, lw = 1.5) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function paintPaperGrain(ctx, w, h, seed = 101, alpha = 0.05) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < 1600; i++) {
    const r = 0.6 + rand() * 1.8;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,244,224,${alpha})` : `rgba(14,22,34,${alpha * 1.15})`;
    ctx.fillRect(rand() * w, rand() * h, r, r);
  }
  ctx.restore();
}

// Layered curved brushstroke clouds (replaces flat ellipses with painterly ribbons)
export function paintCloudBank(ctx, x, y, w, h, topCol, litCol, seed = 21) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const cx = x + (i / 6.5) * w + (rand() - 0.5) * 40;
    const cy = y + (rand() - 0.5) * h;
    const rw = 64 + rand() * 96, rh = 14 + rand() * 20;
    ctx.globalAlpha = 0.42 + rand() * 0.25;
    ctx.fillStyle = topCol;
    ctx.beginPath();
    ctx.moveTo(cx - rw, cy + rh * 0.35);
    ctx.bezierCurveTo(cx - rw * 0.6, cy - rh, cx - rw * 0.1, cy - rh * 1.15, cx + rw * 0.22, cy - rh * 0.55);
    ctx.bezierCurveTo(cx + rw * 0.6, cy - rh * 0.9, cx + rw * 0.95, cy - rh * 0.1, cx + rw, cy + rh * 0.35);
    ctx.quadraticCurveTo(cx, cy + rh * 0.65, cx - rw, cy + rh * 0.35);
    ctx.fill();
    // Sunlit warm cloud belly brushstroke
    ctx.globalAlpha = 0.36 + rand() * 0.22;
    ctx.fillStyle = litCol;
    ctx.beginPath();
    ctx.moveTo(cx - rw * 0.85, cy + rh * 0.22);
    ctx.quadraticCurveTo(cx, cy + rh * 0.72, cx + rw * 0.88, cy + rh * 0.22);
    ctx.quadraticCurveTo(cx, cy + rh * 0.3, cx - rw * 0.85, cy + rh * 0.22);
    ctx.fill();
  }
  ctx.restore();
}

// Painterly tapered sea-wave strokes
export function paintWaveStrokes(ctx, x, y, w, h, colors, count, seed = 93, alpha = 0.32) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const wx = x + rand() * w, wy = y + rand() * h;
    const t = (wy - y) / Math.max(1, h);
    const len = 18 + t * 52 + rand() * 26;
    ctx.strokeStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = alpha * (0.45 + rand() * 0.55);
    ctx.lineWidth = 1.2 + t * 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + len * 0.5, wy - 1.5 - rand() * 2, wx + len, wy);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintTimberPlanks(ctx, x, y, w, h, count, palette, seed = 7, vertical = false) {
  const rand = mulberry32(seed);
  ctx.save();
  const step = (vertical ? w : h) / count;
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = palette[i % palette.length];
    if (vertical) ctx.fillRect(x + i * step, y, step + 0.5, h);
    else ctx.fillRect(x, y + i * step, w, step + 0.5);
    ctx.strokeStyle = 'rgba(20,12,6,0.16)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 2; g++) {
      ctx.beginPath();
      if (vertical) {
        const gx = x + i * step + (0.25 + rand() * 0.5) * step;
        ctx.moveTo(gx, y);
        ctx.bezierCurveTo(gx + (rand() - 0.5) * 5, y + h * 0.35, gx + (rand() - 0.5) * 5, y + h * 0.7, gx, y + h);
      } else {
        const gy = y + i * step + (0.25 + rand() * 0.5) * step;
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(x + w * 0.35, gy + (rand() - 0.5) * 3.5, x + w * 0.7, gy + (rand() - 0.5) * 3.5, x + w, gy);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(15,10,8,0.45)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    if (vertical) { ctx.moveTo(x + i * step, y); ctx.lineTo(x + i * step, y + h); }
    else { ctx.moveTo(x, y + i * step); ctx.lineTo(x + w, y + i * step); }
    ctx.stroke();
  }
  ctx.restore();
}

export function paintStoneMasonry(ctx, x, y, w, h, rows, cols, palette, seed = 31) {
  const rand = mulberry32(seed);
  ctx.save();
  const rh = h / rows, cw = w / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.45);
    for (let c = -1; c <= cols; c++) {
      const bx = x + c * cw + off, by = y + r * rh, bw = cw - 2, bh = rh - 2;
      if (bx + bw < x || bx > x + w) continue;
      const sx = Math.max(x, bx), sw = Math.min(bx + bw, x + w) - sx;
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.fillRect(sx, by, sw, bh);
      ctx.fillStyle = 'rgba(255,224,178,0.08)';
      ctx.fillRect(sx, by, sw, 2);
      ctx.strokeStyle = 'rgba(12,18,26,0.42)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(sx, by, sw, bh);
    }
  }
  ctx.restore();
}

export function paintLightGlow(ctx, x, y, radius, innerColor, outerColor = 'rgba(255,196,98,0)') {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 2, x, y, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.45, innerColor.replace(/[\d.]+\)$/, (m) => `${Math.max(0.08, parseFloat(m) * 0.42)})`));
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintLightCone(ctx, x, y, angle, spread, len, colorRgb, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, `rgba(${colorRgb},${alpha})`);
  g.addColorStop(0.55, `rgba(${colorRgb},${alpha * 0.42})`);
  g.addColorStop(1, `rgba(${colorRgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(len, -Math.tan(spread) * len);
  ctx.lineTo(len, Math.tan(spread) * len);
  ctx.lineTo(0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawGlintStar(ctx, x, y, radius, alpha = 0.85) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  paintLightGlow(ctx, 0, 0, radius * 2.1, 'rgba(255,224,146,0.52)');
  ctx.fillStyle = '#fff4cf';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, d = i % 2 === 0 ? radius : radius * 0.28;
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawItemIcon(ctx, itemId, cx, cy, size = 44) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 44, size / 44);

  if (itemId === 'sprats') {
    ctx.strokeStyle = '#9b7b4d'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-12, -16); ctx.quadraticCurveTo(0, -24, 12, -14); ctx.stroke();
    for (const [fx, fy, rot, c1, c2] of [[-10, 2, -0.24, '#c8d6df', '#9a7144'], [1, 4, 0.04, '#dde7ee', '#b38249'], [11, 2, 0.28, '#b8c8d4', '#8a6239']]) {
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot);
      const g = ctx.createLinearGradient(-5, -14, 5, 12);
      g.addColorStop(0, c2); g.addColorStop(0.5, c1); g.addColorStop(1, '#5d7485');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -14); ctx.quadraticCurveTo(7, -2, 3, 10); ctx.lineTo(7, 17); ctx.lineTo(0, 13);
      ctx.lineTo(-7, 17); ctx.lineTo(-3, 10); ctx.quadraticCurveTo(-7, -2, 0, -14); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = '#2d231a'; ctx.lineWidth = 1.3; ctx.stroke();
      circ(ctx, 1.5, -8, 1.3, '#1b1d20');
      ctx.restore();
    }
    ctx.fillStyle = '#c49d62'; ctx.fillRect(-5, -15, 10, 3.5);
  } else if (itemId === 'oil_can') {
    ctx.strokeStyle = '#a85a2b'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(-11, 6, 8, Math.PI * 0.45, Math.PI * 1.55); ctx.stroke();
    ctx.strokeStyle = '#d98a4a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(19, -17); ctx.stroke();
    ctx.strokeStyle = '#472512'; ctx.lineWidth = 1.2; ctx.stroke();
    circ(ctx, 21, -14, 2.7, '#f8cf63');
    const g = ctx.createLinearGradient(-12, -4, 12, 16);
    g.addColorStop(0, '#f2a868'); g.addColorStop(0.45, '#c96f34'); g.addColorStop(1, '#6f3518');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-7, -4); ctx.lineTo(7, -4); ctx.lineTo(13, 15);
    ctx.quadraticCurveTo(0, 19, -13, 15); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#381c0d'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#e5be6a'; ctx.fillRect(-5, -8, 10, 4.5); ctx.strokeRect(-5, -8, 10, 4.5);
    ctx.strokeStyle = 'rgba(255,244,214,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-8, 12); ctx.stroke();
  } else if (itemId === 'loupe') {
    ctx.save(); ctx.rotate(-0.45);
    ctx.fillStyle = '#9c7432'; ctx.strokeStyle = '#36260d'; ctx.lineWidth = 1.4;
    roundRectPath(ctx, -4, 10, 8, 14, 3); ctx.fill(); ctx.stroke();
    ctx.restore();
    const rim = ctx.createLinearGradient(-15, -15, 15, 15);
    rim.addColorStop(0, '#fae094'); rim.addColorStop(0.5, '#c8943c'); rim.addColorStop(1, '#6c4916');
    circ(ctx, -2, -3, 15, rim, '#2d1e0a', 1.6);
    const lens = ctx.createRadialGradient(-6, -8, 2, -2, -3, 11);
    lens.addColorStop(0, '#ffffff'); lens.addColorStop(0.35, '#b8eef6'); lens.addColorStop(0.8, '#4e9cb0'); lens.addColorStop(1, '#224c63');
    circ(ctx, -2, -3, 10.6, lens, '#4f3512', 1.2);
    ctx.strokeStyle = '#fff9df'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-7, -8); ctx.lineTo(-3, -8); ctx.moveTo(-5, -10); ctx.lineTo(-5, -6); ctx.stroke();
  } else if (itemId === 'almanac') {
    ctx.fillStyle = '#6d2a24'; ctx.strokeStyle = '#261110'; ctx.lineWidth = 1.6;
    roundRectPath(ctx, -14, -17, 28, 34, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#efe2c2'; ctx.fillRect(10, -14, 4, 28);
    ctx.fillStyle = '#8d3a30'; ctx.fillRect(-13, -16, 5, 32);
    ctx.strokeStyle = '#e8c16a'; ctx.lineWidth = 1.2; ctx.strokeRect(-7, -12, 16, 24);
    ctx.fillStyle = '#f5d47d';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, rad = i % 2 === 0 ? 7.5 : 2.6;
      ctx[i ? 'lineTo' : 'moveTo'](1 + Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d4a348';
    ctx.beginPath(); ctx.moveTo(4, 17); ctx.lineTo(8, 17); ctx.lineTo(8, 22); ctx.lineTo(6, 20); ctx.lineTo(4, 22); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawPortrait(ctx, id, cx, cy, r = 38, mood = 'neutral') {
  ctx.save();
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, '#f0cc7b'); rim.addColorStop(0.5, '#a67a34'); rim.addColorStop(1, '#543914');
  circ(ctx, cx, cy, r + 4, rim);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();

  const bg = ctx.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, r * 1.1);
  const pal = id === 'sable' ? ['#5a4326', '#1d1610'] : id === 'barnaby' ? ['#3a5568', '#162432'] : ['#466173', '#172534'];
  bg.addColorStop(0, pal[0]); bg.addColorStop(1, pal[1]);
  ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  if (id === 'maren') {
    ctx.fillStyle = '#b94e2c'; ctx.beginPath(); ctx.ellipse(cx, cy + 32, 32, 20, 0, Math.PI, Math.PI * 2); ctx.fill();
    // Crisp coat collar & warm rim
    ctx.fillStyle = '#1e3044';
    ctx.beginPath(); ctx.moveTo(cx - 12, cy + 16); ctx.lineTo(cx, cy + 25); ctx.lineTo(cx + 12, cy + 16); ctx.lineTo(cx + 16, cy + 24); ctx.lineTo(cx - 16, cy + 24); ctx.closePath(); ctx.fill();
    circ(ctx, cx, cy + 21, 3.6, '#efc66d');
    ctx.fillStyle = '#e7bfa0'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, 13, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b241d'; circ(ctx, cx - 8, cy + 2, 7, '#3b241d'); circ(ctx, cx + 8, cy + 2, 7, '#3b241d');
    ctx.fillStyle = '#22313f'; ctx.beginPath(); ctx.ellipse(cx, cy - 8, 28, 7, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,212,138,0.6)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(cx, cy - 8.5, 27, 6.2, -0.1, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2c4152'; ctx.beginPath(); ctx.moveTo(cx - 14, cy - 8); ctx.quadraticCurveTo(cx - 12, cy - 26, cx + 1, cy - 26); ctx.quadraticCurveTo(cx + 14, cy - 25, cx + 15, cy - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2be59'; ctx.fillRect(cx - 12, cy - 13, 24, 3.2);
    circ(ctx, cx - 4.5, cy + 2, 1.7, '#1b1d24'); circ(ctx, cx + 5, cy + 2, 1.7, '#1b1d24');
    ctx.strokeStyle = '#6c3e32'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx + 0.5, cy + 8.5, 4, 0.15, Math.PI - 0.25); ctx.stroke();
  } else if (id === 'barnaby') {
    ctx.fillStyle = '#1e3044'; ctx.beginPath(); ctx.ellipse(cx, cy + 34, 34, 22, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d4cbb8'; ctx.fillRect(cx - 9, cy + 16, 18, 16);
    circ(ctx, cx - 14, cy + 26, 2.2, '#f0ca6b'); circ(ctx, cx + 14, cy + 26, 2.2, '#f0ca6b');
    ctx.fillStyle = '#dfb090'; ctx.beginPath(); ctx.ellipse(cx, cy + 3, 15, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e4e7ec';
    for (const [ox, oy, rx, ry, rot] of [[-13, 7, 7, 10, 0.2], [13, 7, 7, 10, -0.2], [-4, 10, 6.5, 3.5, -0.15], [4, 10, 6.5, 3.5, 0.15]]) {
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#1b2b3b'; ctx.beginPath(); ctx.ellipse(cx, cy - 12, 20, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0d1620'; ctx.beginPath(); ctx.ellipse(cx + 3, cy - 10, 21, 5, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(210,232,250,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(cx + 5, cy - 10.5, 16, 2.5, 0.08, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = '#e5be63'; ctx.fillRect(cx - 13, cy - 14, 26, 2.8);
    circ(ctx, cx - 5, cy + 1, 1.8, '#1b2029'); circ(ctx, cx + 5, cy + 1, 1.8, '#1b2029');
    ctx.strokeStyle = '#dde2e8'; ctx.lineWidth = 2.4; ctx.beginPath();
    const by = mood === 'grumpy' ? [-4, -2] : [-3, -4.5];
    ctx.moveTo(cx - 9, cy + by[0]); ctx.lineTo(cx - 2, cy + by[1]);
    ctx.moveTo(cx + 9, cy + by[0]); ctx.lineTo(cx + 2, cy + by[1]); ctx.stroke();
    ctx.strokeStyle = '#5c311b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 6, cy + 12); ctx.quadraticCurveTo(cx + 18, cy + 15, cx + 22, cy + 8); ctx.stroke();
    ctx.fillStyle = '#7c4123'; ctx.fillRect(cx + 19, cy + 3, 6, 7);
    circ(ctx, cx + 22, cy + 3, 2.2, '#ff7b29');
  } else if (id === 'sable') {
    ctx.fillStyle = '#3b6d66'; ctx.beginPath(); ctx.ellipse(cx, cy + 34, 30, 20, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c89948'; ctx.fillRect(cx - 9, cy + 14, 18, 8);
    const dome = ctx.createLinearGradient(cx - 18, cy - 18, cx + 18, cy + 14);
    dome.addColorStop(0, '#f0b878'); dome.addColorStop(0.5, '#c4763c'); dome.addColorStop(1, '#5c3118');
    ctx.fillStyle = dome; ctx.beginPath(); ctx.arc(cx, cy - 2, 18, Math.PI, Math.PI * 2);
    ctx.lineTo(cx + 18, cy + 11); ctx.quadraticCurveTo(cx, cy + 18, cx - 18, cy + 11); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = '#311a0d'; ctx.lineWidth = 1.6; ctx.stroke();
    // Vintage copper dome rivets
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + 0.35 + i * 0.61;
      circ(ctx, cx + Math.cos(a) * 14.5, cy - 2 + Math.sin(a) * 14.5, 1.3, '#f7d894', '#40220e', 0.6);
    }
    ctx.fillStyle = '#53948a'; ctx.fillRect(cx - 3, cy - 23, 6, 7);
    for (const dx of [-7, 7]) {
      paintLightGlow(ctx, cx + dx, cy + 1, 11, 'rgba(255,204,96,0.45)');
      circ(ctx, cx + dx, cy + 1, 6.2, '#24180d');
      circ(ctx, cx + dx, cy + 1, 4.5, mood === 'warm' ? '#ffe084' : '#f2b149');
      ctx.strokeStyle = '#24180d'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(cx + dx, cy + 1); ctx.lineTo(cx + dx + (mood === 'warm' ? 2.5 : 0), cy - 2.5); ctx.stroke();
    }
    circ(ctx, cx + 7, cy + 1, 7.6, null, '#f8dc8d', 1.5);
  }
  ctx.restore();
  circ(ctx, cx, cy, r, null, '#30200b', 1.5);
}
