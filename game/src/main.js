// Main bootstrap, 1280x720 DPR scaling, fixed-timestep loop, ?shot= hook, and debug API.

import { createAudio } from './audio.js';
import { attachInput, updatePointerHover, walkAndInteract } from './input.js';
import { renderRoom } from './rooms.js';
import { SHOT_NAMES, applyShot } from './shots.js';
import {
  chooseDialogueOption, createInitialState, engageFresnel, interactWithHotspot,
  mountLoupeInFresnel, queueSound, setFresnelSetting,
} from './state.js';
import { renderUI } from './ui.js';

const W = 1280, H = 720;
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const srLive = document.getElementById('sr-live');

let state = createInitialState();
const audio = createAudio();
const pointer = { x: 640, y: 360, hoveredHotspot: null, hoveredUi: null, cursor: 'default', label: '' };
let frozenShot = false, lastSpoken = '';

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function step(dt) {
  state.time += dt;
  if (state.bellSwing > 0) state.bellSwing = Math.max(0, state.bellSwing - dt * 0.45);
  if (state.toast.timer > 0) state.toast.timer = Math.max(0, state.toast.timer - dt);

  if (state.transition.active) {
    state.transition.alpha += state.transition.dir * dt * 3.8;
    if (state.transition.dir === 1 && state.transition.alpha >= 1) {
      state.transition.alpha = 1;
      state.transition.dir = -1;
      state.room = state.transition.nextRoom;
      Object.assign(state.player, {
        x: state.transition.spawnX, y: state.transition.spawnY,
        targetX: state.transition.spawnX, targetY: state.transition.spawnY,
        facing: state.transition.facing,
      });
    } else if (state.transition.dir === -1 && state.transition.alpha <= 0) {
      state.transition.alpha = 0;
      state.transition.active = false;
    }
  }

  if (state.player.walking && !state.transition.active) {
    const dx = state.player.targetX - state.player.x, dy = state.player.targetY - state.player.y;
    const dist = Math.hypot(dx, dy), speed = 265;
    if (dist <= speed * dt + 2) {
      state.player.x = state.player.targetX;
      state.player.y = state.player.targetY;
      state.player.walking = false;
      const pending = state.player.pendingAction;
      state.player.pendingAction = null;
      if (pending) {
        if (pending.facing) state.player.facing = pending.facing;
        interactWithHotspot(state, pending.hotspotId, pending.mode, false);
        updatePointerHover(state, pointer);
      }
    } else {
      const prev = Math.sin(state.player.walkPhase);
      state.player.x += (dx / dist) * speed * dt;
      state.player.y += (dy / dist) * speed * dt;
      state.player.walkPhase += dt * 11.5;
      const cur = Math.sin(state.player.walkPhase);
      if ((prev < 0 && cur >= 0) || (prev > 0 && cur <= 0)) {
        queueSound(state, 'step');
        state.dust.push({ x: state.player.x + (Math.random() - 0.5) * 10, y: state.player.y, r: 2.5 + Math.random() * 2, alpha: 0.45 });
      }
    }
  }

  if (state.dialogue.active && state.dialogue.reveal < state.dialogue.fullText.length) {
    const prev = Math.floor(state.dialogue.reveal);
    state.dialogue.reveal = Math.min(state.dialogue.fullText.length, state.dialogue.reveal + dt * 58);
    const next = Math.floor(state.dialogue.reveal);
    state.dialogue.text = state.dialogue.fullText.slice(0, next);
    if (next > prev && state.dialogue.fullText[next - 1] !== ' ') audio.playVoiceBlip(state.dialogue.portrait);
  }

  if (srLive && state.dialogue.active && state.dialogue.fullText !== lastSpoken) {
    lastSpoken = state.dialogue.fullText;
    srLive.textContent = `${state.dialogue.speaker}: ${state.dialogue.fullText}`;
  }

  for (let i = state.dust.length - 1; i >= 0; i--) {
    const d = state.dust[i]; d.y -= dt * 14; d.r += dt * 3; d.alpha -= dt * 0.9;
    if (d.alpha <= 0) state.dust.splice(i, 1);
  }
  for (let i = state.ripples.length - 1; i >= 0; i--) {
    const r = state.ripples[i]; r.radius += dt * 62; r.alpha -= dt * 1.9;
    if (r.alpha <= 0) state.ripples.splice(i, 1);
  }
  audio.flushQueue(state);
}

function render() {
  ctx.clearRect(0, 0, W, H);
  renderRoom(ctx, state, pointer.hoveredHotspot);
  renderUI(ctx, state, pointer);
}

function restart() {
  frozenShot = false;
  state = createInitialState();
  state.started = true;
  updatePointerHover(state, pointer);
}

resize();
window.addEventListener('resize', resize);
attachInput(canvas, () => state, audio, pointer, { onInteract: () => { frozenShot = false; }, onRestart: restart });

const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam && SHOT_NAMES.includes(shotParam)) {
  applyShot(state, pointer, shotParam);
  frozenShot = true;
  render();
  requestAnimationFrame(() => { render(); window.__SHOT_READY = true; });
}

window.__GAME_DEBUG = {
  getState: () => state,
  walkAndInteract: (id, mode = 'default', instant = true) => {
    frozenShot = false; state.started = true;
    const ok = walkAndInteract(state, id, mode, instant);
    updatePointerHover(state, pointer); render();
    return ok;
  },
  selectItem: (id) => { state.selectedItem = id; updatePointerHover(state, pointer); render(); },
  chooseDialogue: (idx, instant = true) => {
    const ok = chooseDialogueOption(state, idx, instant);
    updatePointerHover(state, pointer); render();
    return ok;
  },
  solvePuzzle: (instant = true) => {
    setFresnelSetting(state, 'fathom', 4);
    setFresnelSetting(state, 'pulse', 2);
    setFresnelSetting(state, 'filter', 'amber');
    mountLoupeInFresnel(state);
    const ok = engageFresnel(state, instant);
    updatePointerHover(state, pointer); render();
    return ok;
  },
  applyShot: (name) => { applyShot(state, pointer, name); frozenShot = true; render(); window.__SHOT_READY = true; },
  restart,
};

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
  lastTs = ts;
  if (!frozenShot) step(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
