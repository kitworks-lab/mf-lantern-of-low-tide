// Narrative data, rooms, hotspots, clues, items, and memory-aware dialogue for Lantern of Low Tide.

export const ITEMS = {
  sprats: { id: 'sprats', name: 'Smoked Sprats', shortName: 'Smoked Sprats', desc: "Beechwood-smoked silver sprats knotted on tarred twine. Smells strongly of a trawler's Sunday." },
  oil_can: { id: 'oil_can', name: 'Copper Oil Can', shortName: 'Copper Oil Can', desc: "Long-necked lampmaker's oiler brimming with pale rapeseed oil. Built for stubborn ironwork." },
  loupe: { id: 'loupe', name: 'Brass Loupe', shortName: 'Brass Loupe', desc: "Barnaby Vane's ground-crystal 3x focusing lens. Its brass collar matches the Fresnel prism carriage." },
  almanac: { id: 'almanac', name: 'Tide Almanac', shortName: 'Tide Almanac', desc: 'Oakhaven 1912 Tide Table: Low Tide = IV Fathoms, Mail-Ferry Horn = II Short Blasts, Fog Glass = Amber.' },
};

export const CLUES = {
  pip_trade: { id: 'pip_trade', title: "Pip's Shiny Bargain", tag: 'Quay', text: 'Barnaby says Pip the gull snatched his Brass Loupe and only drops shiny loot for Smoked Sprats from the Boathouse.' },
  fathom_iv: { id: 'fathom_iv', title: 'Low Tide: IV Fathoms', tag: 'Chart', text: "The Salt Boathouse Tide-Chart marks tonight's low-water bar at IV Fathoms across the harbor sill." },
  horn_ii: { id: 'horn_ii', title: 'Sable Wren: II Short Blasts', tag: 'Signal', text: 'The approaching mail-ferry Sable Wren sounds II Short Blasts—her pulse code on the Fresnel drum.' },
  amber_filter: { id: 'amber_filter', title: 'Fog Glass: Amber Filter', tag: 'Optics', text: 'At low-tide mist, the Almanac and Sable both specify the Amber Filter to cut haze without blinding the helm.' },
  shutter_oil: { id: 'shutter_oil', title: 'Seized Shutter Gear', tag: 'Lantern', text: "The dome's storm-shutter pinion is rusted solid; it needs thin oil from the Boathouse Copper Oil Can." },
  loupe_lens: { id: 'loupe_lens', title: 'Missing Focusing Lens', tag: 'Optics', text: 'The Fresnel carriage has an empty brass collar ground to take a 3x Brass Loupe before the lamp can ignite.' },
};

