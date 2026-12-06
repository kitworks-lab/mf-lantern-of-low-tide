// Pure, deterministic game state and puzzle engine (zero DOM dependencies for headless testing).

import {
  CLUES, EXAMINE_LINES, ITEMS, ROOMS, buildBarnabyDialogue, buildSableDialogue, getDynamicHotspotVerb,
} from './story.js';

export const FRESNEL_SOLUTION = { fathom: 4, pulse: 2, filter: 'amber' };

const DOORS = {
  boathouse_door: ['boathouse', 220, 536, 1, "Tarred oak planks painted 'SALT BOATHOUSE · TOLLS & TIDES'. Warm tallow-lamp light spills under the lintel."],
  lantern_steps: ['lantern', 226, 542, 1, 'Weathered granite steps curling up into the octagonal glass dome of the Prism Lantern.'],
  quay_door: ['quay', 236, 524, 1, 'Sturdy timber door leading back out to Oakhaven Quay and the salt breeze.'],
  spiral_stairs: ['quay', 1018, 522, -1, 'Cast-iron treads spiraling back down to Oakhaven Quay.'],
};

const BARNABY_ITEMS = {
  loupe: ['warm', "My 3x Brass Loupe! Keep hold of it, Inspector—carry it straight up the stone steps and mount it in the Fresnel collar so we can bring the Sable Wren home!"],
  sprats: ['warm', "Smoked sprats! Tempting, Maren, but offer those to Pip on the bait crate—he's the thief sitting on my Brass Loupe."],
  oil_can: ['grumpy', 'My knees squeak, Inspector, not my elbows! Save that Copper Oil Can for the seized storm-shutter gear up in the Lantern Room.'],
  almanac: ['warm', "IV Fathoms at low tide, II Short Blasts for the Sable Wren, and Amber Glass for fog—just as Sable wrote it. Dial that into the Fresnel rig upstairs!"],
};

const SABLE_ITEMS = {
  loupe: ['warm', "Tick-chime! Barnaby's 3x Brass Loupe, recovered intact from the gull. Take it up to the Prism Lantern Room—it locks directly into the Fresnel focusing collar."],
  oil_can: ['warm', 'My own escapement runs on refined clock oil, thank you, Inspector. That rapeseed oil is meant for the rusted shutter gear up in the dome.'],
  sprats: ['strict', 'Clockwork clerks do not digest smoked fish, Inspector. Pip the gull outside on the bait crate, however, treats them as legal tender.'],
  almanac: ['warm', 'My finest 1912 calligraphy. Keep it handy when aligning the Fresnel rings: IV Fathoms, II Pulses, Amber Filter.'],
};

export function createInitialState() {
  return {
    room: 'quay', started: false,
    player: { x: 344, y: 544, targetX: 344, targetY: 544, facing: 1, walking: false, walkPhase: 0, pendingAction: null },
    inventory: [], selectedItem: null, clues: [],
    flags: { spratsTaken: false, oilTaken: false, almanacTaken: false, pipFed: false, loupeTaken: false, shutterOiled: false, loupeMounted: false, beaconLit: false, bellRung: false },
    memory: { fedPip: false, returnedLoupeMentioned: false, readAlmanac: false, oiledShutter: false, rangBell: false, spokePolitely: false, beaconLit: false, talkedBarnaby: 0, talkedSable: 0, askedFeud: false },
    examCounts: {},
    fresnel: { open: false, fathom: 2, pulse: 1, filter: 'clear', statusMsg: 'Dial Fathom, Pulse & Fog Glass to match the clues.' },
    dialogue: { active: false, speaker: '', portrait: 'maren', mood: 'neutral', text: '', fullText: '', reveal: 0, choices: [], npc: null, nodeId: null },
    journalOpen: false, showHotspots: false, victoryOpen: false,
    transition: { active: false, alpha: 0, dir: 1, nextRoom: null, spawnX: 340, spawnY: 544, facing: 1 },
    toast: { text: '', timer: 0 },
    muted: false, time: 0, bellSwing: 0, beaconSweep: 0.4,
    dust: [], ripples: [], soundQueue: [],
  };
}

export const queueSound = (state, name) => { state.soundQueue.push(name); };
export const showToast = (state, text) => { state.toast.text = text; state.toast.timer = 3.2; };
export const hasItem = (state, id) => state.inventory.includes(id);

