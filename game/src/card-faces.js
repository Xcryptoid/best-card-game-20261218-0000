// Card faces: every card is drawn with inline SVG and CSS, no images.
// The guild shape (triangle / disc / diamond / star) is the suit, repeated
// big in the art, small beside the name, and as the cost pips' colour.
import { GUILDS, KEYWORD_TEXT } from './card-catalogue.js';

export function guildShapeSvg(guildKey, size = 18) {
  const guild = GUILDS[guildKey];
  const shapes = {
    triangle: '<path d="M12 3 L22 20 L2 20 Z"/>',
    disc: '<circle cx="12" cy="12" r="9"/>',
    diamond: '<path d="M12 2 L21 12 L12 22 L3 12 Z"/>',
    star: '<path d="M12 2 L15 9 L22 9 L16.5 13.5 L18.5 21 L12 16.5 L5.5 21 L7.5 13.5 L2 9 L9 9 Z"/>',
  };
  return `<svg class="guild-shape" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${guild.glow}" stroke="${guild.deep}" stroke-width="1.6">${shapes[guild.shape]}</svg>`;
}

// Simple silhouettes, one per art key, drawn over the guild sky.
const MOTIFS = {
  sprite: '<circle cx="50" cy="38" r="10"/><path d="M38 62 Q50 44 62 62 L58 74 L42 74 Z"/>',
  dancer: '<circle cx="50" cy="26" r="8"/><path d="M50 34 Q34 52 26 72 L74 72 Q64 50 50 34Z"/>',
  brute: '<rect x="34" y="30" width="32" height="42" rx="9"/><circle cx="44" cy="44" r="3.4" fill="#fff3c4"/><circle cx="56" cy="44" r="3.4" fill="#fff3c4"/>',
  flare: '<path d="M50 14 L57 40 L84 34 L62 52 L76 76 L50 60 L24 76 L38 52 L16 34 L43 40 Z"/>',
  phoenix: '<path d="M50 70 Q22 58 14 26 Q38 34 46 50 Q48 30 62 16 Q64 38 56 50 Q72 38 88 34 Q80 64 50 70Z"/>',
  keeper: '<circle cx="50" cy="28" r="8"/><path d="M36 74 L42 40 L58 40 L64 74 Z"/><rect x="62" y="44" width="10" height="14" rx="3"/>',
  heron: '<path d="M38 74 L46 46 Q44 28 60 20 L76 24 L62 32 Q58 44 60 52 L70 74 L58 74 L50 56 L46 74Z"/>',
  turtle: '<path d="M18 66 Q22 38 50 36 Q78 38 82 66 Z"/><circle cx="86" cy="58" r="8"/><path d="M30 66 L26 76 L40 76 L42 66 M62 66 L64 76 L78 76 L72 66Z"/>',
  wave: '<path d="M8 62 Q26 30 50 44 Q70 20 92 40 Q74 44 76 62 Q60 50 48 66 Q30 52 8 62Z"/>',
  leviathan: '<path d="M10 66 Q34 30 58 44 Q76 24 90 34 Q78 48 82 62 Q58 52 44 70 Q24 60 10 66Z"/><circle cx="78" cy="44" r="3" fill="#fff3c4"/>',
  sprout: '<path d="M50 76 L50 46"/><path d="M50 48 Q30 48 26 28 Q48 30 50 48 Q52 28 74 28 Q70 48 50 48Z"/>',
  knight: '<path d="M36 76 L40 34 Q50 24 60 34 L64 76 Z"/><path d="M50 14 L56 30 L44 30Z"/><rect x="66" y="40" width="7" height="34" rx="3"/>',
  mother: '<circle cx="50" cy="30" r="16"/><path d="M44 76 L47 44 L53 44 L56 76Z"/><circle cx="38" cy="26" r="4" fill="#ffd7e8"/><circle cx="62" cy="24" r="4" fill="#ffd7e8"/><circle cx="50" cy="18" r="4" fill="#ffd7e8"/>',
  volley: '<path d="M20 76 L44 22 L50 30 L34 76Z M44 76 L62 18 L68 26 L56 76Z M66 76 L82 30 L88 38 L78 76Z"/>',
  redwood: '<path d="M46 76 L48 40 L52 40 L54 76Z"/><path d="M50 8 L68 38 L58 38 L74 58 L26 58 L42 38 L32 38Z"/>',
  juggler: '<circle cx="50" cy="34" r="8"/><path d="M38 76 L44 46 L56 46 L62 76Z"/><circle cx="28" cy="26" r="6" fill="#ffe98a"/><circle cx="50" cy="14" r="6" fill="#ffb03a"/><circle cx="72" cy="26" r="6" fill="#7fe3ff"/>',
  fox: '<path d="M28 30 L42 44 L58 44 L72 30 L68 58 Q50 76 32 58Z"/><circle cx="42" cy="52" r="3" fill="#fff3c4"/><circle cx="58" cy="52" r="3" fill="#fff3c4"/>',
  golem: '<rect x="32" y="26" width="36" height="48" rx="8"/><rect x="42" y="38" width="16" height="10" rx="3" fill="#ffe98a"/><path d="M32 40 L18 62 L28 66 L34 52 M68 40 L82 62 L72 66 L66 52Z"/>',
  sunset: '<circle cx="50" cy="52" r="20" fill="#ffd76a"/><path d="M6 76 Q30 60 50 70 Q72 58 94 76 L94 84 L6 84Z"/>',
  crown: '<path d="M18 66 L24 32 L40 50 L50 24 L60 50 L76 32 L82 66Z"/><rect x="18" y="66" width="64" height="9" rx="3"/>',
};

