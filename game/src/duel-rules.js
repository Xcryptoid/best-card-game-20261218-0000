// The duel rules of Emberfall Lanterns, with no rendering in sight.
// Two keepers, three lanes each, twenty life. Lanterns (energy) grow by one
// each round up to seven. A creature strikes the foe across its lane, or the
// rival keeper when that lane stands empty. Playing two cards of one guild
// back to back is Resonance: the second creature arrives +1/+1.
import { cardById } from './card-catalogue.js';
import { buildFestivalDeck, drawCards, makeSeededRandom } from './deck-building.js';

export const LANE_NAMES = ['Sky Lane', 'River Lane', 'Hearth Lane'];
export const STARTING_LIFE = 20;
export const MAX_LANTERNS = 7;

let nextUid = 1;

function makeKeeper(name, deck) {
  return {
    name, life: STARTING_LIFE, lanterns: 0, maxLanterns: 0,
    hand: [], deck, discard: [], lanes: [null, null, null], score: 0,
  };
}

export function createDuel(seed = 7) {
  const random = makeSeededRandom(seed);
  const state = {
    phase: 'duel', round: 1, active: 'player', winner: null,
    player: makeKeeper('You', buildFestivalDeck(random)),
    rival: makeKeeper('Marisol the Rival', buildFestivalDeck(random)),
    lastGuild: { player: null, rival: null },
    log: ['The festival duel begins. Light your lanterns!'],
  };
  drawCards(state.player, 5, state.log);
  drawCards(state.rival, 5, state.log);
  beginTurn(state, 'player');
  return state;
}

export function foeOf(state, who) {
  return who === 'player' ? state.rival : state.player;
}

export function beginTurn(state, who) {
  const keeper = state[who];
  state.active = who;
  keeper.maxLanterns = Math.min(MAX_LANTERNS, keeper.maxLanterns + 1);
  keeper.lanterns = keeper.maxLanterns;
  for (const creature of keeper.lanes) {
    if (creature) creature.ready = true;
  }
  if (!(state.round === 1 && who === 'player')) drawCards(keeper, 1, state.log);
  state.log.push(`${keeper.name} — round ${state.round}, ${keeper.lanterns} lanterns lit.`);
}

export function endTurn(state) {
  if (state.winner) return [];
  const next = state.active === 'player' ? 'rival' : 'player';
  if (next === 'player') state.round += 1;
  beginTurn(state, next);
  return [{ type: 'turn', who: next }];
}

function summonCreature(state, who, card, lane, events) {
  const keeper = state[who];
  const resonant = state.lastGuild[who] === card.guild;
  const creature = {
    uid: nextUid++, cardId: card.id, lane,
    attack: card.attack + (resonant ? 1 : 0),
    health: card.health + (resonant ? 1 : 0),
    maxHealth: card.health + (resonant ? 1 : 0),
    ward: card.keywords.includes('Ward'),
    ready: card.keywords.includes('Rush'),
    resonant,
  };
  keeper.lanes[lane] = creature;
  if (resonant) {
    state.log.push(`Resonance! ${card.name} arrives +1/+1.`);
    events.push({ type: 'resonance', who, lane });
  }
  if (card.keywords.includes('Spark')) {
    dealDamage(state, who, lane, 1, events, card.name);
  }
  if (card.keywords.includes('Bloom')) {
    keeper.life = Math.min(STARTING_LIFE + 5, keeper.life + 2);
    state.log.push(`${card.name} blooms: ${keeper.name} heals 2.`);
    events.push({ type: 'heal', who, amount: 2 });
  }
  if (card.keywords.includes('Echo')) {
    drawCards(keeper, 1, state.log);
    events.push({ type: 'draw', who });
  }
  return creature;
}

export function canAfford(state, who, card) {
  return state[who].lanterns >= card.cost;
}

export function playCreature(state, who, handIndex, lane) {
  const keeper = state[who];
  const card = cardById(keeper.hand[handIndex]);
  if (!card || card.kind !== 'creature' || keeper.lanes[lane] || !canAfford(state, who, card)) return null;
  keeper.hand.splice(handIndex, 1);
  keeper.lanterns -= card.cost;
  const events = [{ type: 'play', who, lane, cardId: card.id }];
  summonCreature(state, who, card, lane, events);
  state.lastGuild[who] = card.guild;
  state.log.push(`${keeper.name} lights ${card.name} in ${LANE_NAMES[lane]}.`);
  checkWinner(state);
  return events;
}

// targetLane: 0..2, or -1 for the rival keeper's face (Flare Burst only).
export function playTrick(state, who, handIndex, targetLane) {
  const keeper = state[who];
  const foe = foeOf(state, who);
  const card = cardById(keeper.hand[handIndex]);
  if (!card || card.kind !== 'trick' || !canAfford(state, who, card)) return null;
  if (card.trick === 'bounce' && !foe.lanes[targetLane]) return null;
  if (card.trick === 'blast3' && targetLane >= 0 && !foe.lanes[targetLane]) return null;
  keeper.hand.splice(handIndex, 1);
  keeper.lanterns -= card.cost;
  keeper.discard.push(card.id);
  const events = [{ type: 'trick', who, cardId: card.id, lane: targetLane }];
  if (card.trick === 'blast3') {
    if (targetLane === -1) hurtKeeper(state, who, 3, events);
    else dealDamage(state, who, targetLane, 3, events, card.name);
  } else if (card.trick === 'bounce') {
    const bounced = foe.lanes[targetLane];
    foe.lanes[targetLane] = null;
    foe.hand.push(bounced.cardId);
    state.log.push(`Undertow sweeps ${cardById(bounced.cardId).name} back to hand.`);
    events.push({ type: 'bounce', who: who === 'player' ? 'rival' : 'player', lane: targetLane });
  } else if (card.trick === 'volley2') {
    for (let lane = 0; lane < 3; lane += 1) {
      if (foe.lanes[lane]) dealDamage(state, who, lane, 2, events, card.name);
    }
  } else if (card.trick === 'rally') {
    for (const creature of keeper.lanes) {
      if (creature) { creature.attack += 2; creature.health += 2; creature.maxHealth += 2; }
    }
    state.log.push('Golden Hour: every friendly creature gains +2/+2.');
    events.push({ type: 'rally', who });
  }
  state.lastGuild[who] = card.guild;
  state.log.push(`${keeper.name} plays ${card.name}.`);
  checkWinner(state);
  return events;
}

