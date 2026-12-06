// Point-and-click input, hover hit-testing, double-click snap, right-click examine, and hotkeys.

import {
  chooseDialogueOption, closeDialogue, engageFresnel, finishOrCloseDialogue,
  getRoomHotspots, inspectInventoryItem, interactWithHotspot, mountLoupeInFresnel,
  queueSound, setFresnelSetting,
} from './state.js';
import { ITEMS, ROOMS } from './story.js';
import { getUiHitboxes } from './ui.js';

const inRect = (x, y, r) => Boolean(r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);

export function hitTestHotspot(state, x, y) {
  const list = getRoomHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const [rx, ry, rw, rh] = list[i].rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return list[i];
  }
  return null;
}

export function walkAndInteract(state, hotspotId, mode = 'default', snap = false) {
  const h = ROOMS[state.room]?.hotspots.find((item) => item.id === hotspotId);
  if (!h) return false;
  const [sx, sy, facing] = h.stand;
  if (snap || Math.hypot(state.player.x - sx, state.player.y - sy) < 28) {
    Object.assign(state.player, { x: sx, y: sy, targetX: sx, targetY: sy, facing, walking: false, pendingAction: null });
    return interactWithHotspot(state, hotspotId, mode, snap);
  }
  Object.assign(state.player, { targetX: sx, targetY: sy, facing: sx >= state.player.x ? 1 : -1, walking: true, pendingAction: { hotspotId, mode, facing } });
  return true;
}

export function updatePointerHover(state, p) {
  const { x, y } = p;
  const boxes = getUiHitboxes(state);
  p.hoveredUi = null;
  p.hoveredHotspot = null;
  p.cursor = state.selectedItem ? 'item' : 'default';
  p.label = state.selectedItem ? `Use ${ITEMS[state.selectedItem].shortName}` : '';

  if (!state.started) { p.cursor = 'hand'; p.label = 'Begin Investigation'; return; }

  for (const b of [...boxes.topButtons, ...boxes.victoryButtons]) {
    if (inRect(x, y, b)) { p.hoveredUi = b.id; p.cursor = 'hand'; p.label = b.label; return; }
  }
  for (const s of boxes.inventorySlots) {
    if (inRect(x, y, s)) {
      p.hoveredUi = s.id;
      const id = state.inventory[s.index];
      if (id && ITEMS[id]) {
        p.cursor = 'hand';
        p.label = `${state.selectedItem === id ? 'Inspect' : 'Select'} · ${ITEMS[id].name}`;
      }
      return;
    }
  }
  if (state.journalOpen) {
    if (inRect(x, y, boxes.journalClose)) { p.hoveredUi = boxes.journalClose.id; p.cursor = 'hand'; p.label = 'Close Journal'; }
    return;
  }
  if (state.dialogue.active) {
    for (const c of boxes.choices) {
      if (inRect(x, y, c)) { p.hoveredUi = c.id; p.cursor = 'talk'; p.label = `Say · Option ${c.index + 1}`; return; }
    }
    if (inRect(x, y, boxes.dialogueRect)) {
      p.hoveredUi = 'dialogue';
      p.cursor = 'hand';
      p.label = state.dialogue.choices.length ? 'Choose a reply' : 'Continue';
      return;
    }
  }
  if (state.fresnel.open && boxes.fresnel) {
    const f = boxes.fresnel;
    if (inRect(x, y, f.close)) { p.hoveredUi = f.close.id; p.cursor = 'hand'; p.label = 'Close Dial'; return; }
    for (const b of [...f.fathoms, ...f.pulses, ...f.filters]) {
      if (inRect(x, y, b)) { p.hoveredUi = b.id; p.cursor = 'gear'; p.label = `Set · ${b.id.replace('_', ' ').toUpperCase()}`; return; }
    }
    if (inRect(x, y, f.mount)) { p.hoveredUi = f.mount.id; p.cursor = state.selectedItem ? 'item' : 'gear'; p.label = state.flags.loupeMounted ? 'Brass Loupe Seated' : 'Slot Brass Loupe'; return; }
    if (inRect(x, y, f.engage)) { p.hoveredUi = f.engage.id; p.cursor = 'gear'; p.label = 'Engage Prism Beacon'; return; }
    if (inRect(x, y, f.panel)) { p.hoveredUi = 'fresnel_panel'; p.cursor = 'gear'; p.label = 'Fresnel Alignment Dial'; return; }
  }
  if (y > 42 && y < 630) {
    const h = hitTestHotspot(state, x, y);
    if (h) { p.hoveredHotspot = h.id; p.cursor = state.selectedItem ? 'item' : h.cursor; p.label = `${h.displayVerb} · ${h.name}`; }
  }
}

