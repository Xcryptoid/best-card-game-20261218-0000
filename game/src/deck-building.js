// Deck building and the seeded shuffle. A seed makes a duel reproducible,
// which is how the screenshot states stage the exact same table every time.
import { CARD_CATALOGUE } from './card-catalogue.js';

export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function shuffleDeck(cards, random) {
  const deck = [...cards];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Both keepers bring the same 30-card festival deck: two copies of every
// catalogue card except the four seven-lantern finishers, which come once,
// plus a second copy of each guild's cheapest creature for a smooth start.
export function buildFestivalDeck(random) {
  const ids = [];
  for (const card of CARD_CATALOGUE) {
    ids.push(card.id);
    if (card.cost <= 6) ids.push(card.id);
    if (card.cost === 1) ids.push(card.id);
  }
  return shuffleDeck(ids, random);
}

export function drawCards(keeper, count, log) {
  for (let n = 0; n < count; n += 1) {
    if (keeper.deck.length === 0) {
      keeper.life -= 2;
      log.push(`${keeper.name} has no lanterns left and dims for 2.`);
      continue;
    }
    if (keeper.hand.length >= 8) {
      const burned = keeper.deck.pop();
      log.push(`${keeper.name}'s hand is full; a card drifts away.`);
      keeper.discard.push(burned);
      continue;
    }
    keeper.hand.push(keeper.deck.pop());
  }
}