export function addItem(state, id) {
  if (!ITEMS[id] || hasItem(state, id)) return false;
  state.inventory.push(id);
  showToast(state, `Acquired: ${ITEMS[id].name}`);
  queueSound(state, 'pickup');
  return true;
}

export function removeItem(state, id) {
  const idx = state.inventory.indexOf(id);
  if (idx === -1) return false;
  state.inventory.splice(idx, 1);
  if (state.selectedItem === id) state.selectedItem = null;
  return true;
}

export function addClue(state, id) {
  if (!CLUES[id] || state.clues.includes(id)) return false;
  state.clues.push(id);
  showToast(state, `Clue Noted: ${CLUES[id].title}`);
  return true;
}

export function nextExamineLine(state, key, lines) {
  const n = state.examCounts[key] ?? 0;
  state.examCounts[key] = n + 1;
  return lines[Math.min(n, lines.length - 1)];
}

export function openDialogue(state, p) {
  const fullText = p.text ?? '';
  state.dialogue = {
    active: true, speaker: p.speaker ?? 'Maren Sol', portrait: p.portrait ?? 'maren', mood: p.mood ?? 'neutral',
    text: p.instant ? fullText : '', fullText, reveal: p.instant ? fullText.length : 0,
    choices: p.choices ?? [], npc: p.npc ?? null, nodeId: p.nodeId ?? null,
  };
  if (p.clues) for (const c of p.clues) addClue(state, c);
  if (p.setMemory) Object.assign(state.memory, p.setMemory);
}

const say = (state, text, instant, extra) => openDialogue(state, { speaker: 'Maren Sol', portrait: 'maren', text, instant, ...extra });

export function closeDialogue(state) {
  Object.assign(state.dialogue, { active: false, choices: [], npc: null, nodeId: null });
}

export function finishOrCloseDialogue(state) {
  if (!state.dialogue.active) return;
  if (state.dialogue.reveal < state.dialogue.fullText.length) {
    state.dialogue.reveal = state.dialogue.fullText.length;
    state.dialogue.text = state.dialogue.fullText;
  } else if (!state.dialogue.choices.length) closeDialogue(state);
}

export function getRoomHotspots(state) {
  const r = ROOMS[state.room];
  return r ? r.hotspots.map((h) => ({ ...h, displayVerb: getDynamicHotspotVerb(state, h) })) : [];
}

export function moveToRoom(state, roomId, spawnX, spawnY, facing = 1, instant = false) {
  if (!ROOMS[roomId]) return;
  closeDialogue(state);
  state.fresnel.open = false;
  state.selectedItem = null;
  state.player.pendingAction = null;
  state.player.walking = false;
  if (instant) {
    state.room = roomId;
    Object.assign(state.player, { x: spawnX, y: spawnY, targetX: spawnX, targetY: spawnY, facing });
    Object.assign(state.transition, { active: false, alpha: 0 });
    return;
  }
  state.transition = { active: true, alpha: 0, dir: 1, nextRoom: roomId, spawnX, spawnY, facing };
  queueSound(state, 'door');
}

export function chooseDialogueOption(state, idx, instant = false) {
  if (!state.dialogue.active) return false;
  const choice = state.dialogue.choices[idx];
  if (!choice) return false;
  queueSound(state, 'click');
  if (choice.id === 'close') { closeDialogue(state); return true; }
  const builder = state.dialogue.npc === 'barnaby' ? buildBarnabyDialogue : state.dialogue.npc === 'sable' ? buildSableDialogue : null;
  if (builder) openDialogue(state, { ...builder(state, choice.id), npc: state.dialogue.npc, nodeId: choice.id, instant });
  else closeDialogue(state);
  return true;
}

export function inspectInventoryItem(state, itemId, instant = false) {
  const item = ITEMS[itemId];
  if (!item) return;
  let extra = '';
  if (itemId === 'almanac') { addClue(state, 'fathom_iv'); addClue(state, 'horn_ii'); addClue(state, 'amber_filter'); }
  else if (itemId === 'loupe') { addClue(state, 'loupe_lens'); extra = ' Holding it up, the bevel matches the empty prism collar in the Lantern Room.'; }
  say(state, `${item.desc}${extra}`, instant);
}