export function cardArtSvg(card) {
  const guild = GUILDS[card.guild];
  const motif = MOTIFS[card.art] || MOTIFS.sprite;
  return `<svg class="card-art" viewBox="0 0 100 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${guild.deep}"/><stop offset="0.62" stop-color="${guild.colour}"/><stop offset="1" stop-color="${guild.glow}"/>
    </linearGradient></defs>
    <rect width="100" height="84" fill="url(#sky-${card.id})"/>
    <circle cx="80" cy="16" r="8" fill="#fff6d8" opacity="0.9"/>
    <circle cx="18" cy="22" r="2.2" fill="#ffffff" opacity="0.85"/><circle cx="34" cy="12" r="1.7" fill="#ffffff" opacity="0.7"/>
    <circle cx="64" cy="30" r="1.8" fill="#ffffff" opacity="0.75"/><circle cx="90" cy="40" r="1.6" fill="#ffffff" opacity="0.7"/>
    <path d="M0 84 L0 68 Q26 56 50 66 Q76 55 100 68 L100 84Z" fill="#10182e" opacity="0.55"/>
    <g fill="#141c33">${motif}</g>
  </svg>`;
}

export function costPipsHtml(card) {
  let pips = '';
  for (let i = 0; i < card.cost; i += 1) pips += '<span class="pip lit"></span>';
  return `<span class="cost-pips" title="${card.cost} lanterns">${pips}</span>`;
}

export function keywordPillsHtml(card) {
  return card.keywords
    .map((word) => `<span class="keyword-pill" title="${KEYWORD_TEXT[word]}">${word}</span>`)
    .join('');
}

// opts: { attack, health, ward, ready, resonant, small, selected, playable }
export function cardFaceHtml(card, opts = {}) {
  const guild = GUILDS[card.guild];
  const attack = opts.attack ?? card.attack;
  const health = opts.health ?? card.health;
  const hurt = card.kind === 'creature' && health < (opts.maxHealth ?? card.health);
  const classes = [
    'card', `guild-${card.guild}`, opts.small ? 'card-small' : '',
    opts.selected ? 'card-selected' : '', opts.playable ? 'card-playable' : '',
    opts.ready ? 'card-ready' : '', opts.dimmed ? 'card-dimmed' : '',
  ].join(' ');
  const stats = card.kind === 'creature'
    ? `<span class="stat stat-attack" title="Attack">⚔ ${attack}</span>
       <span class="stat stat-health ${hurt ? 'stat-hurt' : ''}" title="Health">♥ ${health}</span>`
    : '<span class="stat stat-trick">TRICK</span>';
  return `<div class="${classes}" style="--guild:${guild.colour};--guild-deep:${guild.deep};--guild-glow:${guild.glow}">
    <div class="card-top">
      <span class="card-cost" title="Lantern cost">${card.cost}</span>
      <span class="card-name">${card.name}</span>
      ${guildShapeSvg(card.guild, opts.small ? 15 : 19)}
    </div>
    <div class="card-art-wrap">${cardArtSvg(card)}
      ${opts.ward ? '<span class="ward-badge" title="Ward: soaks the first hit">WARD</span>' : ''}
      ${opts.resonant ? '<span class="resonance-badge">RESONANCE +1/+1</span>' : ''}
    </div>
    <div class="card-mid">${costPipsHtml(card)}<span class="guild-name">${guild.name} ${card.kind}</span></div>
    <div class="card-keywords">${keywordPillsHtml(card)}</div>
    <p class="card-flavour">${card.flavour}</p>
    <div class="card-stats">${stats}</div>
  </div>`;
}

export function cardBackHtml(guildKey = 'gilt') {
  const guild = GUILDS[guildKey];
  return `<div class="card card-back" style="--guild:${guild.colour};--guild-deep:${guild.deep};--guild-glow:${guild.glow}">
    <div class="card-back-inner">${guildShapeSvg(guildKey, 44)}<span>EMBERFALL</span></div>
  </div>`;
}
