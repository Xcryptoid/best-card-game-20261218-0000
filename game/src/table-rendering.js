// Rendering the festival table: keeper panels, both hands, the three lanes,
// Marisol's telegraphed intent, deck and discard counts, and the duel log.
import { cardById } from './card-catalogue.js';
import { cardBackHtml, cardFaceHtml, guildShapeSvg } from './card-faces.js';
import { LANE_NAMES, anchorLaneOf } from './duel-rules.js';
import { describeRivalIntent } from './opponent-brain.js';

function lanternPipsHtml(keeper) {
  let pips = '';
  for (let i = 0; i < 7; i += 1) {
    const cls = i < keeper.lanterns ? 'lit' : i < keeper.maxLanterns ? 'spent' : 'dark';
    pips += `<span class="pip pip-big ${cls}"></span>`;
  }
  return `<span class="lantern-row" title="Lanterns">${pips}</span>`;
}

export function keeperPanelHtml(state, who) {
  const keeper = state[who];
  const isRival = who === 'rival';
  const lifeClass = keeper.life <= 6 ? 'life-low' : '';
  return `<section class="keeper-panel ${isRival ? 'keeper-rival' : 'keeper-player'} ${state.active === who && !state.winner ? 'keeper-active' : ''}" data-keeper="${who}">
    <div class="keeper-head">
      <span class="keeper-avatar">${isRival ? '🌙' : '🏮'}</span>
      <div><div class="keeper-name">${keeper.name}</div>
      <div class="keeper-role">${isRival ? 'Rival keeper · AI' : 'Festival keeper · you'}</div></div>
    </div>
    <div class="keeper-numbers">
      <span class="life-total ${lifeClass}" title="Life">♥ ${Math.max(0, keeper.life)}</span>
      <span class="score-total" title="Damage dealt">Score ${keeper.score}</span>
    </div>
    ${lanternPipsHtml(keeper)}
    <div class="keeper-piles">
      <span title="Cards left in deck">Deck <b>${keeper.deck.length}</b></span>
      <span title="Cards discarded">Discard <b>${keeper.discard.length}</b></span>
      <span title="Cards in hand">Hand <b>${keeper.hand.length}</b></span>
    </div>
  </section>`;
}

function laneSlotHtml(state, who, lane, ui) {
  const creature = state[who].lanes[lane];
  const anchor = anchorLaneOf(state[who]) === lane && creature;
  const targetable = ui.targetLanes && ui.targetLanes.includes(lane) && who === ui.targetSide;
  const playableHere = ui.playableLanes && ui.playableLanes.includes(lane) && who === 'player';
  const classes = ['lane-slot', creature ? 'lane-filled' : 'lane-empty',
    targetable ? 'lane-targetable' : '', playableHere ? 'lane-playable' : ''].join(' ');
  const inner = creature
    ? cardFaceHtml(cardById(creature.cardId), {
      small: true, attack: creature.attack, health: creature.health,
      maxHealth: creature.maxHealth, ward: creature.ward,
      ready: creature.ready && who === 'player' && state.active === 'player',
      resonant: creature.resonant,
      dimmed: who === 'player' && !creature.ready && state.active === 'player',
    })
    : `<div class="lane-ghost">${guildShapeSvg(['tide', 'ember', 'thorn'][lane], 30)}<span>${who === 'player' ? 'Play here' : 'Open lane'}</span></div>`;
  return `<div class="${classes}" data-side="${who}" data-lane="${lane}" role="button" tabindex="0"
    aria-label="${LANE_NAMES[lane]} ${who}">${inner}${anchor ? '<span class="anchor-tag">⚓ ANCHOR</span>' : ''}</div>`;
}

export function intentPanelHtml(state) {
  const intent = describeRivalIntent(state);
  const preview = intent.cardId
    ? cardFaceHtml(cardById(intent.cardId), { small: true })
    : cardBackHtml('tide');
  return `<section class="intent-panel">
    <div class="intent-title">⚠ MARISOL'S INTENT</div>
    <div class="intent-preview">${preview}</div>
    <p class="intent-headline">${intent.headline}</p>
    <p class="intent-detail">${intent.detail}</p>
  </section>`;
}

export function duelLogHtml(state) {
  const lines = state.log.slice(-7);
  return `<section class="duel-log"><div class="log-title">DUEL LOG</div>
    ${lines.map((line) => `<p>${line}</p>`).join('')}</section>`;
}

