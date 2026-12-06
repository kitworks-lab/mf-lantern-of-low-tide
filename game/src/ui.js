// Maritime storybook Canvas UI, shared hitboxes, Fresnel dial, Journal, and verb cursor.

import { circ, drawItemIcon, drawPortrait, paintLightGlow, roundRectPath } from './art-helpers.js';
import { CLUES, ITEMS, ROOMS } from './story.js';

const W = 1280, H = 720, TAU = Math.PI * 2;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
const CLUE_ORDER = ['pip_trade', 'fathom_iv', 'horn_ii', 'amber_filter', 'shutter_oil', 'loupe_lens'];
const ft = (sz, mod = '') => `${mod}${sz}px Georgia, serif`;

export function wrapText(c, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (c.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function getDialogueBox(state) {
  if (state.fresnel.open) return { x: 22, y: 52, w: 730 };
  if (state.victoryOpen) return { x: 280, y: 114, w: 712 };
  if (state.room === 'boathouse' && state.dialogue.npc === 'sable') return { x: 46, y: 52, w: 786 };
  return { x: 156, y: 52, w: 968 };
}

export function getUiHitboxes(state) {
  const boxes = {
    topButtons: [
      { id: 'btn_journal', x: 926, y: 7, w: 122, h: 28, label: `Journal (${state.clues.length})` },
      { id: 'btn_hotspots', x: 1056, y: 7, w: 112, h: 28, label: 'Hotspots' },
      { id: 'btn_mute', x: 1176, y: 7, w: 88, h: 28, label: state.muted ? 'Muted' : 'Sound' },
    ],
    inventorySlots: Array.from({ length: 6 }, (_, i) => ({ id: `inv_${i}`, index: i, x: 242 + i * 134, y: 639, w: 124, h: 72 })),
    choices: [],
    fresnel: null,
    journalClose: state.journalOpen ? { id: 'btn_journal_close', x: 984, y: 78, w: 32, h: 30 } : null,
    victoryButtons: state.victoryOpen ? [
      { id: 'btn_explore', x: 794, y: 63, w: 84, h: 30, label: 'Explore' },
      { id: 'btn_replay', x: 886, y: 63, w: 84, h: 30, label: 'Replay' },
    ] : [],
    dialogueRect: null,
  };

  if (state.dialogue.active) {
    const base = getDialogueBox(state);
    const estLines = Math.max(2, Math.min(4, Math.ceil((state.dialogue.fullText.length * 8.5) / Math.max(120, base.w - 130))));
    const choices = state.dialogue.choices || [];
    const textH = estLines * 22, gap = choices.length ? 8 : 0;
    boxes.dialogueRect = { x: base.x, y: base.y, w: base.w, h: Math.max(100, 42 + textH + gap + choices.length * 32 + 12) };
    const sy = base.y + 42 + textH + gap;
    choices.forEach((choice, i) => boxes.choices.push({ id: `choice_${i}`, index: i, choice, x: base.x + 108, y: sy + i * 32, w: base.w - 126, h: 27 }));
  }

  if (state.fresnel.open) {
    const px = 768, py = 54, pw = 488, ph = 564;
    boxes.fresnel = {
      panel: { x: px, y: py, w: pw, h: ph },
      close: { id: 'btn_fresnel_close', x: px + pw - 42, y: py + 12, w: 30, h: 28 },
      fathoms: Array.from({ length: 6 }, (_, i) => ({ id: `fathom_${i + 1}`, value: i + 1, x: px + 24 + i * 74, y: py + 314, w: 66, h: 30 })),
      pulses: Array.from({ length: 3 }, (_, i) => ({ id: `pulse_${i + 1}`, value: i + 1, x: px + 24 + i * 150, y: py + 372, w: 140, h: 30 })),
      filters: ['clear', 'amber', 'red'].map((v, i) => ({ id: `filter_${v}`, value: v, x: px + 24 + i * 150, y: py + 430, w: 140, h: 30 })),
      mount: { id: 'btn_fresnel_mount', x: px + 24, y: py + 506, w: 184, h: 38 },
      engage: { id: 'btn_fresnel_engage', x: px + 220, y: py + 506, w: 244, h: 38 },
    };
  }
  return boxes;
}

function drawFrame(c, x, y, w, h, r, top, bot, border = '#b88c42') {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top); g.addColorStop(1, bot);
  roundRectPath(c, x, y, w, h, r);
  c.fillStyle = g; c.fill();
  c.strokeStyle = border; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(20,12,6,0.52)'; c.lineWidth = 1;
  roundRectPath(c, x + 3, y + 3, w - 6, h - 6, Math.max(2, r - 2)); c.stroke();
  for (const [rx, ry] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) {
    circ(c, rx, ry, 3.2, '#38240c');
    circ(c, rx - 0.5, ry - 0.5, 2, '#e5be6a');
  }
}

function drawBtn(c, b, text, fill, stroke, color, font = ft(13, 'bold '), lw = 1.3) {
  roundRectPath(c, b.x, b.y, b.w, b.h, 5);
  c.fillStyle = fill; c.fill();
  c.strokeStyle = stroke; c.lineWidth = lw; c.stroke();
  c.fillStyle = color; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function drawPipPortrait(c, cx, cy, r) {
  c.save();
  circ(c, cx, cy, r + 4, '#c89b44');
  c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip();
  c.fillStyle = '#254257'; c.fillRect(cx - r, cy - r, r * 2, r * 2);
  circ(c, cx - 2, cy + 4, 18, '#f5f2eb');
  c.fillStyle = '#f2b830';
  c.beginPath(); c.moveTo(cx + 12, cy + 2); c.lineTo(cx + 30, cy + 7); c.lineTo(cx + 12, cy + 12); c.closePath(); c.fill();
  circ(c, cx + 4, cy, 2.4, '#181c20');
  c.restore();
}

function drawTopBar(c, state, boxes, hoverId) {
  const room = ROOMS[state.room] || ROOMS.quay;
  c.save();
  c.fillStyle = 'rgba(13,20,30,0.94)'; c.fillRect(0, 0, W, 42);
  c.strokeStyle = '#9a7439'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(0, 42); c.lineTo(W, 42); c.stroke();

  c.textBaseline = 'middle'; c.textAlign = 'left';
  c.fillStyle = '#f5d482'; c.font = ft(17, 'bold ');
  c.fillText(room.title, 20, 21);
  const tw = c.measureText(room.title).width;
  c.fillStyle = '#b99b6b'; c.font = ft(14);
  c.fillText(`  ·  ${room.subtitle}`, 20 + tw, 21);

  for (const b of boxes.topButtons) {
    const active = (b.id === 'btn_journal' && state.journalOpen) || (b.id === 'btn_hotspots' && state.showHotspots) || (b.id === 'btn_mute' && state.muted);
    const hov = hoverId === b.id;
    drawBtn(c, b, b.label, active ? '#8c6429' : hov ? '#2c3d4f' : '#1a2736', active || hov ? '#f0c975' : '#7b5f35', active ? '#fff6dc' : '#eedeb9');
  }
  c.restore();
}

function drawInventoryStrip(c, state, boxes, hoverId) {
  c.save();
  const g = c.createLinearGradient(0, 630, 0, H);
  g.addColorStop(0, '#271b13'); g.addColorStop(1, '#120d0a');
  c.fillStyle = g; c.fillRect(0, 630, W, 90);
  c.fillStyle = '#c89c4a'; c.fillRect(0, 630, W, 3.5);

  c.textBaseline = 'top'; c.textAlign = 'left';
  c.fillStyle = '#e7c579'; c.font = ft(13, 'bold ');
  c.fillText("INSPECTOR'S SATCHEL", 24, 650);
  c.fillStyle = '#bca784'; c.font = ft(12);
  c.fillText(state.selectedItem ? `Holding: ${ITEMS[state.selectedItem].shortName}` : 'Click item · R-click look', 24, 672);
  c.fillStyle = '#8d7b60';
  c.fillText(`Clues logged: ${state.clues.length} / 6`, 24, 691);

  for (const s of boxes.inventorySlots) {
    const id = state.inventory[s.index], sel = id && state.selectedItem === id, hov = hoverId === s.id;
    c.save();
    roundRectPath(c, s.x, s.y, s.w, s.h, 6);
    c.fillStyle = sel ? '#3d2c15' : id ? (hov ? '#2b241d' : '#201a15') : 'rgba(13,10,8,0.65)';
    c.fill();
    if (sel) {
      c.clip();
      const ig = c.createRadialGradient(s.x + s.w / 2, s.y + s.h / 2, 6, s.x + s.w / 2, s.y + s.h / 2, s.w * 0.62);
      ig.addColorStop(0, 'rgba(255,220,126,0.34)'); ig.addColorStop(1, 'rgba(255,196,88,0.04)');
      c.fillStyle = ig; c.fillRect(s.x, s.y, s.w, s.h);
    }
    c.restore();

    roundRectPath(c, s.x, s.y, s.w, s.h, 6);
    c.strokeStyle = sel ? '#ffd875' : hov && id ? '#d8b060' : '#654c2b';
    c.lineWidth = sel ? 2.4 : 1.3; c.stroke();
    if (sel) {
      roundRectPath(c, s.x + 2.5, s.y + 2.5, s.w - 5, s.h - 5, 4);
      c.strokeStyle = 'rgba(255,240,180,0.48)'; c.lineWidth = 1; c.stroke();
    }

    c.fillStyle = sel ? '#ffd773' : '#7a6549'; c.font = ft(11); c.textAlign = 'left';
    c.fillText(String(s.index + 1), s.x + 6, s.y + 4);
    if (id && ITEMS[id]) {
      drawItemIcon(c, id, s.x + s.w / 2, s.y + 29, 40);
      c.fillStyle = sel ? '#fff4cf' : '#ead9b7'; c.font = ft(12, 'bold '); c.textAlign = 'center';
      c.fillText(ITEMS[id].shortName, s.x + s.w / 2, s.y + 55);
    }
  }

  c.textAlign = 'right'; c.fillStyle = '#c8ae7d'; c.font = ft(12, 'bold ');
  c.fillText('SHORTCUTS', W - 24, 650);
  c.fillStyle = '#9e8b6e'; c.font = ft(12);
  c.fillText('Tab: Hotspots · J: Journal', W - 24, 670);
  c.fillText('Space: Next · M: Mute', W - 24, 689);
  c.restore();
}

function drawDialogueRibbon(c, state, boxes, hoverId) {
  if (!state.dialogue.active || !boxes.dialogueRect) return;
  const d = state.dialogue, r = boxes.dialogueRect;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.52)'; c.shadowBlur = 18; c.shadowOffsetY = 5;
  drawFrame(c, r.x, r.y, r.w, r.h, 8, '#f5e8cc', '#e3cca0', '#9e7234');
  c.shadowColor = 'transparent';

  if (d.portrait === 'pip') drawPipPortrait(c, r.x + 54, r.y + 52, 34);
  else drawPortrait(c, d.portrait, r.x + 54, r.y + 52, 34, d.mood);

  c.textBaseline = 'top'; c.textAlign = 'left';
  c.fillStyle = '#5c3114'; c.font = ft(14, 'bold ');
  c.fillText(d.speaker.toUpperCase(), r.x + 108, r.y + 13);

  if (!d.choices.length) {
    c.fillStyle = '#7e5a32'; c.font = ft(12, 'italic '); c.textAlign = 'right';
    c.fillText(d.reveal >= d.fullText.length ? 'Click or Space ▸' : 'Click to finish ▸', r.x + r.w - 18, r.y + 14);
  }

  c.textAlign = 'left'; c.fillStyle = '#23150b'; c.font = ft(16.5);
  wrapText(c, d.text || d.fullText, r.w - 130).forEach((ln, i) => c.fillText(ln, r.x + 108, r.y + 36 + i * 22));

  for (const ch of boxes.choices) {
    const hov = hoverId === ch.id;
    roundRectPath(c, ch.x, ch.y, ch.w, ch.h, 5);
    c.fillStyle = hov ? '#3a2414' : 'rgba(66,42,22,0.12)'; c.fill();
    c.strokeStyle = hov ? '#d9a448' : '#9c7542'; c.lineWidth = hov ? 1.8 : 1.1; c.stroke();
    c.fillStyle = hov ? '#fff2d0' : '#2c190c'; c.font = ft(14, hov ? 'bold ' : ''); c.textBaseline = 'middle';
    c.fillText(`${ch.index + 1}.  ${ch.choice.label}`, ch.x + 12, ch.y + ch.h / 2 + 1);
  }
  c.restore();
}

function drawJournalDrawer(c, state, boxes, hoverId) {
  if (!state.journalOpen) return;
  const x = 250, y = 66, w = 780, h = 538;
  c.save();
  c.fillStyle = 'rgba(6,11,18,0.56)'; c.fillRect(0, 42, W, 588);
  drawFrame(c, x, y, w, h, 10, '#f3e5c6', '#dfc798', '#9e7234');

  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillStyle = '#472611'; c.font = ft(21, 'bold ');
  c.fillText("INSPECTOR'S CASE JOURNAL", x + 28, y + 20);
  c.fillStyle = '#73502b'; c.font = ft(14, 'italic ');
  c.fillText(`Oakhaven Prism Lantern · ${state.clues.length} of 6 Clues Recorded`, x + 28, y + 48);
  drawBtn(c, boxes.journalClose, '✕', hoverId === 'btn_journal_close' ? '#5c2d17' : '#3a2212', '#d9ae5a', '#faebc8', ft(16, 'bold '));

  c.textBaseline = 'top';
  CLUE_ORDER.forEach((cid, i) => {
    const cx = x + 28 + (i % 2) * 366, cy = y + 84 + Math.floor(i / 2) * 144, cw = 352, ch = 130;
    const found = state.clues.includes(cid), clue = CLUES[cid];
    roundRectPath(c, cx, cy, cw, ch, 6);
    c.fillStyle = found ? 'rgba(255,250,238,0.72)' : 'rgba(62,42,24,0.08)'; c.fill();
    c.strokeStyle = found ? '#a87d3c' : 'rgba(92,64,34,0.25)'; c.lineWidth = 1.2; c.stroke();

    c.textAlign = 'left';
    if (found) {
      drawBtn(c, { x: cx + cw - 70, y: cy + 10, w: 58, h: 20 }, clue.tag.toUpperCase(), '#3c2514', '#a87d3c', '#f2cf7e', ft(10, 'bold '), 1);
      c.textAlign = 'left'; c.textBaseline = 'top';
      c.fillStyle = '#3c1f0d'; c.font = ft(15, 'bold '); c.fillText(clue.title, cx + 14, cy + 12);
      c.fillStyle = '#2d1c10'; c.font = ft(14);
      wrapText(c, clue.text, cw - 28).slice(0, 4).forEach((ln, li) => c.fillText(ln, cx + 14, cy + 38 + li * 20));
    } else {
      c.fillStyle = '#8b6f4e'; c.font = ft(15, 'italic '); c.fillText(`Uncharted Lead #${i + 1}`, cx + 14, cy + 18);
      c.font = ft(13); c.fillText('Explore Quay, Boathouse & Lantern Room to uncover.', cx + 14, cy + 50);
    }
  });
  c.restore();
}

function drawFresnelOverlay(c, state, boxes, hoverId) {
  if (!state.fresnel.open || !boxes.fresnel) return;
  const f = state.fresnel, ui = boxes.fresnel, { x, y, w, h } = ui.panel;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.62)'; c.shadowBlur = 22;
  drawFrame(c, x, y, w, h, 10, '#222f3c', '#131c26', '#cfa04c');
  c.shadowColor = 'transparent';

  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillStyle = '#f5d482'; c.font = ft(17, 'bold '); c.fillText('FRESNEL ALIGNMENT DIAL', x + 24, y + 16);
  c.fillStyle = '#a7b8c7'; c.font = ft(12); c.fillText('Align Fathom, Pulse & Fog Glass from tonight’s clues', x + 24, y + 38);
  drawBtn(c, ui.close, '✕', hoverId === ui.close.id ? '#6e3422' : '#263544', '#c89b4e', '#f8e6bd', ft(15, 'bold '));

  const cx = x + w / 2, cy = y + 160;
  paintLightGlow(c, cx, cy, 104, f.filter === 'amber' ? 'rgba(255,198,76,0.45)' : f.filter === 'red' ? 'rgba(235,88,74,0.4)' : 'rgba(220,242,255,0.35)');
  for (const [rad, lw, col] of [[82, 12, '#c89844'], [55, 10, '#8b6a35']]) circ(c, cx, cy, rad, null, col, lw);

  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [n, rad, cur, r1, r0, c1, c0, t1, t0] of [
    [6, 82, f.fathom, 11, 8, '#fff2be', '#2d1c09', '#2a1806', '#f3d89b'],
    [3, 55, f.pulse, 10, 7.5, '#ffd876', '#24180c', '#241506', '#e6cb94'],
  ]) {
    for (let v = 1; v <= n; v++) {
      const a = -Math.PI / 2 + ((v - 1) * TAU) / n, sel = cur === v;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      circ(c, px, py, sel ? r1 : r0, sel ? c1 : c0);
      c.fillStyle = sel ? t1 : t0; c.font = ft(11, 'bold ');
      c.fillText(ROMAN[v], px, py + 1);
    }
  }

  const core = c.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 34);
  const pal = f.filter === 'amber' ? ['#fff7d4', '#f4b542', '#8c5214'] : f.filter === 'red' ? ['#ffd4d0', '#d14338', '#5e1410'] : ['#ffffff', '#b7dce8', '#4c6d7d'];
  core.addColorStop(0, pal[0]); core.addColorStop(0.55, pal[1]); core.addColorStop(1, pal[2]);
  circ(c, cx, cy, 34, core);
  c.strokeStyle = state.flags.loupeMounted ? '#ffe28e' : '#80643a'; c.lineWidth = state.flags.loupeMounted ? 3 : 2;
  if (!state.flags.loupeMounted) c.setLineDash([4, 3]);
  c.beginPath(); c.arc(cx, cy, 34, 0, TAU); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#1b140d'; c.font = ft(10, 'bold ');
  c.fillText(state.flags.loupeMounted ? '3x LOUPE' : 'NO LOUPE', cx, cy + 1);

  const c1 = state.clues.includes('fathom_iv') ? 'Low Tide: IV Fathoms' : 'Fathom: ?';
  const c2 = state.clues.includes('horn_ii') ? 'Horn: II Blasts' : 'Pulse: ?';
  const c3 = state.clues.includes('amber_filter') ? 'Fog: Amber' : 'Glass: ?';
  drawBtn(c, { x: x + 24, y: y + 258, w: w - 48, h: 28 }, `Clues · ${c1}  |  ${c2}  |  ${c3}`, 'rgba(244,231,200,0.12)', 'rgba(214,174,96,0.45)', '#f2d99d', ft(12), 1);

  c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = '#d9bc82'; c.font = ft(12, 'bold ');
  c.fillText('FATHOM RING (LOW TIDE DEPTH)', x + 24, y + 298);
  c.fillText('PULSE RING (MAIL-FERRY HORN)', x + 24, y + 356);
  c.fillText('FOG FILTER GLASS', x + 24, y + 414);

  for (const b of ui.fathoms) {
    const sel = f.fathom === b.value, hov = hoverId === b.id;
    drawBtn(c, b, ROMAN[b.value], sel ? '#cfa04a' : hov ? '#314457' : '#1b2936', sel || hov ? '#ffe18f' : '#6c5736', sel ? '#1e1307' : '#eddcb8', ft(14, 'bold '), sel ? 2 : 1.1);
  }
  for (const b of ui.pulses) {
    const sel = f.pulse === b.value, hov = hoverId === b.id;
    drawBtn(c, b, `Pulse ${ROMAN[b.value]}`, sel ? '#cfa04a' : hov ? '#314457' : '#1b2936', sel || hov ? '#ffe18f' : '#6c5736', sel ? '#1e1307' : '#eddcb8', ft(13, 'bold '), sel ? 2 : 1.1);
  }
  for (const b of ui.filters) {
    const sel = f.filter === b.value, hov = hoverId === b.id;
    const col = b.value === 'amber' ? '#d99832' : b.value === 'red' ? '#b84238' : '#9fc4d4';
    drawBtn(c, b, b.value[0].toUpperCase() + b.value.slice(1), sel ? col : hov ? '#314457' : '#1b2936', sel || hov ? '#ffe18f' : '#6c5736', sel ? '#1c1208' : '#eddcb8', ft(13, 'bold '), sel ? 2 : 1.1);
  }

  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ebd7b0'; c.font = ft(12.5, 'italic ');
  const statusLines = wrapText(c, f.statusMsg, w - 44).slice(0, 2);
  if (statusLines.length === 1) c.fillText(statusLines[0], cx, y + 482);
  else statusLines.forEach((ln, i) => c.fillText(ln, cx, y + 474 + i * 16));

  const hasLoupe = state.inventory.includes('loupe');
  drawBtn(c, ui.mount, state.flags.loupeMounted ? '✓ Loupe Seated' : hasLoupe ? 'Slot Brass Loupe' : 'Need Brass Loupe',
    state.flags.loupeMounted ? '#2b4a39' : hasLoupe ? (hoverId === ui.mount.id ? '#b38333' : '#876024') : '#1a242e',
    state.flags.loupeMounted ? '#84c99a' : hasLoupe ? '#ffe08a' : '#526270',
    state.flags.loupeMounted ? '#d6f5df' : hasLoupe ? '#fff5d4' : '#8a99a8', ft(13, 'bold '), 1.6);
  drawBtn(c, ui.engage, 'ENGAGE BEACON', hoverId === ui.engage.id ? '#f0c464' : '#c9963a', '#fff0bc', '#241406', ft(15, 'bold '), 1.8);
  c.restore();
}