export const ROOMS = {
  quay: {
    id: 'quay', title: 'Oakhaven Quay', subtitle: 'Golden-Hour Dusk · Low Tide Watch',
    walkBounds: { xMin: 170, xMax: 1110, yMin: 472, yMax: 586 }, scaleRange: { min: 0.78, max: 1.04 },
    hotspots: [
      { id: 'boathouse_door', name: 'Boathouse Timber Door', verb: 'Enter', cursor: 'door', rect: [78, 252, 134, 240], stand: [224, 518, -1], glint: [146, 360] },
      { id: 'tide_bell', name: 'Brass Tide-Bell', verb: 'Examine', cursor: 'eye', rect: [478, 206, 114, 234], stand: [462, 514, 1], glint: [534, 294] },
      { id: 'ferry_horizon', name: 'Harbor & Sable Wren', verb: 'Look out', cursor: 'eye', rect: [286, 146, 178, 136], stand: [388, 492, -1], glint: [378, 214] },
      { id: 'barnaby', name: 'Barnaby Vane', verb: 'Talk to', cursor: 'talk', rect: [656, 298, 126, 224], stand: [604, 534, 1], glint: [718, 344] },
      { id: 'bait_crate', name: 'Bait Crate & Pip the Gull', verb: 'Examine', cursor: 'hand', rect: [834, 372, 138, 136], stand: [792, 536, 1], glint: [902, 412] },
      { id: 'lantern_steps', name: 'Stone Lantern Steps', verb: 'Climb to', cursor: 'door', rect: [1048, 200, 178, 302], stand: [1038, 516, 1], glint: [1132, 348] },
    ],
  },
  boathouse: {
    id: 'boathouse', title: 'The Salt Boathouse', subtitle: 'Timber Workshop & Toll Counter',
    walkBounds: { xMin: 185, xMax: 840, yMin: 486, yMax: 588 }, scaleRange: { min: 0.84, max: 1.06 },
    hotspots: [
      { id: 'quay_door', name: 'Quay Timber Door', verb: 'Return to', cursor: 'door', rect: [52, 204, 138, 304], stand: [210, 532, -1], glint: [132, 356] },
      { id: 'sprat_rack', name: 'Hanging Sprat Rack', verb: 'Take from', cursor: 'hand', rect: [224, 220, 152, 168], stand: [302, 520, -1], glint: [304, 304] },
      { id: 'oil_can_shelf', name: 'Copper Oil Can', verb: 'Take', cursor: 'hand', rect: [348, 344, 114, 108], stand: [414, 518, 1], glint: [398, 386] },
      { id: 'tide_chart', name: 'Tide-Chart & Almanac', verb: 'Read', cursor: 'eye', rect: [494, 288, 222, 166], stand: [604, 514, 1], glint: [606, 366] },
      { id: 'sable', name: 'Sable the Clockwork Clerk', verb: 'Talk to', cursor: 'talk', rect: [834, 232, 212, 258], stand: [760, 534, 1], glint: [936, 306] },
    ],
  },
  lantern: {
    id: 'lantern', title: 'Prism Lantern Room', subtitle: 'Glass Lighthouse Dome · High Watch',
    walkBounds: { xMin: 175, xMax: 1090, yMin: 492, yMax: 586 }, scaleRange: { min: 0.82, max: 1.05 },
    hotspots: [
      { id: 'spiral_stairs', name: 'Spiral Iron Stairs', verb: 'Descend to', cursor: 'door', rect: [62, 316, 146, 230], stand: [212, 540, -1], glint: [134, 412] },
      { id: 'shutter_gear', name: 'Seized Shutter Gear', verb: 'Inspect', cursor: 'gear', rect: [238, 258, 144, 216], stand: [324, 532, -1], glint: [308, 344] },
      { id: 'fresnel_rig', name: 'Fresnel Prism Rig', verb: 'Align', cursor: 'gear', rect: [472, 148, 240, 344], stand: [426, 536, 1], glint: [592, 294] },
      { id: 'harbor_window', name: 'Harbor Telescope Window', verb: 'Peer through', cursor: 'eye', rect: [786, 158, 224, 214], stand: [842, 524, 1], glint: [894, 258] },
      { id: 'keepers_log', name: "Keeper's Logbook", verb: 'Read', cursor: 'eye', rect: [1016, 364, 186, 154], stand: [988, 538, 1], glint: [1106, 424] },
    ],
  },
};