export function rivalHandHtml(state) {
  const backs = state.rival.hand.map((id, i) => {
    const guild = cardById(id).guild;
    return `<div class="rival-back" style="--tilt:${(i - (state.rival.hand.length - 1) / 2) * 5}deg">${cardBackHtml(guild)}</div>`;
  }).join('');
  return `<div class="rival-hand" aria-label="Marisol's hand, ${state.rival.hand.length} cards">${backs}
    <span class="hand-count">Marisol's hand · ${state.rival.hand.length}</span></div>`;
}

export function playerHandHtml(state, ui) {
  const cards = state.player.hand.map((id, index) => {
    const card = cardById(id);
    const playable = state.active === 'player' && !state.winner && card.cost <= state.player.lanterns;
    const tilt = (index - (state.player.hand.length - 1) / 2) * 3.2;
    return `<div class="hand-card ${ui.selectedHand === index ? 'hand-selected' : ''}"
      style="--tilt:${tilt}deg" data-hand="${index}" role="button" tabindex="0"
      aria-label="Hand card ${index + 1}: ${card.name}, cost ${card.cost}">
      ${cardFaceHtml(card, { selected: ui.selectedHand === index, playable, dimmed: !playable })}
      <span class="hand-key">${index + 1}</span></div>`;
  }).join('');
  return `<div class="player-hand">${cards || '<p class="empty-hand">No cards in hand — end your turn to draw.</p>'}</div>`;
}

export function phaseBannerHtml(state, ui) {
  const phase = state.winner
    ? (state.winner === 'player' ? 'VICTORY' : 'DEFEAT')
    : ui.busy ? 'MARISOL IS PLAYING…'
      : state.active === 'player' ? 'YOUR TURN — light a card, then strike' : 'MARISOL\'S TURN';
  return `<header class="phase-banner">
    <span class="banner-title">🏮 EMBERFALL LANTERNS</span>
    <span class="banner-phase">${phase}</span>
    <span class="banner-round">ROUND ${state.round} · FIRST TO DIM THE RIVAL KEEPER WINS</span>
  </header>`;
}

export function renderDuelTable(state, ui) {
  const lanes = [0, 1, 2];
  return `${phaseBannerHtml(state, ui)}
  <main class="table-grid">
    <aside class="rail rail-left">
      ${keeperPanelHtml(state, 'rival')}
      ${duelLogHtml(state)}
      ${keeperPanelHtml(state, 'player')}
    </aside>
    <section class="table-centre">
      ${rivalHandHtml(state)}
      <div class="lane-row lane-row-rival">${lanes.map((lane) => laneSlotHtml(state, 'rival', lane, ui)).join('')}</div>
      <div class="lane-divider">${lanes.map((lane) => `<span>${LANE_NAMES[lane].toUpperCase()}</span>`).join('')}</div>
      <div class="lane-row lane-row-player">${lanes.map((lane) => laneSlotHtml(state, 'player', lane, ui)).join('')}</div>
      ${playerHandHtml(state, ui)}
    </section>
    <aside class="rail rail-right">
      ${intentPanelHtml(state)}
      <div class="table-actions">
        <p class="action-hint">${ui.hint}</p>
        ${ui.canTargetFace ? '<button class="face-target-btn" data-action="target-face">🎯 Strike Marisol directly (3)</button>' : ''}
        <button class="end-turn-btn" data-action="end-turn" ${ui.busy || state.active !== 'player' || state.winner ? 'disabled' : ''}>END TURN ⏭<small>Space</small></button>
        <div class="small-actions">
          <button data-action="restart">↻ Restart</button>
          <button data-action="mute">${ui.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
          <button data-action="help">? How to play</button>
        </div>
      </div>
    </aside>
  </main>
  ${ui.showHelp ? helpOverlayHtml() : ''}
  ${state.winner ? endScreenHtml(state) : ''}`;
}

