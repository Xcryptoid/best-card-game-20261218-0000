// Marisol the Rival: a readable opponent. She telegraphs her intent during
// your turn — the biggest card she means to light and where her board will
// strike — so every one of her choices can be countered before it lands.
import { cardById } from './card-catalogue.js';
import {
  LANE_NAMES, anchorLaneOf, attackWith, openLanes, playCreature, playTrick,
} from './duel-rules.js';

function affordableCards(state, who, lanterns) {
  return state[who].hand
    .map((id, handIndex) => ({ card: cardById(id), handIndex }))
    .filter(({ card }) => card.cost <= lanterns);
}

// What Marisol will do next turn, shown to the player as a warning banner.
export function describeRivalIntent(state) {
  const rival = state.rival;
  const nextLanterns = Math.min(7, rival.maxLanterns + 1);
  const options = affordableCards(state, 'rival', nextLanterns)
    .sort((a, b) => b.card.cost - a.card.cost);
  const boardThreat = rival.lanes.reduce((sum, c) => sum + (c ? c.attack : 0), 0);
  const anchor = anchorLaneOf(state.player);
  if (options.length === 0) {
    return {
      headline: 'Marisol is saving her lanterns',
      detail: `Her board threatens ${boardThreat} damage. Press her now.`,
      cardId: null, threat: boardThreat,
    };
  }
  const planned = options[0].card;
  const laneHint = planned.kind === 'creature'
    ? `toward ${LANE_NAMES[weakestPlayerLane(state)]}`
    : 'as a trick';
  return {
    headline: `Marisol will light ${planned.name} (${planned.cost}) ${laneHint}`,
    detail: anchor >= 0
      ? `Your Anchor in ${LANE_NAMES[anchor]} will drag her strikes. Board threat ${boardThreat}.`
      : `Counter it: fill that lane, raise a Ward, or race her ${rival.life} life. Board threat ${boardThreat}.`,
    cardId: planned.id, threat: boardThreat,
  };
}

function weakestPlayerLane(state) {
  let best = 0;
  let bestScore = Infinity;
  state.player.lanes.forEach((creature, lane) => {
    const score = creature ? creature.health + creature.attack : 0;
    if (score < bestScore) { bestScore = score; best = lane; }
  });
  return best;
}

function bestLaneFor(state, card) {
  const open = openLanes(state, 'rival');
  if (open.length === 0) return -1;
  // Prefer the lane where she can trade up or push face damage.
  return open.sort((a, b) => laneValue(state, card, b) - laneValue(state, card, a))[0];
}

function laneValue(state, card, lane) {
  const foe = state.player.lanes[lane];
  if (!foe) return 4 + card.attack; // open lane: face damage next turn
  let value = 0;
  if (card.attack >= foe.health && !foe.ward) value += 6; // clean kill
  if (card.health > foe.attack) value += 3; // survives the trade
  if (card.keywords.includes('Spark') && foe.health <= 1) value += 5;
  return value;
}

// Plays Marisol's whole turn, returning the event batches to animate.
export function planRivalTurn(state) {
  const batches = [];
  let guard = 0;
  while (!state.winner && guard < 12) {
    guard += 1;
    const options = affordableCards(state, 'rival', state.rival.lanterns)
      .sort((a, b) => b.card.cost - a.card.cost);
    let acted = false;
    for (const { card, handIndex } of options) {
      if (card.kind === 'creature') {
        const lane = bestLaneFor(state, card);
        if (lane < 0) continue;
        const events = playCreature(state, 'rival', handIndex, lane);
        if (events) { batches.push(events); acted = true; break; }
      } else {
        const events = playRivalTrick(state, card, handIndex);
        if (events) { batches.push(events); acted = true; break; }
      }
    }
    if (!acted) break;
  }
  // Then every ready creature strikes, biggest first.
  const lanes = state.rival.lanes
    .map((creature, lane) => ({ creature, lane }))
    .filter(({ creature }) => creature && creature.ready)
    .sort((a, b) => b.creature.attack - a.creature.attack);
  for (const { lane } of lanes) {
    if (state.winner) break;
    const events = attackWith(state, 'rival', lane);
    if (events) batches.push(events);
  }
  return batches;
}

function playRivalTrick(state, card, handIndex) {
  if (card.trick === 'blast3') {
    if (state.player.life <= 3) return playTrick(state, 'rival', handIndex, -1);
    const lane = state.player.lanes.findIndex((c) => c && c.health <= 3 && c.attack >= 3);
    return lane >= 0 ? playTrick(state, 'rival', handIndex, lane) : null;
  }
  if (card.trick === 'bounce') {
    const lane = state.player.lanes.findIndex((c) => c && c.attack >= 5);
    return lane >= 0 ? playTrick(state, 'rival', handIndex, lane) : null;
  }
  if (card.trick === 'volley2') {
    const targets = state.player.lanes.filter((c) => c && c.health <= 2).length;
    return targets >= 2 ? playTrick(state, 'rival', handIndex, 0) : null;
  }
  if (card.trick === 'rally') {
    const board = state.rival.lanes.filter(Boolean).length;
    return board >= 2 ? playTrick(state, 'rival', handIndex, 0) : null;
  }
  return null;
}