export function interactWithHotspot(state, id, mode = 'default', instant = false) {
  const examineOnly = mode === 'examine';
  const item = examineOnly ? null : state.selectedItem;

  if (DOORS[id]) {
    const [nextRoom, sx, sy, facing, desc] = DOORS[id];
    if (!examineOnly && !item) { moveToRoom(state, nextRoom, sx, sy, facing, instant); return true; }
    say(state, desc, instant);
    return true;
  }

  if (id === 'barnaby') {
    if (item && BARNABY_ITEMS[item]) {
      state.selectedItem = null;
      if (item === 'loupe') { state.memory.returnedLoupeMentioned = true; addClue(state, 'loupe_lens'); }
      const [mood, text] = BARNABY_ITEMS[item];
      openDialogue(state, { speaker: 'Barnaby Vane', portrait: 'barnaby', mood, text, instant });
      return true;
    }
    if (examineOnly) { say(state, 'Harbormaster Barnaby Vane—silver muttonchops, salt-stiff peacoat, and a briar pipe that has outlived three admirals.', instant); return true; }
    const dlg = buildBarnabyDialogue(state, 'root');
    state.memory.talkedBarnaby += 1;
    openDialogue(state, { ...dlg, npc: 'barnaby', nodeId: 'root', instant });
    queueSound(state, 'talk');
    return true;
  }

  if (id === 'sable') {
    if (item && SABLE_ITEMS[item]) {
      state.selectedItem = null;
      if (item === 'loupe') state.memory.returnedLoupeMentioned = true;
      const [mood, text] = SABLE_ITEMS[item];
      openDialogue(state, { speaker: 'Sable · Clockwork Clerk', portrait: 'sable', mood, text, instant });
      return true;
    }
    if (examineOnly) { say(state, 'Sable, an Admiralty clockwork toll-clerk cast in verdigris copper and polished brass. Her twin dial-eyes tick gently as she weighs every word.', instant); return true; }
    const dlg = buildSableDialogue(state, 'root');
    state.memory.talkedSable += 1;
    openDialogue(state, { ...dlg, npc: 'sable', nodeId: 'root', instant });
    queueSound(state, 'clock');
    return true;
  }

  if (id === 'tide_bell') {
    if (examineOnly || (!state.flags.bellRung && !item && (state.examCounts.tide_bell ?? 0) === 0)) {
      say(state, nextExamineLine(state, 'tide_bell', EXAMINE_LINES.tide_bell), instant);
      return true;
    }
    state.flags.bellRung = true; state.memory.rangBell = true; state.bellSwing = 1.0;
    queueSound(state, 'bell');
    say(state, state.flags.beaconLit
      ? 'CLANG! A bright celebratory peal rolls over Oakhaven Harbor as the Sable Wren glides to her berth.'
      : 'CLANG! A resonant bronze peal rings over the fog-bank. Barnaby winces, and a faint indignant tick-chime answers from inside the Boathouse.', instant);
    return true;
  }

  if (id === 'ferry_horizon') {
    addClue(state, 'horn_ii');
    const k = state.flags.beaconLit ? 'lit' : 'unlit';
    say(state, nextExamineLine(state, `ferry_${k}`, EXAMINE_LINES.ferry_horizon[k]), instant);
    return true;
  }

  if (id === 'bait_crate') {
    if (item === 'sprats' && !state.flags.pipFed) {
      removeItem(state, 'sprats');
      Object.assign(state.flags, { pipFed: true, loupeTaken: true });
      state.memory.fedPip = true;
      addItem(state, 'loupe'); addClue(state, 'loupe_lens');
      queueSound(state, 'gull');
      say(state, "Pip eyes the Smoked Sprats, lets out a triumphant squawk, and hops aside in a flurry of silver feathers. You scoop up Barnaby's gleaming Brass Loupe before he reconsiders!", instant);
      return true;
    }
    if (item) {
      state.selectedItem = null;
      say(state, state.flags.pipFed ? 'Pip is already thoroughly occupied with his smoked sprats.' : 'Pip pecks dismissively at the air. Only Smoked Sprats will pry that Brass Loupe out from under his foot.', instant);
      return true;
    }
    if (!state.flags.pipFed) addClue(state, 'pip_trade');
    const k = state.flags.pipFed ? 'fed' : 'guarded';
    say(state, nextExamineLine(state, `crate_${k}`, EXAMINE_LINES.bait_crate[k]), instant);
    return true;
  }

  if (id === 'sprat_rack') {
    if (!examineOnly && !item && !state.flags.spratsTaken) {
      state.flags.spratsTaken = true; addItem(state, 'sprats');
      say(state, "You lift a bundle of Smoked Sprats off the iron hook. Sable's dial-eyes tick once in silent approval—gull bribery is an unofficial line item in Oakhaven.", instant);
      return true;
    }
    const k = state.flags.spratsTaken ? 'empty' : 'full';
    say(state, nextExamineLine(state, `sprats_${k}`, EXAMINE_LINES.sprat_rack[k]), instant);
    return true;
  }

  if (id === 'oil_can_shelf') {
    if (!examineOnly && !item && !state.flags.oilTaken) {
      state.flags.oilTaken = true; addItem(state, 'oil_can');
      say(state, "You pocket the Copper Oil Can. A gentle slosh confirms it's full of clear rapeseed oil—just the thing for rusted lighthouse gears.", instant);
      return true;
    }
    const k = state.flags.oilTaken ? 'empty' : 'full';
    say(state, nextExamineLine(state, `oil_${k}`, EXAMINE_LINES.oil_can_shelf[k]), instant);
    return true;
  }

  if (id === 'tide_chart') {
    state.memory.readAlmanac = true;
    addClue(state, 'fathom_iv'); addClue(state, 'horn_ii'); addClue(state, 'amber_filter');
    if (!examineOnly && !item && !state.flags.almanacTaken) {
      state.flags.almanacTaken = true; addItem(state, 'almanac');
      say(state, 'You study the pinned Tide-Chart and slip the leather-bound Tide Almanac into your satchel: Low Tide = IV Fathoms, Mail-Ferry Sable Wren = II Short Blasts, Fog Glass = Amber Filter.', instant);
      return true;
    }
    say(state, nextExamineLine(state, 'tide_chart', EXAMINE_LINES.tide_chart), instant);
    return true;
  }

  if (id === 'shutter_gear') {
    if (item === 'oil_can' && !state.flags.shutterOiled) {
      state.selectedItem = null; state.flags.shutterOiled = true; state.memory.oiledShutter = true;
      queueSound(state, 'oil');
      say(state, 'Three golden drops of rapeseed oil hiss into the seized pinion. With a gratifying metallic sigh, the storm-shutters fold wide—flooding the glass dome with moonlight and revealing the Sable Wren!', instant);
      return true;
    }
    if (item) {
      state.selectedItem = null;
      say(state, state.flags.shutterOiled ? 'The shutter gear is already oiled and standing wide open.' : "That won't budge rusted iron teeth. It needs thin oil from the Boathouse Copper Oil Can.", instant);
      return true;
    }
    if (!state.flags.shutterOiled) addClue(state, 'shutter_oil');
    const k = state.flags.shutterOiled ? 'oiled' : 'seized';
    say(state, nextExamineLine(state, `shutter_${k}`, EXAMINE_LINES.shutter_gear[k]), instant);
    return true;
  }

  if (id === 'fresnel_rig') {
    if (item === 'loupe') {
      state.selectedItem = null;
      if (!state.flags.loupeMounted) {
        removeItem(state, 'loupe'); state.flags.loupeMounted = true; queueSound(state, 'dial');
        state.fresnel.statusMsg = 'Brass Loupe seated! Dial rings and engage beacon.';
      }
      state.fresnel.open = true;
      say(state, "Barnaby's Brass Loupe clicks snugly into the Fresnel collar as if cast on the same lathe. Now to set Fathom, Pulse, and Fog Glass from the clues.", instant);
      return true;
    }
    if (item) {
      state.selectedItem = null;
      say(state, "That doesn't belong inside a precision Fresnel prism carriage. The empty collar is machined for a Brass Loupe.", instant);
      return true;
    }
    if (examineOnly) { addClue(state, 'loupe_lens'); say(state, nextExamineLine(state, 'fresnel_rig', EXAMINE_LINES.fresnel_rig), instant); return true; }
    if (state.flags.beaconLit) {
      say(state, 'The Fresnel prisms spin smoothly—IV Fathoms, II Short Pulses, warm Amber Glass—casting a golden lane right into Oakhaven Quay.', instant);
      return true;
    }
    addClue(state, 'loupe_lens'); state.fresnel.open = true; closeDialogue(state); queueSound(state, 'dial');
    return true;
  }

  if (id === 'harbor_window') {
    const k = state.flags.beaconLit ? 'lit' : state.flags.shutterOiled ? 'open' : 'closed';
    if (k !== 'closed') addClue(state, 'horn_ii');
    say(state, nextExamineLine(state, `win_${k}`, EXAMINE_LINES.harbor_window[k]), instant);
    return true;
  }

  if (id === 'keepers_log') {
    state.memory.askedFeud = true; addClue(state, 'pip_trade'); addClue(state, 'loupe_lens');
    openDialogue(state, { speaker: "Keeper's Logbook", portrait: 'barnaby', mood: 'grumpy', text: nextExamineLine(state, 'keepers_log', EXAMINE_LINES.keepers_log), instant });
    return true;
  }

  return false;
}

