// Boot and turn orchestration: holds the duel state, routes input into the
// rules, animates the events the rules return, and runs Marisol's turn.
import { cardById } from './card-catalogue.js';
import {
  attackWith, createDuel, endTurn, openLanes, playCreature, playTrick,
} from './duel-rules.js';
import { planRivalTurn } from './opponent-brain.js';
import { renderDuelTable, renderTitleScreen } from './table-rendering.js';
import { bindInput } from './input-controls.js';
import { screenshotState, shotNameFromUrl } from './screenshot-states.js';
import {
  flashElement, launchLanternConfetti, shakeStage, spawnFloatingNumber, startFestivalBackdrop,
} from './animation-effects.js';
import {
  playCardSound, playDrawSound, playHealSound, playLossTone, playStrikeSound,
  playWardSound, playWinFanfare, soundIsMuted, toggleMute,
} from './sound-effects.js';

const stage = document.getElementById('stage');
const screen = document.getElementById('screen');
const canvas = document.getElementById('backdrop');
canvas.width = 1280;
canvas.height = 800;
startFestivalBackdrop(canvas);

let state = null;
let screenName = 'title';
const ui = {
  selectedHand: null, playableLanes: [], targetLanes: [], targetSide: null,
  canTargetFace: false, busy: false, showHelp: false, muted: false,
  hint: 'Click a glowing hand card, then a lane. Glowing creatures can strike.',
};

function fitStageToWindow() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStageToWindow);
fitStageToWindow();

function render() {
  screen.innerHTML = screenName === 'title' ? renderTitleScreen() : renderDuelTable(state, ui);
}

function clearSelection() {
  ui.selectedHand = null;
  ui.playableLanes = [];
  ui.targetLanes = [];
  ui.targetSide = null;
  ui.canTargetFace = false;
}

function startDuel(seed = Math.floor(Math.random() * 1e9)) {
  state = createDuel(seed);
  screenName = 'duel';
  ui.busy = false;
  ui.showHelp = false;
  clearSelection();
  ui.hint = 'Round 1: you have 1 lantern. Light a cheap card, then END TURN.';
  render();
}

function slotElement(side, lane) {
  return screen.querySelector(`[data-side="${side}"][data-lane="${lane}"]`);
}

function keeperElement(who) {
  return screen.querySelector(`[data-keeper="${who}"]`);
}

function centreOf(el) {
  if (!el) return { x: 640, y: 400 };
  const stageRect = stage.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  return {
    x: (rect.left + rect.width / 2 - stageRect.left) / scale,
    y: (rect.top + rect.height / 2 - stageRect.top) / scale,
  };
}

// Turns rule events into floating numbers, flashes, shakes and sounds.
function animateEvents(events) {
  for (const event of events || []) {
    if (event.type === 'damage' || event.type === 'faceDamage') {
      const el = event.type === 'damage' ? slotElement(event.who, event.lane) : keeperElement(event.who);
      const at = centreOf(el);
      spawnFloatingNumber(stage, at.x, at.y - 30, `-${event.amount}`, 'damage');
      flashElement(el);
      playStrikeSound(event.amount >= 4);
      if (event.amount >= 4) shakeStage(stage, event.amount >= 6 ? 1.6 : 1);
    } else if (event.type === 'heal') {
      const at = centreOf(keeperElement(event.who));
      spawnFloatingNumber(stage, at.x, at.y - 30, `+${event.amount} ♥`, 'heal');
      playHealSound();
    } else if (event.type === 'wardPop') {
      const at = centreOf(slotElement(event.who, event.lane));
      spawnFloatingNumber(stage, at.x, at.y - 30, 'WARD!', 'ward');
      playWardSound();
    } else if (event.type === 'resonance') {
      const at = centreOf(slotElement(event.who, event.lane));
      spawnFloatingNumber(stage, at.x, at.y - 44, 'RESONANCE +1/+1', 'resonance');
    } else if (event.type === 'play' || event.type === 'trick') {
      playCardSound(cardById(event.cardId).guild);
      flashElement(slotElement(event.who, event.lane), 'play-glow');
    } else if (event.type === 'attack') {
      flashElement(slotElement(event.who, event.lane), 'attack-lunge');
    } else if (event.type === 'death') {
      const at = centreOf(slotElement(event.who, event.lane));
      spawnFloatingNumber(stage, at.x, at.y - 20, '💨 goes dark', 'death');
    } else if (event.type === 'draw') {
      playDrawSound();
    } else if (event.type === 'secondWind') {
      const at = centreOf(keeperElement(event.who));
      spawnFloatingNumber(stage, at.x, at.y - 44, 'SECOND WIND +2 cards', 'resonance');
      playHealSound();
    }
  }
}

