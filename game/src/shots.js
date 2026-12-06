// Deterministic ?shot=<name> composer using the real game state and real renderer.

import { createInitialState, openDialogue } from './state.js';
import { buildBarnabyDialogue, buildSableDialogue } from './story.js';
import { getUiHitboxes } from './ui.js';

export const SHOT_NAMES = ['cover', 'memory', 'puzzle', 'finale'];

function placePlayer(state, room, x, y, facing, time) {
  state.started = true;
  state.room = room;
  state.time = time;
  Object.assign(state.player, { x, y, targetX: x, targetY: y, facing, walking: false });
}

export function buildShotState(shotName) {
  const state = createInitialState();
  const pointer = { x: 640, y: 360, hoveredHotspot: null, hoveredUi: null, cursor: 'default', label: '' };

  if (shotName === 'cover') {
    placePlayer(state, 'quay', 454, 538, 1, 2.4);
    Object.assign(state.flags, { spratsTaken: true, oilTaken: true });
    state.inventory = ['sprats', 'oil_can'];
    state.clues = ['pip_trade', 'horn_ii'];
    openDialogue(state, {
      speaker: 'Barnaby Vane', portrait: 'barnaby', mood: 'grumpy', instant: true,
      text: "Evening, Inspector Sol! Fog's swallowing the low-tide bar, the Sable Wren is idling beyond the shoal, and Pip the gull just stole my 3x Brass Loupe!",
    });
    Object.assign(pointer, { x: 534, y: 294, hoveredHotspot: 'tide_bell', cursor: 'eye', label: 'Examine · Brass Tide-Bell' });
    return { state, pointer };
  }

  if (shotName === 'memory') {
    placePlayer(state, 'boathouse', 748, 536, 1, 3.1);
    Object.assign(state.flags, { spratsTaken: true, oilTaken: true, almanacTaken: true, pipFed: true, loupeTaken: true });
    Object.assign(state.memory, { fedPip: true, readAlmanac: true, talkedSable: 1 });
    state.inventory = ['loupe', 'oil_can', 'almanac'];
    state.clues = ['pip_trade', 'fathom_iv', 'horn_ii', 'amber_filter', 'loupe_lens'];
    const dlg = buildSableDialogue(state, 'root');
    openDialogue(state, { ...dlg, choices: dlg.choices.slice(0, 3), npc: 'sable', nodeId: 'root', instant: true });
    const c0 = getUiHitboxes(state).choices[0];
    if (c0) Object.assign(pointer, { x: Math.round(c0.x + c0.w - 36), y: Math.round(c0.y + c0.h / 2), hoveredUi: c0.id, cursor: 'talk', label: '' });
    return { state, pointer };
  }

  if (shotName === 'puzzle') {
    placePlayer(state, 'lantern', 384, 540, 1, 4.2);
    Object.assign(state.flags, { spratsTaken: true, oilTaken: true, almanacTaken: true, pipFed: true, loupeTaken: true, shutterOiled: true });
    Object.assign(state.memory, { fedPip: true, readAlmanac: true, oiledShutter: true, spokePolitely: true });
    state.inventory = ['loupe', 'oil_can', 'almanac'];
    state.selectedItem = 'loupe';
    state.clues = ['pip_trade', 'fathom_iv', 'horn_ii', 'amber_filter', 'shutter_oil', 'loupe_lens'];
    Object.assign(state.fresnel, {
      open: true, fathom: 4, pulse: 2, filter: 'amber',
      statusMsg: 'Aligned IV · II · Amber — slot Brass Loupe to light beacon.',
    });
    openDialogue(state, {
      speaker: 'Maren Sol', portrait: 'maren', mood: 'neutral', instant: true,
      text: "Tide-Chart reads IV Fathoms, Sable Wren's horn sounded II Short Blasts, and Sable verified Amber Fog Glass. Time to slot Barnaby's Brass Loupe!",
    });
    const mb = getUiHitboxes(state).fresnel?.mount;
    if (mb) Object.assign(pointer, { x: Math.round(mb.x + mb.w - 18), y: Math.round(mb.y + mb.h / 2), hoveredUi: mb.id, cursor: 'hand', label: '' });
    return { state, pointer };
  }

  if (shotName === 'finale') {
    placePlayer(state, 'quay', 544, 538, 1, 5.4);
    Object.assign(state.flags, { spratsTaken: true, oilTaken: true, almanacTaken: true, pipFed: true, loupeTaken: true, shutterOiled: true, loupeMounted: true, beaconLit: true });
    Object.assign(state.memory, { fedPip: true, readAlmanac: true, oiledShutter: true, spokePolitely: true, beaconLit: true });
    state.inventory = ['oil_can', 'almanac'];
    state.clues = ['pip_trade', 'fathom_iv', 'horn_ii', 'amber_filter', 'shutter_oil', 'loupe_lens'];
    state.victoryOpen = true;
    const dlg = buildBarnabyDialogue(state, 'root');
    openDialogue(state, { speaker: dlg.speaker, portrait: dlg.portrait, mood: 'happy', text: dlg.text, choices: [], instant: true });
    Object.assign(pointer, { x: 456, y: 366, hoveredHotspot: 'ferry_horizon', cursor: 'eye', label: 'Look out · Harbor & Sable Wren' });
    return { state, pointer };
  }

  return { state, pointer };
}

export function applyShot(targetState, targetPointer, shotName) {
  const { state, pointer } = buildShotState(shotName);
  Object.assign(targetState, state);
  Object.assign(targetPointer, pointer);
  return { state: targetState, pointer: targetPointer };
}