export function helpOverlayHtml() {
  return `<div class="overlay"><section class="help-panel">
    <h2>How to play Emberfall Lanterns</h2>
    <ul>
      <li><b>Light cards:</b> click a hand card (or press 1–8), then click a glowing lane. Lanterns refill and grow each round, up to 7.</li>
      <li><b>Strike:</b> click a glowing creature. It hits the foe across its lane, or Marisol herself if that lane is empty. The defender hits back.</li>
      <li><b>Resonance:</b> play two cards of one guild back to back and the second creature arrives +1/+1. Guilds are shapes: ▲ Ember, ● Tide, ◆ Thorn, ★ Gilt.</li>
      <li><b>Keywords:</b> Rush strikes at once · Ward soaks one hit · Anchor drags strikes to its lane · Spark pings its lane · Bloom heals 2 · Echo draws.</li>
      <li><b>Read Marisol:</b> her intent panel shows the card she means to light next. Fill that lane, raise a Ward, or race her.</li>
      <li><b>Second Wind:</b> the first time a keeper falls to 6 life or less, they draw 2 cards — finish her in one push or she comes back swinging.</li>
      <li><b>Win:</b> dim Marisol's keeper from 20 life to 0 before she dims yours. Space ends your turn, M mutes.</li>
    </ul>
    <button class="big-btn" data-action="help">Back to the duel</button>
  </section></div>`;
}

export function endScreenHtml(state) {
  const won = state.winner === 'player';
  const player = state.player;
  const rival = state.rival;
  const survivors = player.lanes.filter(Boolean)
    .map((c) => cardFaceHtml(cardById(c.cardId), { small: true, attack: c.attack, health: c.health, maxHealth: c.maxHealth, ward: c.ward }))
    .join('');
  return `<div class="overlay overlay-end ${won ? 'overlay-won' : 'overlay-lost'}">
    <section class="end-panel">
      <div class="end-kicker">${won ? '🏮 THE RIVER LIGHTS FOR YOU' : '🌙 THE LAST LANTERN GOES DARK'}</div>
      <h1 class="end-title">${won ? 'VICTORY!' : 'DEFEAT'}</h1>
      <p class="end-sub">${won
        ? `Marisol's keeper is dimmed in round ${state.round}. The festival crowd roars your name.`
        : `Your keeper is dimmed in round ${state.round}. Marisol bows — rematch her.`}</p>
      <div class="end-scores">
        <span>♥ You <b>${Math.max(0, player.life)}</b> life · score <b>${player.score}</b></span>
        <span>♥ Marisol <b>${Math.max(0, rival.life)}</b> life · score <b>${rival.score}</b></span>
      </div>
      <div class="end-survivors">${survivors || '<p>No creatures left standing.</p>'}</div>
      <button class="big-btn" data-action="restart">${won ? '🏮 Play again' : '↻ Rematch Marisol'}</button>
      <p class="end-keys">Press Enter to play again</p>
    </section>
  </div>`;
}

export function renderTitleScreen() {
  const showcase = ['phoenix-lantern', 'tidewall-turtle', 'briar-knight', 'gilded-fox']
    .map((id, i) => `<div class="title-card" style="--tilt:${(i - 1.5) * 6}deg">${cardFaceHtml(cardById(id), {})}</div>`)
    .join('');
  return `<main class="title-screen">
    <div class="title-kicker">A FESTIVAL DUEL OF LANTERNS · 3 LANES · 4 GUILDS · 1 RIVAL WHO SHOWS HER HAND</div>
    <h1 class="game-title">EMBERFALL<br><span>LANTERNS</span></h1>
    <p class="title-tagline">Light creatures into the Sky, River and Hearth lanes. Chain a guild for
      <b>Resonance +1/+1</b>, read Marisol's telegraphed intent, and dim her keeper from ♥20 to ♥0.</p>
    <div class="title-cards">${showcase}</div>
    <div class="title-guilds">
      <span class="guild-chip guild-ember">${guildShapeSvg('ember', 16)} Ember · Rush &amp; Spark</span>
      <span class="guild-chip guild-tide">${guildShapeSvg('tide', 16)} Tide · Ward &amp; Echo</span>
      <span class="guild-chip guild-thorn">${guildShapeSvg('thorn', 16)} Thorn · Anchor &amp; Bloom</span>
      <span class="guild-chip guild-gilt">${guildShapeSvg('gilt', 16)} Gilt · tricks &amp; finishers</span>
    </div>
    <button class="big-btn title-play" data-action="start">🏮 LIGHT THE FIRST LANTERN — PLAY</button>
    <p class="title-keys">Mouse or keys 1–8 + Z X C lanes · Space ends turn · M mute · H help</p>
  </main>`;
}