function hurtKeeper(state, attackerWho, amount, events) {
  const foe = foeOf(state, attackerWho);
  foe.life -= amount;
  state[attackerWho].score += amount;
  events.push({ type: 'faceDamage', who: attackerWho === 'player' ? 'rival' : 'player', amount });
  state.log.push(`${foe.name} takes ${amount} to the keeper. (${Math.max(0, foe.life)} life)`);
  // Second Wind: the first time a keeper is driven to 6 life or less, the
  // festival crowd throws them two fresh lanterns (cards). Racing face
  // damage is strong, but it hands the defender one comeback draw.
  if (foe.life > 0 && foe.life <= 6 && !foe.secondWindUsed) {
    foe.secondWindUsed = true;
    drawCards(foe, 2, state.log);
    events.push({ type: 'secondWind', who: attackerWho === 'player' ? 'rival' : 'player' });
    state.log.push(`Second Wind! ${foe.name} draws 2 as the crowd roars.`);
  }
}

// Damage from `attackerWho` into the foe's creature in `lane` (or face if empty).
export function dealDamage(state, attackerWho, lane, amount, events, sourceName) {
  const foe = foeOf(state, attackerWho);
  const target = foe.lanes[lane];
  if (!target) { hurtKeeper(state, attackerWho, amount, events); return; }
  if (target.ward) {
    target.ward = false;
    events.push({ type: 'wardPop', who: attackerWho === 'player' ? 'rival' : 'player', lane });
    state.log.push(`${cardById(target.cardId).name}'s Ward soaks ${sourceName}.`);
    return;
  }
  target.health -= amount;
  events.push({ type: 'damage', who: attackerWho === 'player' ? 'rival' : 'player', lane, amount });
  if (target.health <= 0) {
    foe.lanes[lane] = null;
    foe.discard.push(target.cardId);
    events.push({ type: 'death', who: attackerWho === 'player' ? 'rival' : 'player', lane, cardId: target.cardId });
    state.log.push(`${cardById(target.cardId).name} goes dark.`);
  }
}

export function anchorLaneOf(keeper) {
  return keeper.lanes.findIndex(
    (creature) => creature && cardById(creature.cardId).keywords.includes('Anchor'),
  );
}

export function attackWith(state, who, lane) {
  const keeper = state[who];
  const foe = foeOf(state, who);
  const attacker = keeper.lanes[lane];
  if (!attacker || !attacker.ready || state.active !== who || state.winner) return null;
  attacker.ready = false;
  const events = [{ type: 'attack', who, lane }];
  // An Anchor drags every strike toward its own lane.
  const anchor = anchorLaneOf(foe);
  const targetLane = anchor >= 0 && anchor !== lane ? anchor : lane;
  if (targetLane !== lane) {
    state.log.push(`${cardById(foe.lanes[targetLane].cardId).name} anchors the strike!`);
    events.push({ type: 'anchored', who, lane, targetLane });
  }
  const defender = foe.lanes[targetLane];
  dealDamage(state, who, targetLane, attacker.attack, events, cardById(attacker.cardId).name);
  if (defender && foe.lanes[targetLane] === defender) {
    // The defender strikes back with its own attack.
    const foeWho = who === 'player' ? 'rival' : 'player';
    if (attacker.ward) {
      attacker.ward = false;
      events.push({ type: 'wardPop', who, lane });
    } else {
      attacker.health -= defender.attack;
      events.push({ type: 'damage', who, lane, amount: defender.attack });
      if (attacker.health <= 0) {
        keeper.lanes[lane] = null;
        keeper.discard.push(attacker.cardId);
        events.push({ type: 'death', who, lane, cardId: attacker.cardId });
        state.log.push(`${cardById(attacker.cardId).name} goes dark.`);
      }
    }
    void foeWho;
  }
  state.log.push(`${cardById(attacker.cardId).name} strikes for ${attacker.attack}.`);
  checkWinner(state);
  return events;
}

export function checkWinner(state) {
  if (state.rival.life <= 0 && state.player.life > 0) state.winner = 'player';
  else if (state.player.life <= 0 && state.rival.life > 0) state.winner = 'rival';
  else if (state.player.life <= 0 && state.rival.life <= 0) state.winner = 'rival';
  if (state.winner) state.phase = state.winner === 'player' ? 'won' : 'lost';
  return state.winner;
}

export function readyAttackers(state, who) {
  return state[who].lanes
    .map((creature, lane) => (creature && creature.ready ? lane : -1))
    .filter((lane) => lane >= 0);
}

export function openLanes(state, who) {
  return state[who].lanes.map((c, lane) => (c ? -1 : lane)).filter((lane) => lane >= 0);
}
