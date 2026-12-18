// The full card catalogue for Emberfall Lanterns.
// Four lantern guilds, each told apart by colour AND shape so a card reads
// at thumbnail size: Ember is a red triangle, Tide a blue disc, Thorn a
// green diamond, Gilt a gold star. Every card is a creature that holds a
// lane or a trick that is played and gone.

export const GUILDS = {
  ember: { name: 'Ember', shape: 'triangle', colour: '#e5482e', deep: '#7c1d0e', glow: '#ffb03a' },
  tide: { name: 'Tide', shape: 'disc', colour: '#1e8fc7', deep: '#0b3d5c', glow: '#7fe3ff' },
  thorn: { name: 'Thorn', shape: 'diamond', colour: '#3fae4a', deep: '#14401c', glow: '#c6ff7a' },
  gilt: { name: 'Gilt', shape: 'star', colour: '#e8a812', deep: '#6b4703', glow: '#ffe98a' },
};

export const KEYWORD_TEXT = {
  Spark: 'On play: deal 1 to the foe in its lane',
  Ward: 'A shield soaks the first hit',
  Bloom: 'On play: heal your keeper 2',
  Rush: 'May strike the turn it is lit',
  Anchor: 'Foes must strike this lane first',
  Echo: 'On play: draw a card',
};

// cost = lanterns, attack / health are the big numbers on the card face.
export const CARD_CATALOGUE = [
  // Ember — fast, hot, fragile.
  { id: 'cinder-sprite', name: 'Cinder Sprite', guild: 'ember', kind: 'creature', cost: 1, attack: 2, health: 1, keywords: ['Rush'], art: 'sprite', flavour: 'First spark of the festival.' },
  { id: 'ash-dancer', name: 'Ash Dancer', guild: 'ember', kind: 'creature', cost: 2, attack: 3, health: 2, keywords: ['Spark'], art: 'dancer', flavour: 'She dances the coals awake.' },
  { id: 'kiln-brute', name: 'Kiln Brute', guild: 'ember', kind: 'creature', cost: 4, attack: 5, health: 4, keywords: [], art: 'brute', flavour: 'Fired clay, temper included.' },
  { id: 'flare-burst', name: 'Flare Burst', guild: 'ember', kind: 'trick', cost: 2, attack: 0, health: 0, keywords: [], art: 'flare', flavour: 'Deal 3 to a lane or a keeper.', trick: 'blast3' },
  { id: 'phoenix-lantern', name: 'Phoenix Lantern', guild: 'ember', kind: 'creature', cost: 6, attack: 6, health: 5, keywords: ['Rush', 'Spark'], art: 'phoenix', flavour: 'It burns so the river can shine.' },
  // Tide — shields, draws, patience.
  { id: 'pond-keeper', name: 'Pond Keeper', guild: 'tide', kind: 'creature', cost: 1, attack: 1, health: 3, keywords: ['Ward'], art: 'keeper', flavour: 'Still water, steady hand.' },
  { id: 'mist-heron', name: 'Mist Heron', guild: 'tide', kind: 'creature', cost: 3, attack: 3, health: 3, keywords: ['Echo'], art: 'heron', flavour: 'It carries tomorrow in its beak.' },
  { id: 'tidewall-turtle', name: 'Tidewall Turtle', guild: 'tide', kind: 'creature', cost: 4, attack: 2, health: 7, keywords: ['Anchor', 'Ward'], art: 'turtle', flavour: 'The harbour that walks.' },
  { id: 'undertow', name: 'Undertow', guild: 'tide', kind: 'trick', cost: 3, attack: 0, health: 0, keywords: [], art: 'wave', flavour: 'Sweep a foe back to its hand.', trick: 'bounce' },
  { id: 'moonlit-leviathan', name: 'Moonlit Leviathan', guild: 'tide', kind: 'creature', cost: 7, attack: 7, health: 8, keywords: ['Ward'], art: 'leviathan', flavour: 'The river stands up.' },
  // Thorn — growth, healing, sturdy lanes.
  { id: 'sprout-guard', name: 'Sprout Guard', guild: 'thorn', kind: 'creature', cost: 1, attack: 1, health: 2, keywords: ['Bloom'], art: 'sprout', flavour: 'Small root, brave heart.' },
  { id: 'briar-knight', name: 'Briar Knight', guild: 'thorn', kind: 'creature', cost: 3, attack: 3, health: 4, keywords: ['Anchor'], art: 'knight', flavour: 'Every rose keeps a thorn.' },
  { id: 'orchard-mother', name: 'Orchard Mother', guild: 'thorn', kind: 'creature', cost: 5, attack: 4, health: 6, keywords: ['Bloom', 'Echo'], art: 'mother', flavour: 'She feeds the whole bank.' },
  { id: 'thorn-volley', name: 'Thorn Volley', guild: 'thorn', kind: 'trick', cost: 2, attack: 0, health: 0, keywords: [], art: 'volley', flavour: 'Deal 2 to every foe creature.', trick: 'volley2' },
  { id: 'elder-redwood', name: 'Elder Redwood', guild: 'thorn', kind: 'creature', cost: 6, attack: 5, health: 9, keywords: ['Anchor', 'Bloom'], art: 'redwood', flavour: 'Older than the festival itself.' },
  // Gilt — coins, buffs, finishers.
  { id: 'coin-juggler', name: 'Coin Juggler', guild: 'gilt', kind: 'creature', cost: 2, attack: 2, health: 2, keywords: ['Echo'], art: 'juggler', flavour: 'Luck, practised daily.' },
  { id: 'gilded-fox', name: 'Gilded Fox', guild: 'gilt', kind: 'creature', cost: 3, attack: 4, health: 2, keywords: ['Rush'], art: 'fox', flavour: 'It steals only applause.' },
  { id: 'vault-golem', name: 'Vault Golem', guild: 'gilt', kind: 'creature', cost: 5, attack: 4, health: 7, keywords: ['Ward'], art: 'golem', flavour: 'The treasury, on legs.' },
  { id: 'golden-hour', name: 'Golden Hour', guild: 'gilt', kind: 'trick', cost: 3, attack: 0, health: 0, keywords: [], art: 'sunset', flavour: 'Your creatures gain +2/+2.', trick: 'rally' },
  { id: 'crown-of-lanterns', name: 'Crown of Lanterns', guild: 'gilt', kind: 'creature', cost: 7, attack: 8, health: 6, keywords: ['Spark', 'Rush'], art: 'crown', flavour: 'The last light wins.' },
];

export function cardById(id) {
  return CARD_CATALOGUE.find((card) => card.id === id);
}

export function guildOf(card) {
  return GUILDS[card.guild];
}