export const EXAMINE_LINES = {
  tide_bell: [
    "Cast in 1884: 'RING ONCE FOR FOG, TWICE FOR ROYAL MAIL, THRICE IF BARNABY LOST HIS HAT.' The lanyard hangs ready.",
    'If you pull the lanyard, half of Oakhaven will know the Inspector of Signals is awake—especially Sable inside the Boathouse.',
    'The bronze clapper still carries salt patina and one furious dent from a seagull with poor impulse control.',
  ],
  ferry_horizon: {
    unlit: [
      'Beyond the dark breakwater, the mail-ferry Sable Wren holds station in the low-tide fog, her bow lamp winking nervously.',
      'Across the water come two crisp, unmistakable puffs of steam from her horn: II short blasts. She is waiting for the Prism Lantern.',
      'Even at four fathoms of ebb water, the harbor mouth is narrow. Without the amber beacon, Captain Finch will never risk the sill.',
    ],
    lit: [
      'Bathed in warm amber prism light, the Sable Wren steams cleanly past the granite breakwater with her portholes glowing like hearth-fire.',
      'Two celebratory horn blasts echo off the cliffs. The mail sacks will be dry tonight after all.',
    ],
  },
  bait_crate: {
    guarded: [
      'A salt-bleached bait crate—and perched atop it like a tiny feathered landlord is Pip the gull, one webbed foot clamped over a gleaming Brass Loupe.',
      'Pip tilts a suspicious yellow eye at you. Reaching bare-handed for that loupe looks like an excellent way to lose a knuckle.',
      "A tiny crimson band wraps Pip's ankle. Clearly a creature of refined tastes and zero respect for Admiralty property.",
    ],
    fed: [
      'Pip hops cheerfully beside the crate, guarding a tail of beechwood-smoked sprat with the pride of a harbor baron.',
      'No loupe left here—just herring scales, stray feathers, and the faint scent of smug diplomacy.',
    ],
  },
  sprat_rack: {
    full: [
      'Rows of beechwood-smoked sprats hang on wrought-iron hooks. One bundled string on tarred twine is easy to slip into your satchel.',
      'The aroma alone could summon every seabird within three nautical miles.',
    ],
    empty: [
      'Two spare bundles of sprats remain on the outer hooks, leaving the middle hook bare. Sable keeps the ledger tight, though she never counts the odd sprat.',
      "A chalk tally on the beam reads: 'Lost to gulls: 41. Lost to Barnaby: 19.'",
    ],
  },
  oil_can_shelf: {
    full: [
      'A long-necked Copper Oil Can sits beside spare lamp wicks, brimming with thin clear rapeseed oil.',
      "Stamped on its base: 'For stubborn shutters, seized gears, and stiff harbormasters.'",
    ],
    empty: [
      'An oily brass ring marks where the Copper Oil Can rested. Spare wicks and polished glass chimneys crowd the rest of the shelf.',
      "Someone labeled the next jar 'Emergency Kettle Grease — Do Not Confuse With Rum.'",
    ],
  },
  tide_chart: [
    "A salt-curled chart of Oakhaven Bay pinned above a brass ledge. Red ink rings tonight's low tide at IV Fathoms, with 'Sable Wren · II Short Blasts · Amber Glass' underlined twice.",
    "In the margin, Sable has penciled a tiny mechanical diagram showing how Barnaby's 3x Brass Loupe matches the Fresnel prism collar to the millimeter.",
    "Another margin note reads: 'Barnaby claims IV Fathoms is three-and-a-half after supper. The moon disagrees.'",
  ],
  shutter_gear: {
    seized: [
      'The heavy brass pinion that opens the seaward storm-shutters is fused in orange salt-rust. Pulling dry will only shear a tooth—it needs light oil.',
      "A copper plate bolted beside the crank reads: 'OIL MONTHLY. Last Oiled: Barnaby's Hat Trick, 1909.'",
      'Through the narrow slat gap you can barely glimpse the moonlit breakwater. Freeing this gear will open the entire seaward arc.',
    ],
    oiled: [
      'Slick with clear rapeseed oil, the bronze gear teeth gleam cleanly. The storm-shutters stand folded wide to the night sea.',
      'Not even a squeak remains. Sable would begrudgingly grade this lubrication nine out of ten.',
    ],
  },
  fresnel_rig: [
    'The tiered Fresnel catadioptric drum hangs poised over its oil-mantle burner. Three concentric brass rings set Fathom Depth, Horn Pulse, and Fog Filter—above an empty focusing collar.',
    'Every optical clue points here: check the Tide Almanac for Fathoms, Pulse, and Glass, free the storm-shutter, and seat a focusing loupe in the collar.',
  ],
  harbor_window: {
    closed: [
      'Heavy iron storm-shutters block most of the glass dome. Only a thin crescent of moonlit water peeks through the slats.',
      "You catch a faint double-puff from the Sable Wren's whistle out beyond the fogbank. First, get these shutters open.",
    ],
    open: [
      'With the shutters folded wide, the brass spyglass frames the Sable Wren riding the swell beyond the breakwater—waiting on IV-fathom clearance and two short amber flashes.',
      'Moonlight silvers the kelp beds below. One clean beam from the prism rig will bring her right through the tide-gate.',
    ],
    lit: [
      'The golden Fresnel beam cuts a crisp lane across the waves. Through the spyglass you can see Captain Finch tipping his cap from the wheelhouse!',
      'Not a single shoal left in shadow. That is what an Inspector of Signals likes to see.',
    ],
  },
  keepers_log: [
    "Entry, 14 Oct 1898: 'Clockwork Clerk Sable billed the lighthouse half a farthing for spilled lamp oil. Declared formal cold war until apology received.'",
    "Entry, 2 Nov 1907: 'Sable left fresh smoked sprats by my door during the gale. Refused to admit it. Left a polished brass gear on her counter in retaliation.'",
    "Latest entry, tonight: 'Damned gull Pip lifted my 3x Brass Loupe right off the prism tray. If Inspector Sol arrives before low tide, pray she brings better luck than mine.'",
  ],
};