export function attachInput(canvas, getState, audio, pointer, hooks = {}) {
  let lastClickTime = 0, lastTarget = '';
  const toPos = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / Math.max(1, r.width)) * 1280, y: ((ev.clientY - r.top) / Math.max(1, r.height)) * 720 };
  };
  const ripple = (s, x, y) => s.ripples.push({ x, y, radius: 5, alpha: 0.9 });

  canvas.addEventListener('pointermove', (ev) => {
    Object.assign(pointer, toPos(ev));
    updatePointerHover(getState(), pointer);
  });

  canvas.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    const s = getState(), pos = toPos(ev);
    hooks.onInteract?.(); audio.unlock();
    Object.assign(pointer, pos);
    if (!s.started) return;
    if (s.selectedItem) { s.selectedItem = null; queueSound(s, 'click'); updatePointerHover(s, pointer); return; }
    for (const slot of getUiHitboxes(s).inventorySlots) {
      if (inRect(pos.x, pos.y, slot) && s.inventory[slot.index]) {
        inspectInventoryItem(s, s.inventory[slot.index]);
        queueSound(s, 'paper');
        return;
      }
    }
    if (!s.journalOpen && !s.fresnel.open && pos.y > 42 && pos.y < 630) {
      const h = hitTestHotspot(s, pos.x, pos.y);
      if (h) { ripple(s, pos.x, pos.y); walkAndInteract(s, h.id, 'examine', false); }
    }
  });

  canvas.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    const s = getState(), pos = toPos(ev);
    hooks.onInteract?.(); audio.unlock();
    Object.assign(pointer, pos);
    if (!s.started) { s.started = true; queueSound(s, 'click'); updatePointerHover(s, pointer); return; }
    if (s.transition.active) return;

    const boxes = getUiHitboxes(s);
    for (const b of boxes.topButtons) {
      if (inRect(pos.x, pos.y, b)) {
        queueSound(s, 'click');
        if (b.id === 'btn_journal') s.journalOpen = !s.journalOpen;
        else if (b.id === 'btn_hotspots') s.showHotspots = !s.showHotspots;
        else { s.muted = !s.muted; audio.setMuted(s.muted); }
        return updatePointerHover(s, pointer);
      }
    }
    for (const b of boxes.victoryButtons) {
      if (inRect(pos.x, pos.y, b)) {
        queueSound(s, 'click');
        if (b.id === 'btn_explore') { s.victoryOpen = false; closeDialogue(s); }
        else hooks.onRestart?.();
        return;
      }
    }
    for (const slot of boxes.inventorySlots) {
      if (inRect(pos.x, pos.y, slot)) {
        const id = s.inventory[slot.index];
        if (!id) return;
        queueSound(s, 'click');
        if (s.fresnel.open && id === 'loupe' && !s.flags.loupeMounted) mountLoupeInFresnel(s);
        else if (s.selectedItem === id) { s.selectedItem = null; inspectInventoryItem(s, id); }
        else s.selectedItem = id;
        return updatePointerHover(s, pointer);
      }
    }
    if (s.journalOpen) {
      if (inRect(pos.x, pos.y, boxes.journalClose) || pos.x < 250 || pos.x > 1030 || pos.y < 66 || pos.y > 604) {
        s.journalOpen = false; queueSound(s, 'click');
      }
      return updatePointerHover(s, pointer);
    }
    if (s.dialogue.active) {
      for (const c of boxes.choices) {
        if (inRect(pos.x, pos.y, c)) { chooseDialogueOption(s, c.index); return updatePointerHover(s, pointer); }
      }
      if (inRect(pos.x, pos.y, boxes.dialogueRect)) { finishOrCloseDialogue(s); return updatePointerHover(s, pointer); }
      if (!s.dialogue.choices.length && !s.fresnel.open) finishOrCloseDialogue(s);
    }
    if (s.fresnel.open && boxes.fresnel) {
      const f = boxes.fresnel;
      if (inRect(pos.x, pos.y, f.close)) { s.fresnel.open = false; queueSound(s, 'click'); return updatePointerHover(s, pointer); }
      for (const b of f.fathoms) if (inRect(pos.x, pos.y, b)) return setFresnelSetting(s, 'fathom', b.value);
      for (const b of f.pulses) if (inRect(pos.x, pos.y, b)) return setFresnelSetting(s, 'pulse', b.value);
      for (const b of f.filters) if (inRect(pos.x, pos.y, b)) return setFresnelSetting(s, 'filter', b.value);
      if (inRect(pos.x, pos.y, f.mount)) { s.selectedItem = null; mountLoupeInFresnel(s); return; }
      if (inRect(pos.x, pos.y, f.engage)) { engageFresnel(s); return updatePointerHover(s, pointer); }
      if (inRect(pos.x, pos.y, f.panel)) return;
    }
    if (pos.y <= 42 || pos.y >= 630) return;

    const now = performance.now(), h = hitTestHotspot(s, pos.x, pos.y);
    if (h) {
      const dbl = now - lastClickTime < 340 && lastTarget === h.id;
      lastClickTime = now; lastTarget = h.id;
      ripple(s, pos.x, pos.y);
      walkAndInteract(s, h.id, 'default', dbl);
      return updatePointerHover(s, pointer);
    }
    const wb = ROOMS[s.room]?.walkBounds;
    if (wb) {
      const tx = Math.max(wb.xMin, Math.min(wb.xMax, pos.x)), ty = Math.max(wb.yMin, Math.min(wb.yMax, pos.y));
      const dbl = now - lastClickTime < 340 && lastTarget === 'floor';
      lastClickTime = now; lastTarget = 'floor';
      s.selectedItem = null;
      Object.assign(s.player, {
        targetX: tx, targetY: ty, facing: tx >= s.player.x ? 1 : -1, pendingAction: null,
        walking: !dbl, ...(dbl ? { x: tx, y: ty } : {}),
      });
      ripple(s, tx, ty);
      updatePointerHover(s, pointer);
    }
  });

  globalThis.addEventListener('keydown', (ev) => {
    const s = getState();
    hooks.onInteract?.(); audio.unlock();
    if (ev.key === 'Tab') { ev.preventDefault(); s.showHotspots = !s.showHotspots; queueSound(s, 'click'); }
    else if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); if (!s.started) s.started = true; else if (s.dialogue.active) finishOrCloseDialogue(s); }
    else if (ev.key === 'j' || ev.key === 'J') { if (s.started) { s.journalOpen = !s.journalOpen; queueSound(s, 'paper'); } }
    else if (ev.key === 'm' || ev.key === 'M') { s.muted = !s.muted; audio.setMuted(s.muted); }
    else if (ev.key === 'Escape') {
      if (s.selectedItem) s.selectedItem = null;
      else if (s.journalOpen) s.journalOpen = false;
      else if (s.fresnel.open) s.fresnel.open = false;
      else if (s.dialogue.active) closeDialogue(s);
      queueSound(s, 'click');
    } else if (ev.key >= '1' && ev.key <= '6') {
      const id = s.inventory[Number(ev.key) - 1];
      if (id) { s.selectedItem = s.selectedItem === id ? null : id; queueSound(s, 'click'); }
    }
    updatePointerHover(s, pointer);
  });
}