function drawWelcomeAndVictory(c, state, boxes, hoverId) {
  if (!state.started) {
    const x = 330, y = 76, w = 620, h = 192;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 22;
    drawFrame(c, x, y, w, h, 10, 'rgba(24,34,46,0.92)', 'rgba(13,21,31,0.94)', '#d9ac56');
    c.shadowColor = 'transparent';
    c.textAlign = 'center'; c.textBaseline = 'top';
    c.fillStyle = '#e5ba63'; c.font = ft(12, 'bold ');
    c.fillText('ADMIRALTY SIGNAL BUREAU · OAKHAVEN HARBOR, 1912', x + w / 2, y + 18);
    c.fillStyle = '#fff1cc'; c.font = ft(34, 'bold ');
    c.fillText('LANTERN OF LOW TIDE', x + w / 2, y + 40);
    c.fillStyle = '#d7cbb4'; c.font = ft(15, 'italic ');
    c.fillText('Restore the Prism Lantern before the mail-ferry Sable Wren misses the ebb bar.', x + w / 2, y + 90);
    const pulse = 0.85 + 0.15 * Math.sin(state.time * 3.2);
    drawBtn(c, { x: x + w / 2 - 134, y: y + 132, w: 268, h: 36 }, 'CLICK ANYWHERE TO BEGIN', `rgba(224,174,78,${pulse})`, '#fff3ca', '#221406', ft(15, 'bold '), 1.6);
    c.restore();
  }
  if (state.victoryOpen) {
    const x = 296, y = 50, w = 688, h = 56;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.48)'; c.shadowBlur = 14;
    drawFrame(c, x, y, w, h, 8, '#2d2312', '#1a140b', '#f2ca6b');
    c.shadowColor = 'transparent';
    c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillStyle = '#ffe292'; c.font = ft(18, 'bold ');
    c.fillText('★  CASE SOLVED · LANTERN LIT', x + 22, y + 10);
    c.fillStyle = '#dec99f'; c.font = ft(12.5, 'italic ');
    c.fillText('The mail-ferry Sable Wren rides the amber beam safely into Oakhaven Quay.', x + 22, y + 34);
    for (const b of boxes.victoryButtons) drawBtn(c, b, b.label, hoverId === b.id ? '#e5b85c' : '#9c722f', '#fff0bc', '#1f1205');
    c.restore();
  }
}