export function getDynamicHotspotVerb(state, h) {
  if (state.selectedItem) return `Use ${ITEMS[state.selectedItem].shortName} on`;
  const map = {
    bait_crate: state.flags.pipFed ? 'Examine' : 'Check',
    sprat_rack: state.flags.spratsTaken ? 'Examine' : 'Take',
    oil_can_shelf: state.flags.oilTaken ? 'Examine' : 'Take',
    tide_chart: state.flags.almanacTaken ? 'Examine' : 'Read & Take',
    tide_bell: state.flags.bellRung ? 'Ring again' : 'Examine',
    shutter_gear: state.flags.shutterOiled ? 'Examine' : 'Inspect',
    fresnel_rig: state.flags.beaconLit ? 'Admire' : 'Align',
  };
  return map[h.id] || h.verb;
}

const barnabyNode = (mood, text, choices, extra) => ({ speaker: 'Barnaby Vane', portrait: 'barnaby', mood, text, choices, ...extra });
const sableNode = (mood, text, choices, extra) => ({ speaker: 'Sable · Clockwork Clerk', portrait: 'sable', mood, text, choices, ...extra });

export function buildBarnabyDialogue(state, nodeId = 'root') {
  const m = state.memory;

  if (nodeId === 'root') {
    if (m.beaconLit) {
      const extra = m.spokePolitely
        ? ' Even Sable rang her copper bell twice from the Boathouse—first civil salute in fourteen years!'
        : ' Even Sable poked a brass finger out the window to check the beam angle!';
      return barnabyNode('happy',
        `By the salt-stained saints, Maren—you lit the Prism Lantern! You bribed Pip with sprats, freed my rusted shutter, and dialed the low-tide beam to the inch.${extra}`,
        [
          { id: 'finale_loupe', label: 'Your Brass Loupe did the real heavy lifting, Barnaby.' },
          { id: 'finale_sable', label: 'You and Sable might finally declare a truce tonight.' },
          { id: 'close', label: "I'll watch the Sable Wren dock." },
        ]);
    }
    const text = m.talkedBarnaby === 0
      ? "Evening, Inspector Sol. Storm fog's rolling over the low-tide bar, the Sable Wren is idling outside the breakwater, and our Prism Lantern is blind as a pickled cod."
      : m.fedPip && m.oiledShutter
        ? "Back on the planks, Maren? Heard the shutter groan open upstairs, and I see Pip's chewing sprats instead of my Brass Loupe. You're halfway to saving my pension!"
        : m.fedPip
          ? "Well bless my muttonchops—you actually out-negotiated Pip for my Brass Loupe! Never thought I'd see that bird settle out of court."
          : m.oiledShutter
            ? 'Ha! I heard the dome shutter swing free from down here. Good oil work, Inspector—now we only need my focusing lens back from that feathered highwayman.'
            : m.rangBell
              ? 'Easy on that brass bell, Inspector! You nearly shook the barnacles off the pier—and you definitely woke Sable inside the Boathouse.'
              : m.readAlmanac
                ? "Got Sable's Tide Almanac tucked under your cape, eh? Good—her numbers are dry as biscuit, but they never lie about the harbor bar."
                : "Still pacing the quay, Inspector? The Sable Wren won't cross the shoal till that Prism Lantern wakes up.";

    const choices = [];
    if (!m.fedPip) choices.push({ id: 'ask_pip', label: 'What happened to the lighthouse focusing lens?' });
    else if (!m.returnedLoupeMentioned) choices.push({ id: 'mention_loupe', label: 'I recovered your Brass Loupe from Pip.' });
    choices.push({ id: 'ask_ferry', label: 'What signal is the mail-ferry Sable Wren expecting?' });
    choices.push({ id: 'ask_sable', label: m.askedFeud ? 'I read your logbook—still feuding with Sable over half a farthing?' : 'Who minds the Salt Boathouse across the quay?' });
    choices.push({ id: 'close', label: 'Leave Barnaby to his pipe.' });
    return barnabyNode(m.fedPip ? 'warm' : 'grumpy', text, choices);
  }

  if (nodeId === 'ask_pip') {
    return barnabyNode('grumpy',
      'Pip the gull swooped through the dome and lifted my 3x Brass Loupe straight off the Fresnel collar! That rogue sits right on the bait crate, and he only trades shiny treasure for Smoked Sprats from the Boathouse.',
      [
        { id: 'ask_ferry', label: 'And what signal does the Sable Wren need?' },
        { id: 'ask_sable', label: 'Will the Boathouse clerk part with a bundle of sprats?' },
        { id: 'close', label: "I'll pay the Boathouse a visit." },
      ], { clues: ['pip_trade', 'loupe_lens'] });
  }
  if (nodeId === 'mention_loupe') {
    return barnabyNode('warm',
      'Ha! Look at that crystal gleam—not even a beak-scratch on her! Carry my Brass Loupe up the stone steps and slot it straight into the Fresnel carriage collar.',
      [{ id: 'ask_ferry', label: "Remind me of the Sable Wren's signal code." }, { id: 'close', label: 'Heading up to the Lantern Room.' }],
      { setMemory: { returnedLoupeMentioned: true }, clues: ['loupe_lens'] });
  }
  if (nodeId === 'ask_ferry') {
    return barnabyNode('warm',
      "Listen over the swell: two crisp blasts on her steam horn—II Short Blasts for the pulse ring. Check the Boathouse Tide-Chart for tonight's exact low-tide fathoms and fog glass.",
      [...(!m.fedPip ? [{ id: 'ask_pip', label: 'And the missing focusing lens?' }] : []), { id: 'ask_sable', label: 'Tell me about the Boathouse.' }, { id: 'close', label: 'Got it. Back to work.' }],
      { clues: ['horn_ii'] });
  }
  if (nodeId === 'ask_sable') {
    return barnabyNode(m.askedFeud ? 'warm' : 'grumpy',
      m.askedFeud
        ? "Half a farthing of lamp oil in ninety-eight, Maren—it was the principle! Though I suppose a sharp clockwork clerk who remembers to stock the Copper Oil Can isn't all bad."
        : 'Sable—an Admiralty brass clockwork toll-clerk with a memory sharper than a filleting knife. Mind your manners in there; she keeps the Smoked Sprats, the Tide-Chart, and the only decent Copper Oil Can on the pier.',
      [{ id: 'ask_ferry', label: 'What signal is the Sable Wren expecting?' }, { id: 'close', label: "I'll mind my manners with Sable." }],
      { clues: ['shutter_oil'] });
  }
  if (nodeId === 'finale_loupe') {
    return barnabyNode('happy', "Keep the credit, Inspector. Pip's already eyeing my brass pocket-watch, so I'll keep the loupe bolted firmly inside the lighthouse dome where it belongs!", [{ id: 'close', label: 'Fair winds, Barnaby.' }]);
  }
  return barnabyNode('happy', 'Fourteen years is a tidy stretch for a maritime grudge. Tomorrow morning I might even owe her half a farthing—with interest in beechwood sprats.', [{ id: 'close', label: "I'd pay to see that." }]);
}

