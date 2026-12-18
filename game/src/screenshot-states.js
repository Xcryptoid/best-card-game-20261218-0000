// Deterministic staged tables for screenshots (?shot=cover|title|win|loss).
// Each state is a real duel position built through the same state shape the
// game plays with, so a screenshot is a render of the game itself.
import { cardById } from './card-catalogue.js';
import { createDuel } from './duel-rules.js';

function placeCreature(state, who, lane, cardId, tweaks = {}) {
  const card = cardById(cardId);
  state[who].lanes[lane] = {
    uid: 9000 + lane * 10 + (who === 'rival' ? 5 : 0),
    cardId, lane,
    attack: tweaks.attack ?? card.attack,
    health: tweaks.health ?? card.health,
    maxHealth: tweaks.maxHealth ?? card.health,
    ward: tweaks.ward ?? card.keywords.includes('Ward'),
    ready: tweaks.ready ?? true,
    resonant: tweaks.resonant ?? false,
  };
}

function stageMidDuel() {
  const state = createDuel(20261218);
  state.round = 6;
  state.active = 'player';
  state.player.life = 14;
  state.rival.life = 11;
  state.player.score = 13;
  state.rival.score = 9;
  state.player.lanterns = 5;
  state.player.maxLanterns = 6;
  state.rival.lanterns = 0;
  state.rival.maxLanterns = 6;
  state.player.hand = ['ash-dancer', 'flare-burst', 'mist-heron', 'gilded-fox', 'golden-hour'];
  state.rival.hand = ['moonlit-leviathan', 'undertow', 'coin-juggler', 'sprout-guard'];
  state.player.deck = state.player.deck.slice(0, 14);
  state.rival.deck = state.rival.deck.slice(0, 15);
  state.player.discard = ['cinder-sprite', 'pond-keeper', 'thorn-volley'];
  state.rival.discard = ['sprout-guard', 'ash-dancer'];
  placeCreature(state, 'rival', 0, 'tidewall-turtle', { health: 5 });
  placeCreature(state, 'rival', 1, 'kiln-brute', { health: 3 });
  placeCreature(state, 'rival', 2, 'briar-knight', {});
  placeCreature(state, 'player', 0, 'mist-heron', { health: 2 });
  placeCreature(state, 'player', 1, 'ash-dancer', { attack: 4, health: 3, maxHealth: 3, resonant: true });
  placeCreature(state, 'player', 2, 'vault-golem', { health: 6, ward: true });
  state.lastGuild.player = 'ember';
  state.log = [
    'Marisol lights Kiln Brute in River Lane.',
    'Resonance! Ash Dancer arrives +1/+1.',
    'Ash Dancer strikes for 4. Kiln Brute is at 3.',
    'Vault Golem raises its Ward in Hearth Lane.',
    'You — round 6, 5 lanterns lit. Marisol means to light Moonlit Leviathan.',
  ];
  return state;
}

export function screenshotState(name) {
  if (name === 'cover') return stageMidDuel();
  if (name === 'win' || name === 'loss') {
    const state = stageMidDuel();
    if (name === 'win') {
      state.rival.life = 0;
      state.player.life = 9;
      state.player.score = 24;
      state.rival.lanes = [null, null, state.rival.lanes[2]];
      state.winner = 'player';
      state.phase = 'won';
    } else {
      state.player.life = 0;
      state.rival.life = 6;
      state.rival.score = 23;
      state.player.lanes = [null, state.player.lanes[1], null];
      state.winner = 'rival';
      state.phase = 'lost';
    }
    return state;
  }
  return null;
}

export function shotNameFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}