function afterAction(events) {
  clearSelection();
  render();
  animateEvents(events);
  if (state.winner === 'player') {
    playWinFanfare();
    launchLanternConfetti(stage);
  } else if (state.winner === 'rival') {
    playLossTone();
    shakeStage(stage, 1.4);
  }
}

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

async function runRivalTurn() {
  ui.busy = true;
  ui.hint = 'Marisol plays — watch her intent come true, or not.';
  render();
  await wait(650);
  const batches = planRivalTurn(state);
  for (const events of batches) {
    render();
    animateEvents(events);
    await wait(720);
    if (state.winner) break;
  }
  if (!state.winner) {
    endTurn(state);
    ui.hint = `Round ${state.round}: ${state.player.lanterns} lanterns. Counter her intent!`;
  }
  ui.busy = false;
  clearSelection();
  render();
  if (state.winner) afterAction([]);
}

function selectHandCard(index) {
  if (screenName !== 'duel' || ui.busy || state.active !== 'player' || state.winner) return;
  const cardId = state.player.hand[index];
  if (!cardId) return;
  const card = cardById(cardId);
  if (card.cost > state.player.lanterns) {
    ui.hint = `${card.name} costs ${card.cost} lanterns — you have ${state.player.lanterns}.`;
    render();
    return;
  }
  if (ui.selectedHand === index) { clearSelection(); render(); return; }
  clearSelection();
  ui.selectedHand = index;
  if (card.kind === 'creature') {
    ui.playableLanes = openLanes(state, 'player');
    ui.hint = ui.playableLanes.length
      ? `${card.name}: click a glowing lane (Z X C). Same guild as your last card = Resonance +1/+1.`
      : 'All your lanes are full — strike with a creature instead.';
  } else if (card.trick === 'blast3') {
    ui.targetSide = 'rival';
    ui.targetLanes = [0, 1, 2].filter((lane) => state.rival.lanes[lane]);
    ui.canTargetFace = true;
    ui.hint = 'Flare Burst: click a foe creature, or strike Marisol directly for 3.';
  } else if (card.trick === 'bounce') {
    ui.targetSide = 'rival';
    ui.targetLanes = [0, 1, 2].filter((lane) => state.rival.lanes[lane]);
    ui.hint = 'Undertow: click the foe creature to sweep back to her hand.';
  } else {
    const events = playTrick(state, 'player', index, 0);
    if (events) { afterAction(events); return; }
  }
  render();
}

function clickLaneSlot(side, lane) {
  if (screenName !== 'duel' || ui.busy || state.active !== 'player' || state.winner) return;
  if (ui.selectedHand !== null) {
    const card = cardById(state.player.hand[ui.selectedHand]);
    let events = null;
    if (card.kind === 'creature' && side === 'player') {
      events = playCreature(state, 'player', ui.selectedHand, lane);
    } else if (card.kind === 'trick' && side === 'rival') {
      events = playTrick(state, 'player', ui.selectedHand, lane);
    }
    if (events) {
      ui.hint = 'Nice. Strike with glowing creatures, or END TURN.';
      afterAction(events);
    }
    return;
  }
  if (side === 'player') {
    const creature = state.player.lanes[lane];
    if (creature && creature.ready) {
      const events = attackWith(state, 'player', lane);
      if (events) afterAction(events);
    } else if (creature) {
      ui.hint = `${cardById(creature.cardId).name} is still warming up — it strikes next round (Rush strikes at once).`;
      render();
    }
  }
}

function handleAction(action) {
  if (action === 'start' || action === 'restart') startDuel();
  else if (action === 'confirm') {
    if (screenName === 'title' || (state && state.winner)) startDuel();
  } else if (action === 'end-turn') {
    if (screenName === 'duel' && !ui.busy && state.active === 'player' && !state.winner) {
      clearSelection();
      endTurn(state);
      runRivalTurn();
    }
  } else if (action === 'target-face') {
    if (ui.selectedHand !== null) {
      const events = playTrick(state, 'player', ui.selectedHand, -1);
      if (events) afterAction(events);
    }
  } else if (action === 'mute') {
    ui.muted = toggleMute();
    render();
  } else if (action === 'help') {
    if (screenName === 'duel') { ui.showHelp = !ui.showHelp; render(); }
  } else if (action === 'cancel') {
    clearSelection();
    ui.showHelp = false;
    render();
  }
}

bindInput(stage, {
  onAction: handleAction,
  onHandCard: selectHandCard,
  onLaneSlot: clickLaneSlot,
});

// Screenshot staging (?shot=cover|title|win|loss) or a fresh title screen.
const shot = shotNameFromUrl();
if (shot && shot !== 'title') {
  state = screenshotState(shot);
  screenName = 'duel';
  ui.hint = 'Your move: Ash Dancer glows ready — strike Kiln Brute, or chain Ember for Resonance.';
  render();
} else {
  render();
}
void soundIsMuted;