export function buildSableDialogue(state, nodeId = 'root') {
  const m = state.memory;

  if (nodeId === 'root') {
    if (m.beaconLit) {
      return sableNode('warm',
        'Tick-chime! Photometric sensors confirm an immaculate Amber beam at IV Fathoms and II Pulses. Inspector Sol, my brass ledger records zero errors—and Barnaby just waved his cap at my window.',
        [{ id: 'sable_truce', label: 'Will you forgive his half-farthing debt at last?' }, { id: 'close', label: 'A pleasure working with you, Sable.' }]);
    }
    const lines = [
      m.fedPip
        ? "Tick-clack, Inspector Sol. The gull Pip ceased shrieking over the pier—I calculate you traded my smoked sprats for Barnaby's brass loupe."
        : m.talkedSable === 0
          ? 'Tick-clack. Good evening, Inspector Maren Sol. Welcome to the Salt Boathouse—please refrain from dripping seawater upon the 1912 Toll Ledger.'
          : 'Tick-whir. Returned to consult the Boathouse archives, Inspector Sol?',
    ];
    if (m.rangBell && m.talkedSable <= 2) lines.push('And yes, my acoustic springs registered you tolling the quay bell with theatrical enthusiasm.');
    else if (m.oiledShutter) lines.push('My barometer notes a crisp sea-draught from the tower—you oiled the seized dome shutter.');
    else if (m.readAlmanac) lines.push('I see you took the Tide Almanac—splendid, someone on this quay finally respects calibrated figures.');

    return sableNode(m.spokePolitely || m.fedPip ? 'warm' : 'strict', lines.join(' '), [
      { id: 'polite_optics', label: m.spokePolitely ? 'Confirm the fog-filter optics for the Fresnel rig.' : "Your ledgers are spotless, Sable—what filter cuts tonight's fog?" },
      { id: 'ask_chart', label: "Walk me through tonight's Tide-Chart and Sable Wren code." },
      { id: 'ask_barnaby_feud', label: m.fedPip ? "Barnaby's loupe fits the Fresnel collar—did you measure it yourself?" : 'Barnaby mentioned a dispute over lamp oil and his Brass Loupe.' },
      { id: 'close', label: "I'll get back to the pier." },
    ]);
  }

  if (nodeId === 'polite_optics') {
    return sableNode('warm',
      'Whir-ding! Politeness is logged with delight, Inspector. For low-tide mist, engage the Amber Glass filter—Clear glares off the fogbank, and Red is reserved for quarantine. Take my Copper Oil Can on the shelf if the dome shutter resists.',
      [
        { id: 'ask_chart', label: 'And the fathom and pulse settings?' },
        { id: 'ask_barnaby_feud', label: "You still look out for Barnaby's lighthouse, don't you?" },
        { id: 'close', label: 'Thank you, Sable.' },
      ], { setMemory: { spokePolitely: true }, clues: ['amber_filter'] });
  }
  if (nodeId === 'ask_chart') {
    return sableNode('strict',
      'Precise figures only: Low Tide depth stands at IV Fathoms. The mail-ferry Sable Wren is signaling II Short Blasts. Pair those rings with Amber Glass and a seated focusing loupe, and the beacon locks true.',
      [{ id: 'polite_optics', label: 'Thank you—your calibration saves ships.' }, { id: 'close', label: 'Everything is clear.' }],
      { clues: ['fathom_iv', 'horn_ii', 'amber_filter'] });
  }
  if (nodeId === 'ask_barnaby_feud') {
    const extra = m.fedPip
      ? "Naturally I measured Barnaby's 3x Brass Loupe—and left the spare sprats within reach of anyone clever enough to outwit a gull."
      : 'Barnaby owes one half-farthing for oil spilled in 1898. Still, I keep smoked sprats on the hook because Pip robs him every autumn.';
    return sableNode('warm',
      `Click-chuckle. ${extra} Do not tell him I said so; a fourteen-year feud keeps his joints nimble.`,
      [{ id: 'polite_optics', label: "Your secret is safe in my inspector's notebook." }, { id: 'close', label: "I'll keep your feud intact." }],
      { setMemory: { askedFeud: true, ...(m.fedPip ? { returnedLoupeMentioned: true } : {}) }, clues: ['pip_trade', 'loupe_lens'] });
  }
  return sableNode('warm', "Ledger updated: Debt of one half-farthing marked 'Paid in Full by Fine Seamanship.' Though I shall still charge him double if Pip steals my quill.", [{ id: 'close', label: 'Goodnight, Sable.' }]);
}