export function setFresnelSetting(state, key, value) {
  if (key === 'fathom' && value >= 1 && value <= 6) { state.fresnel.fathom = value; queueSound(state, 'dial'); }
  else if (key === 'pulse' && value >= 1 && value <= 3) { state.fresnel.pulse = value; queueSound(state, 'dial'); }
  else if (key === 'filter' && (value === 'clear' || value === 'amber' || value === 'red')) { state.fresnel.filter = value; queueSound(state, 'dial'); }
  const r = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  const f = state.fresnel;
  f.statusMsg = `Dialed ${r[f.fathom]} · ${r[f.pulse]} · ${f.filter[0].toUpperCase() + f.filter.slice(1)} — ${state.flags.loupeMounted ? 'ready to engage beacon.' : 'slot Brass Loupe to light beacon.'}`;
}

export function mountLoupeInFresnel(state) {
  if (state.flags.loupeMounted) return true;
  if (!hasItem(state, 'loupe')) {
    state.fresnel.statusMsg = "Collar empty — recover Barnaby's Brass Loupe from Pip.";
    return false;
  }
  removeItem(state, 'loupe'); state.flags.loupeMounted = true; queueSound(state, 'dial');
  state.fresnel.statusMsg = 'Brass Loupe seated! Ready to engage the beacon.';
  return true;
}

