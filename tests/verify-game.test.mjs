import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GAME_DIR = join(ROOT, 'game');

// Ensure game/src/*.js loads as ESM even when an ancestor package.json sets type: commonjs.
registerHooks({
  load(url, context, nextLoad) {
    if (url.includes('/game/src/') && url.endsWith('.js')) {
      return {
        format: 'module',
        shortCircuit: true,
        source: readFileSync(fileURLToPath(url), 'utf8'),
      };
    }
    return nextLoad(url, context);
  },
});

const {
  FRESNEL_SOLUTION,
  chooseDialogueOption,
  createInitialState,
  engageFresnel,
  interactWithHotspot,
  mountLoupeInFresnel,
  setFresnelSetting,
} = await import('../game/src/state.js');
const { buildBarnabyDialogue, buildSableDialogue } = await import('../game/src/story.js');
const { SHOT_NAMES, buildShotState } = await import('../game/src/shots.js');
const { getUiHitboxes } = await import('../game/src/ui.js');

function walkFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

test('full start-to-finish puzzle walkthrough, NPC memory callbacks, and Fresnel solution', () => {
  const state = createInitialState();
  state.started = true;
  assert.equal(state.room, 'quay');
  assert.equal(state.flags.beaconLit, false);

  // 1. Talk to Barnaby on Oakhaven Quay and ask about the stolen lens.
  assert.equal(interactWithHotspot(state, 'barnaby', 'default', true), true);
  assert.equal(state.dialogue.npc, 'barnaby');
  assert.equal(state.memory.talkedBarnaby, 1);
  assert.match(state.dialogue.fullText, /Prism Lantern/);
  assert.equal(chooseDialogueOption(state, 0, true), true); // ask_pip
  assert.ok(state.clues.includes('pip_trade'));
  assert.ok(state.clues.includes('loupe_lens'));

  // Ring the Brass Tide-Bell (first click examines, second rings and sets memory).
  assert.equal(interactWithHotspot(state, 'tide_bell', 'default', true), true);
  assert.equal(state.memory.rangBell, false);
  assert.equal(interactWithHotspot(state, 'tide_bell', 'default', true), true);
  assert.equal(state.flags.bellRung, true);
  assert.equal(state.memory.rangBell, true);

  // 2. Enter Salt Boathouse and verify Sable's memory callback to ringing the bell.
  assert.equal(interactWithHotspot(state, 'boathouse_door', 'default', true), true);
  assert.equal(state.room, 'boathouse');
  assert.equal(interactWithHotspot(state, 'sable', 'default', true), true);
  assert.equal(state.dialogue.npc, 'sable');
  assert.match(state.dialogue.fullText, /tolling the quay bell/i);

  // Choose polite optics option -> records spokePolitely memory and amber_filter clue.
  assert.equal(chooseDialogueOption(state, 0, true), true);
  assert.equal(state.memory.spokePolitely, true);
  assert.ok(state.clues.includes('amber_filter'));

  // Gather Smoked Sprats, Copper Oil Can, and Tide-Chart / Almanac.
  assert.equal(interactWithHotspot(state, 'sprat_rack', 'default', true), true);
  assert.equal(interactWithHotspot(state, 'oil_can_shelf', 'default', true), true);
  assert.equal(interactWithHotspot(state, 'tide_chart', 'default', true), true);
  assert.deepEqual(state.inventory, ['sprats', 'oil_can', 'almanac']);
  assert.equal(state.memory.readAlmanac, true);
  assert.ok(state.clues.includes('fathom_iv'));
  assert.ok(state.clues.includes('horn_ii'));
  assert.ok(state.clues.includes('amber_filter'));

  // 3. Return to Oakhaven Quay and trade Smoked Sprats to Pip for the Brass Loupe.
  assert.equal(interactWithHotspot(state, 'quay_door', 'default', true), true);
  assert.equal(state.room, 'quay');
  state.selectedItem = 'sprats';
  assert.equal(interactWithHotspot(state, 'bait_crate', 'default', true), true);
  assert.equal(state.flags.pipFed, true);
  assert.equal(state.flags.loupeTaken, true);
  assert.equal(state.memory.fedPip, true);
  assert.equal(state.inventory.includes('sprats'), false);
  assert.equal(state.inventory.includes('loupe'), true);

  // Verify NPC memory callbacks for both Barnaby and Sable after feeding Pip.
  const barnabyCallback = buildBarnabyDialogue(state, 'root');
  assert.equal(barnabyCallback.mood, 'warm');
  assert.match(barnabyCallback.text, /out-negotiated Pip for my Brass Loupe/i);

  const sableCallback = buildSableDialogue(state, 'root');
  assert.equal(sableCallback.mood, 'warm');
  assert.match(sableCallback.text, /traded my smoked sprats for Barnaby's brass loupe/i);

  // 4. Climb to Prism Lantern Room; verify shutter gate before oiling.
  assert.equal(interactWithHotspot(state, 'lantern_steps', 'default', true), true);
  assert.equal(state.room, 'lantern');
  assert.equal(engageFresnel(state, true), false);
  assert.equal(state.flags.beaconLit, false);
  assert.ok(state.clues.includes('shutter_oil'));

  // Oil the seized storm-shutter gear.
  state.selectedItem = 'oil_can';
  assert.equal(interactWithHotspot(state, 'shutter_gear', 'default', true), true);
  assert.equal(state.flags.shutterOiled, true);
  assert.equal(state.memory.oiledShutter, true);

  // Open Fresnel rig; verify wrong settings fail safely.
  assert.equal(interactWithHotspot(state, 'fresnel_rig', 'default', true), true);
  assert.equal(state.fresnel.open, true);
  assert.equal(mountLoupeInFresnel(state), true);
  assert.equal(state.flags.loupeMounted, true);
  assert.equal(state.inventory.includes('loupe'), false);
  assert.equal(engageFresnel(state, true), false);
  assert.equal(state.flags.beaconLit, false);

  // Dial story-deduced Fresnel solution: IV Fathoms / II Short Blasts / Amber Filter.
  assert.deepEqual(FRESNEL_SOLUTION, { fathom: 4, pulse: 2, filter: 'amber' });
  setFresnelSetting(state, 'fathom', 4);
  setFresnelSetting(state, 'pulse', 2);
  setFresnelSetting(state, 'filter', 'amber');
  assert.equal(engageFresnel(state, true), true);

  // Verify victory state, finale return to quay, and polite-Sable callback.
  assert.equal(state.flags.beaconLit, true);
  assert.equal(state.memory.beaconLit, true);
  assert.equal(state.victoryOpen, true);
  assert.equal(state.room, 'quay');
  assert.equal(state.dialogue.active, true);
  assert.equal(state.dialogue.mood, 'happy');
  assert.match(state.dialogue.fullText, /Sable rang her copper bell twice/i);
});

test('all 4 shot presets (cover, memory, puzzle, finale) construct cleanly with invariants', () => {
  assert.deepEqual(SHOT_NAMES, ['cover', 'memory', 'puzzle', 'finale']);

  const cover = buildShotState('cover');
  assert.equal(cover.state.started, true);
  assert.equal(cover.state.room, 'quay');
  assert.equal(cover.state.dialogue.active, true);
  assert.equal(cover.state.dialogue.speaker, 'Barnaby Vane');
  assert.deepEqual(cover.state.inventory, ['sprats', 'oil_can']);
  assert.equal(cover.pointer.hoveredHotspot, 'tide_bell');
  assert.equal(cover.pointer.cursor, 'eye');

  const memory = buildShotState('memory');
  assert.equal(memory.state.started, true);
  assert.equal(memory.state.room, 'boathouse');
  assert.equal(memory.state.memory.fedPip, true);
  assert.equal(memory.state.dialogue.npc, 'sable');
  assert.equal(memory.state.dialogue.choices.length, 3);
  assert.match(memory.state.dialogue.fullText, /smoked sprats for Barnaby's brass loupe/i);
  const memBoxes = getUiHitboxes(memory.state);
  assert.equal(memBoxes.choices.length, 3);
  assert.equal(memory.pointer.hoveredUi, 'choice_0');

  const puzzle = buildShotState('puzzle');
  assert.equal(puzzle.state.started, true);
  assert.equal(puzzle.state.room, 'lantern');
  assert.equal(puzzle.state.flags.shutterOiled, true);
  assert.equal(puzzle.state.fresnel.open, true);
  assert.equal(puzzle.state.fresnel.fathom, 4);
  assert.equal(puzzle.state.fresnel.pulse, 2);
  assert.equal(puzzle.state.fresnel.filter, 'amber');
  assert.equal(puzzle.state.selectedItem, 'loupe');
  assert.equal(puzzle.state.clues.length, 6);
  const puzBoxes = getUiHitboxes(puzzle.state);
  assert.ok(puzBoxes.fresnel && puzBoxes.fresnel.mount);
  assert.equal(puzzle.pointer.hoveredUi, 'btn_fresnel_mount');

  const finale = buildShotState('finale');
  assert.equal(finale.state.started, true);
  assert.equal(finale.state.room, 'quay');
  assert.equal(finale.state.flags.beaconLit, true);
  assert.equal(finale.state.flags.loupeMounted, true);
  assert.equal(finale.state.victoryOpen, true);
  assert.equal(finale.state.dialogue.mood, 'happy');
  assert.equal(finale.pointer.hoveredHotspot, 'ferry_horizon');
  const finBoxes = getUiHitboxes(finale.state);
  assert.equal(finBoxes.victoryButtons.length, 2);
});

test('static hygiene: zero external URLs, zero dynamic code eval, LF-only, and game/ byte budget <= 156,000', () => {
  const gameFiles = walkFiles(GAME_DIR);
  assert.ok(gameFiles.length >= 10, 'expected game source files');

  let totalBytes = 0;
  for (const file of gameFiles) {
    const buf = readFileSync(file);
    totalBytes += buf.length;
    const src = buf.toString('utf8');

    assert.equal(buf.includes(0x0d), false, `CR line ending found in ${file}`);
    assert.equal(/https?:\/\//i.test(src), false, `External HTTP(S) URL found in ${file}`);
    assert.equal(
      /(?:src|href)\s*=\s*["']\/\/|url\(\s*["']?\/\/|["'`]\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(src),
      false,
      `Protocol-relative URL found in ${file}`,
    );
    assert.equal(/\beval\s*\(/.test(src), false, `eval() found in ${file}`);
    assert.equal(/\bnew\s+Function\b/.test(src), false, `new Function found in ${file}`);
  }

  assert.ok(totalBytes <= 156000, `game/ total bytes ${totalBytes} exceeds 156,000 B cap`);

  const mainTsBuf = readFileSync(join(ROOT, 'main.ts'));
  assert.equal(mainTsBuf.includes(0x0d), false, 'CR line ending found in main.ts');
  });