export function shouldShowCursorTooltip(pointer) {
  return Boolean(pointer.label && (pointer.hoveredHotspot || (pointer.hoveredUi && pointer.hoveredUi.startsWith('inv_'))));
}

function drawCustomCursor(c, state, pointer) {
  const { x, y, cursor, label } = pointer;
  if (x < 0 || y < 0 || x > W || y > H) return;
  c.save(); c.translate(x, y);

  if (shouldShowCursorTooltip(pointer)) {
    c.font = ft(14, 'bold ');
    const tw = c.measureText(label).width + 20;
    const absX = x + 20 + tw <= W - 10 ? x + 20 : Math.max(10, x - tw - 16);
    const absY = Math.max(46, Math.min(H - 34, y - 32));
    drawBtn(c, { x: absX - x, y: absY - y, w: tw, h: 26 }, label, 'rgba(18,25,34,0.93)', '#e5be69', '#fff2ce', ft(14, 'bold '), 1.4);
  }

  if (state.selectedItem && cursor === 'item' && !pointer.hoveredUi) drawItemIcon(c, state.selectedItem, 16, 16, 28);

  c.strokeStyle = '#1b1106'; c.lineWidth = 3; c.fillStyle = '#f5d27b';
  if (cursor === 'eye') {
    c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(0, -10, 13, 0); c.quadraticCurveTo(0, 10, -13, 0); c.closePath(); c.stroke(); c.fill();
    circ(c, 0, 0, 4.5, '#1d3448'); circ(c, -1.5, -1.5, 1.5, '#fff7df');
  } else if (cursor === 'talk') {
    roundRectPath(c, -11, -10, 22, 16, 6); c.stroke(); c.fill();
    c.beginPath(); c.moveTo(-4, 6); c.lineTo(-9, 12); c.lineTo(2, 6); c.closePath(); c.fill();
    for (const dx of [-5, 0, 5]) circ(c, dx, -2, 1.5, '#3c2410');
  } else if (cursor === 'gear') {
    c.save(); c.rotate(state.time * 1.6);
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6, rad = i % 2 ? 7.5 : 11;
      c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath(); c.stroke(); c.fill();
    circ(c, 0, 0, 3.6, '#1f2b38');
    c.restore();
  } else if (cursor === 'door') {
    c.beginPath(); c.moveTo(-10, -4); c.lineTo(1, -4); c.lineTo(1, -10); c.lineTo(12, 0); c.lineTo(1, 10); c.lineTo(1, 4); c.lineTo(-10, 4); c.closePath(); c.stroke(); c.fill();
  } else if (cursor === 'hand') {
    circ(c, 0, 0, 9.5, '#f5d27b', '#1b1106', 3);
    circ(c, 0, 0, 3.2, '#2d1c0c');
  } else {
    c.beginPath(); c.moveTo(0, 0); c.lineTo(15, 11); c.lineTo(7.5, 12.5); c.lineTo(5, 20); c.closePath(); c.stroke(); c.fill();
  }
  c.restore();
}