export function engageFresnel(state, instant = false) {
  if (state.flags.beaconLit) return true;
  if (!state.flags.shutterOiled) {
    addClue(state, 'shutter_oil');
    state.fresnel.statusMsg = 'Storm-shutters rusted shut! Oil Shutter Gear first.';
    queueSound(state, 'error'); return false;
  }
  if (!state.flags.loupeMounted) {
    if (hasItem(state, 'loupe')) mountLoupeInFresnel(state);
    else {
      addClue(state, 'loupe_lens');
      state.fresnel.statusMsg = 'Missing focusing lens — recover the Brass Loupe first.';
      queueSound(state, 'error'); return false;
    }
  }
  const wrong = [];
  if (state.fresnel.fathom !== FRESNEL_SOLUTION.fathom) wrong.push('Fathom Ring (check Boathouse chart)');
  if (state.fresnel.pulse !== FRESNEL_SOLUTION.pulse) wrong.push("Pulse Ring (check Sable Wren's horn)");
  if (state.fresnel.filter !== FRESNEL_SOLUTION.filter) wrong.push('Fog Glass (check Almanac/Sable)');
  if (wrong.length) {
    state.fresnel.statusMsg = `Misaligned — check ${wrong[0]}.`;
    queueSound(state, 'error'); return false;
  }

  state.flags.beaconLit = true; state.memory.beaconLit = true; state.fresnel.open = false;
  state.fresnel.statusMsg = 'Beacon locked! Golden amber sweep active across Oakhaven Harbor.';
  queueSound(state, 'beacon');
  moveToRoom(state, 'quay', 540, 538, 1, instant);
  state.victoryOpen = true;
  const finale = buildBarnabyDialogue(state, 'root');
  openDialogue(state, { speaker: finale.speaker, portrait: finale.portrait, mood: 'happy', text: finale.text, instant: true });
  return true;
}
