// config.js — board geometry, scoring rules and the five level definitions.
// Each level lists its 7 differences with the panel-space point a click must
// land near; scenes.js paints the altered feature at that same point, so the
// data here and the artwork can never drift apart.

export const VIEW = { w: 1280, h: 800 };
export const PANEL = { y: 96, w: 596, h: 592, leftX: 28, rightX: 656 };
export const RULES = {
  perFind: 100,        // points for each difference found
  wrongClick: -25,     // penalty for guessing empty scenery
  hintCost: -50,       // penalty per hint
  hintsPerLevel: 3,
  speedBonusPerSecond: 2, // leftover par-time seconds, added at level end
};

export const LEVELS = [
  {
    id: 'conservatory', name: 'The Conservatory', place: 'Level 1 · Morning glasshouse', par: 150,
    blurb: 'Ferns, a brass clock, and one very smug cat.',
    diffs: [
      { id: 'clock',     x: 298, y: 128, r: 44, label: 'the clock tells a different time' },
      { id: 'sign',      x: 96,  y: 252, r: 42, label: 'the plant sign changes its word' },
      { id: 'butterfly', x: 468, y: 196, r: 36, label: 'a butterfly has flown away' },
      { id: 'lantern',   x: 508, y: 330, r: 38, label: 'the hanging lantern glows another colour' },
      { id: 'tulips',    x: 128, y: 508, r: 44, label: 'the tulip bed changed colour' },
      { id: 'bow',       x: 392, y: 470, r: 40, label: "the cat's bow is a different colour" },
      { id: 'frog',      x: 520, y: 540, r: 36, label: 'a frog appeared by the pond stones' },
    ],
  },
  {
    id: 'bakery', name: 'The Morning Bakery', place: 'Level 2 · First loaves', par: 160,
    blurb: 'Warm bread, chalk menus and jam jars in a row.',
    diffs: [
      { id: 'awning',  x: 150, y: 96,  r: 46, label: 'one awning stripe gained polka dots' },
      { id: 'menu',    x: 478, y: 210, r: 44, label: 'the chalk menu names another loaf' },
      { id: 'lamp',    x: 300, y: 150, r: 38, label: 'the middle lamp went out' },
      { id: 'cherry',  x: 198, y: 416, r: 36, label: 'a cupcake lost its cherry' },
      { id: 'jam',     x: 420, y: 330, r: 38, label: 'a jam jar changed flavour' },
      { id: 'bunting', x: 74,  y: 298, r: 38, label: 'a bunting flag changed colour' },
      { id: 'loaf',    x: 490, y: 468, r: 42, label: 'an extra loaf joined the basket' },
    ],
  },
  {
    id: 'harbour', name: 'Harbour at Dusk', place: 'Level 3 · Last light', par: 170,
    blurb: 'A striped lighthouse, two boats and gulls going home.',
    diffs: [
      { id: 'stripe',  x: 488, y: 274, r: 42, label: 'a lighthouse stripe changed colour' },
      { id: 'sail',    x: 196, y: 330, r: 44, label: 'the sail emblem is different' },
      { id: 'gull',    x: 330, y: 128, r: 36, label: 'a gull is missing from the sky' },
      { id: 'window',  x: 92,  y: 404, r: 38, label: 'a cottage window went dark' },
      { id: 'flag',    x: 404, y: 294, r: 36, label: "the small boat's flag changed colour" },
      { id: 'hull',    x: 300, y: 512, r: 44, label: 'the rowing boat was repainted' },
      { id: 'moon',    x: 84,  y: 92,  r: 38, label: 'the moon changed phase' },
    ],
  },
  {
    id: 'library', name: 'The Midnight Library', place: 'Level 4 · After hours', par: 180,
    blurb: 'Tall shelves, a globe, and an owl who reads over your shoulder.',
    diffs: [
      { id: 'spine',  x: 150, y: 196, r: 40, label: 'one book spine changed colour' },
      { id: 'globe',  x: 470, y: 330, r: 44, label: 'a continent on the globe changed colour' },
      { id: 'owl',    x: 500, y: 150, r: 38, label: 'the owl closed its eyes' },
      { id: 'candle', x: 70,  y: 420, r: 36, label: 'a candle flame went out' },
      { id: 'moonwin',x: 298, y: 140, r: 44, label: 'the moon in the window changed phase' },
      { id: 'rug',    x: 298, y: 528, r: 46, label: 'the rug medallion changed colour' },
      { id: 'shade',  x: 420, y: 452, r: 40, label: 'the reading lamp shade changed colour' },
    ],
  },
  {
    id: 'festival', name: 'The Lantern Festival', place: 'Level 5 · Night market', par: 190,
    blurb: 'String lanterns, fruit stalls and a slow ferris wheel.',
    diffs: [
      { id: 'lantern', x: 170, y: 120, r: 40, label: 'one string lantern changed colour' },
      { id: 'banner',  x: 298, y: 208, r: 46, label: 'the festival banner changed its word' },
      { id: 'balloon', x: 94,  y: 206, r: 38, label: 'a balloon drifted away' },
      { id: 'fruit',   x: 96,  y: 442, r: 44, label: 'the fruit pile changed kind' },
      { id: 'cabin',   x: 452, y: 298, r: 40, label: 'a ferris-wheel cabin changed colour' },
      { id: 'star',    x: 76,  y: 84,  r: 36, label: 'a bright star vanished' },
      { id: 'drum',    x: 330, y: 520, r: 42, label: 'the festival drum changed its pattern' },
    ],
  },
];

export const formatTime = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