export function renderUI(c, state, pointer) {
  const boxes = getUiHitboxes(state), hoverId = pointer.hoveredUi;
  drawTopBar(c, state, boxes, hoverId);
  drawInventoryStrip(c, state, boxes, hoverId);
  drawWelcomeAndVictory(c, state, boxes, hoverId);
  drawDialogueRibbon(c, state, boxes, hoverId);
  drawFresnelOverlay(c, state, boxes, hoverId);
  drawJournalDrawer(c, state, boxes, hoverId);

  if (state.toast.timer > 0 && state.toast.text) {
    c.save();
    c.globalAlpha = Math.min(1, state.toast.timer * 1.4);
    c.font = ft(14, 'bold ');
    const tw = c.measureText(state.toast.text).width + 32;
    drawBtn(c, { x: W / 2 - tw / 2, y: 590, w: tw, h: 30 }, state.toast.text, 'rgba(20,28,38,0.92)', '#e4bc66', '#fdf0cc', ft(14, 'bold '), 1.5);
    c.restore();
  }

  if (state.transition.active && state.transition.alpha > 0.01) {
    c.fillStyle = `rgba(9,14,22,${state.transition.alpha})`;
    c.fillRect(0, 0, W, H);
  }
  drawCustomCursor(c, state, pointer);
  return boxes;
}
