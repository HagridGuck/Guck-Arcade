/* Everything that is easy to tune lives here: cabinets, room layout, prices, rewards, odds and patch notes. */
const ARCADE_VERSION = '2.0';

const ROOM = { w: 1500, h: 1360, wall: 300, start: { x: 750, y: 640 }, speed: 300 };

// x is the middle of the cabinet, y is where it touches the floor.
// A cabinet with a `url` can be played. The others are "coming soon" spots.
const CABINETS = [
  {
    id: 'didley-hop', name: 'Didley Hop', x: 440, y: 350,
    url: 'games/didley-hop/index.html?v=1.1', saveKey: 'didley-save',
    marquee: ['DIDLEY', 'HOP'], screens: 'arcade/img/didley-hop.png', frames: 3,
    color: '#2f6f8f', dark: '#123445', trim: '#ffe94d'
  },
  {
    id: 'basement-brawlers', name: 'Basement Brawlers', x: 750, y: 350,
    url: 'games/basement-brawlers/index.html?v=.27.1', saveKey: 'bb-save',
    marquee: ['BASEMENT', 'BRAWLERS'], screens: 'arcade/img/basement-brawlers.png', frames: 3,
    color: '#a8321c', dark: '#5c160e', trim: '#ffd23f'
  },
  { id: 'soon-3', x: 300, y: 760 },
  { id: 'soon-4', x: 1200, y: 760 }
];

// ---------- card packs ----------
// `chance` is for each card in a pack and must add up to 100. `sells` is in tokens.
// Selling a whole pack must return less than the price on average, or players could farm tokens. Now: about 14 of 20.
const RARITY = {
  common:   { name: 'Common',   chance: 60, sells: 1,  color: '#a9b4c6', ink: '#1a1f2b', edge: ['#dfe6f0', '#8d99ad', '#c3ccda'] },
  uncommon: { name: 'Uncommon', chance: 25, sells: 2,  color: '#5fd08a', ink: '#0c2a19', edge: ['#c6ffd6', '#2f9a58', '#8df0ae'] },
  rare:     { name: 'Rare',     chance: 12, sells: 6,  color: '#5ab4ff', ink: '#071d36', edge: ['#d2ecff', '#2a7fe0', '#a0d6ff', '#2a5fc0'] },
  ultra:    { name: 'Ultra',    chance: 3,  sells: 25, color: '#ffd23f', ink: '#3a2300', edge: ['#ff7ac8', '#ffd23f', '#6affc0', '#5ab4ff', '#c07aff', '#ff7ac8'] }
};
// A set that has gone `ultraBy` packs without an ultra gets one in that pack.
// Cards of the `noRepeat` rarities are always ones the player is missing, until they own them all.
const PACK = { price: 20, size: 5, ultraBy: 8, noRepeat: ['rare', 'ultra'] };

// Each game gets its own set, sold in its own pack. `n` is the set's number in backup codes (next: 2, highest: 15).
const SETS = [{ n: 1, id: 'basement-brawlers', name: 'Basement Brawlers', pack: ['#ff8a3c', '#c8321c', '#7a1420', '#e0641c'] }];

// `n` is the card's number in backup codes, across every set. Give new cards the next unused number (next: 21).
// Never change or reuse an `id` or `n` after release. Each card also needs a picture with the same id in cards.js.
const CARDS = [
  { n: 1, id: 'cricket', name: 'Couch Cricket', rarity: 'common', text: 'Pays no rent. Chirps at 3\u00a0AM.' },
  { n: 2, id: 'spider', name: 'Lamp Spider', rarity: 'common', text: 'Has eight legs and zero respect for lampshades.' },
  { n: 3, id: 'fly', name: 'Kitchen Fly', rarity: 'common', text: 'It has already touched your sandwich.' },
  { n: 4, id: 'couch', name: 'The Couch', rarity: 'common', text: 'Something is living in it. Several somethings.' },
  { n: 5, id: 'fridge', name: 'The Fridge', rarity: 'common', text: 'Keep out. The leftovers have formed a union.' },
  { n: 6, id: 'pipe', name: 'Leaky Pipe', rarity: 'common', text: 'The landlord says it adds character.' },
  { n: 7, id: 'box', name: 'Mystery Box', rarity: 'common', text: 'Best opened with your head.' },
  { n: 8, id: 'cookie', name: 'Cookie Mine', rarity: 'common', text: 'Fresh from the oven. Do not step on it.' },
  { n: 9, id: 'jumbo', name: 'Jumbo Cricket', rarity: 'uncommon', text: 'Skipped every day except leg day.' },
  { n: 10, id: 'dropper', name: 'Ceiling Dropper', rarity: 'uncommon', text: 'Always look up. Always.' },
  { n: 11, id: 'widow', name: 'The Couch Widow', rarity: 'uncommon', text: 'Queen of the cushions. Keeper of lost remotes.' },
  { n: 12, id: 'buzz', name: 'Baron Buzz', rarity: 'uncommon', text: 'Old money. Older garbage.' },
  { n: 13, id: 'maul', name: 'Flaming Maul', rarity: 'uncommon', text: 'Voids the security deposit in one swing.' },
  { n: 14, id: 'pie', name: 'Cherry Bomb Pie', rarity: 'uncommon', text: 'Bake at 400. Then run.' },
  { n: 15, id: 'james', name: 'James, God King', rarity: 'rare', text: 'No shirt. No shoes budget. No mercy.' },
  { n: 16, id: 'jared', name: 'Jared, Rogue', rarity: 'rare', text: 'You never see him coming. You do smell him.' },
  { n: 17, id: 'cedes', name: 'Cedes, Beast Master', rarity: 'rare', text: 'She holds on. The cat does the work.' },
  { n: 18, id: 'coco', name: 'Coco, Arcanist', rarity: 'rare', text: 'Saves the world in pajamas.' },
  { n: 19, id: 'fredriks', name: 'Fredriks', rarity: 'ultra', text: 'Number 1 birb. Employee of the month, by default.' },
  { n: 20, id: 'crew', name: 'The Whole Crew', rarity: 'ultra', text: 'Four heroes. One bathroom.' }
].map(k => ({ set: 'basement-brawlers', ...k }));

// Challenges for each cabinet. Each one pays its tokens once.
// `id` is what the game reports. It is done when the reported number reaches `goal`, or is less than `under`.
// `n` is its number inside backup codes. Give each new challenge the next unused number, across all games (next: 13).
// Never change or reuse an `id` or `n` after release, because saves and backup codes remember which ones were paid.
const CHALLENGES = {
  'basement-brawlers': [
    { n: 1, id: 'clear-1-1', text: 'Clear stage 1-1', goal: 1, tokens: 3 },
    { n: 2, id: 'clear-1-2', text: 'Clear stage 1-2', goal: 1, tokens: 3 },
    { n: 3, id: 'no-falls', text: 'Clear a stage without falling in a pit', note: 'In one run, not from a checkpoint', goal: 1, tokens: 7 },
    { n: 4, id: 'bugs', text: 'Defeat 100 bugs in total', goal: 100, tokens: 7 },
    { n: 5, id: 'time-1-1', text: 'Clear stage 1-1 in under 2 minutes', note: 'In one run, not from a checkpoint', under: 120, tokens: 10 },
    { n: 11, id: 'clear-1-3', text: 'Clear stage 1-3', goal: 1, tokens: 3 },
    { n: 12, id: 'time-1-3', text: 'Clear stage 1-3 in under 3 minutes', note: 'In one run, not from a checkpoint', under: 180, tokens: 10 }
  ],
  'didley-hop': [
    { n: 6, id: 'climb-100', text: 'Climb 100 lines', note: 'In one run', goal: 100, tokens: 3 },
    { n: 7, id: 'climb-300', text: 'Climb 300 lines', note: 'In one run', goal: 300, tokens: 3 },
    { n: 8, id: 'climb-600', text: 'Climb 600 lines', note: 'In one run', goal: 600, tokens: 7 },
    { n: 9, id: 'bonks', text: 'Bonk 50 monsters in total', goal: 50, tokens: 7 },
    { n: 10, id: 'climb-1000', text: 'Climb 1,000 lines', note: 'In one run', goal: 1000, tokens: 10 }
  ]
};

// ---------- repeatable earning ----------
const CLEAR_TOKENS = 1; // every stage clear
// Three daily challenges, one from each group. `event` is what the game says happened.
// Never change or reuse an `id` after release. Add new ones freely.
const DAILY = {
  each: 7, all: 9,
  groups: [
    [
      { id: 'bugs-25', text: 'Defeat 25 bugs', event: 'bug', goal: 25 },
      { id: 'boxes-6', text: 'Smash 6 mystery boxes', event: 'box', goal: 6 },
      { id: 'bugs-40', text: 'Defeat 40 bugs', event: 'bug', goal: 40 },
      { id: 'didley-bonks-8', game: 'didley-hop', text: 'Bonk 8 monsters in Didley Hop', event: 'bonk', goal: 8 },
      { id: 'didley-power-4', game: 'didley-hop', text: 'Grab 4 power-ups in Didley Hop', event: 'power', goal: 4 }
    ], [
      { id: 'coins-50', text: 'Collect 50 coins', event: 'coin', goal: 50 },
      { id: 'clear-2', text: 'Clear 2 stages', event: 'clear', goal: 2 },
      { id: 'coins-80', text: 'Collect 80 coins', event: 'coin', goal: 80 },
      { id: 'didley-lines-400', game: 'didley-hop', text: 'Climb 400 lines in Didley Hop', event: 'line', goal: 400 }
    ], [
      { id: 'as-james', text: 'Clear a stage as James', event: 'clear-james', goal: 1 },
      { id: 'as-jared', text: 'Clear a stage as Jared', event: 'clear-jared', goal: 1 },
      { id: 'no-falls', text: 'Clear a stage without falling in a pit', event: 'no-falls', goal: 1 },
      { id: 'as-cedes', text: 'Clear a stage as Cedes', event: 'clear-cedes', goal: 1 },
      { id: 'as-coco', text: 'Clear a stage as Coco', event: 'clear-coco', goal: 1 },
      { id: 'didley-run-200', game: 'didley-hop', text: 'Climb 200 lines in one Didley Hop run', event: 'run-200', goal: 1 }
    ]
  ].map(g => g.map(d => ({ game: 'basement-brawlers', ...d })))
};

// The display case. Each different card on show adds to the bonus for finishing all three dailies, up to `max`.
const DISPLAY = { spots: 5, max: 5, bonus: { rare: 1, ultra: 2 } };

// ---------- the prize wheel ----------
// `chance` must add up to 100, and is how wide that prize is on the wheel, so the wheel never lies.
// The owner wants the chances kept out of the game: the wheel screen lists the prizes in this order, without numbers.
// A spin must return less than its price on average, or players could farm tokens. Count a free pack as 14.
// Now: about 7 of 10, and about 8 once every decoration and outfit is won.
const WHEEL = {
  price: 10,
  prizes: {
    jackpot: { chance: 5,  color: '#ffc53a', tokens: 50, name: 'Jackpot' },
    decor:   { chance: 52, color: '#d92f7c', allOwned: 3 }, // a decoration or outfit the player is missing. Pays `allOwned` tokens when none are left
    pack:    { chance: 13, color: '#6a3fd6', packs: 1 },
    fifteen: { chance: 10, color: '#d9641a', tokens: 15 },
    five:    { chance: 20, color: '#0d7f97', tokens: 5 }
  },
  // Clockwise. A prize listed more than once has its chance shared between its slices.
  slices: ['decor', 'five', 'decor', 'fifteen', 'decor', 'five', 'decor', 'pack', 'jackpot']
};

// Decorations won from the wheel. Each has its own spot: `x` is its middle and `y` is where it stands (or hangs down to).
// `w` and `d` are the solid part, left out for things on the wall. `box` is the part of the drawing shown in menus.
// `n` is its number in backup codes (next: 9). Never change or reuse an `id` or `n` after release. Pictures are in decor.js.
const DECOR = [
  { n: 1, id: 'neon', name: 'Neon owl sign', x: 1240, y: 226, box: [-46, -92, 92, 92], text: 'It buzzes. So does he.' },
  { n: 2, id: 'disco', name: 'Disco ball', x: 265, y: 120, box: [-44, -96, 88, 96], text: 'Nobody here can dance.' },
  { n: 3, id: 'lights', name: 'String lights', x: 750, y: 100, wide: 1500, box: [-60, -104, 120, 76], text: 'Up all year. No regrets.' },
  { n: 4, id: 'lava', name: 'Lava lamp', x: 1270, y: 1090, w: 50, d: 30, box: [-56, -126, 112, 130], text: 'Do not drink. He asked.' },
  { n: 5, id: 'gumball', name: 'Gumball machine', x: 90, y: 620, w: 54, d: 32, box: [-62, -138, 124, 142], text: 'Every flavor is dust.' },
  { n: 6, id: 'beanbag', name: 'Beanbag chair', x: 1130, y: 1180, w: 112, d: 44, wide: 260, box: [-72, -92, 144, 98], text: 'Easy to get into. That is all.' },
  { n: 7, id: 'plushie', name: 'Giant cricket plushie', x: 1385, y: 1170, w: 84, d: 40, box: [-66, -134, 132, 138], text: 'Pays no rent, but it is soft.' },
  { n: 8, id: 'cone', name: '"Borrowed" traffic cone', x: 130, y: 960, w: 48, d: 28, box: [-42, -82, 84, 86], text: 'The road will be fine.' }
];

// Outfits for Fredriks, won from the same slice as decorations. He wears one at a time. Pictures are in outfits.js.
// `rare` makes one turn up less often than the rest: .2 is a fifth as likely. It is always won in the end.
// `n` is its number in backup codes (next: 9). Never change or reuse an `id` or `n` after release.
const OUTFITS = [
  { n: 1, id: 'police', name: 'Police uniform' },
  { n: 2, id: 'fire', name: 'Firefighter gear' },
  { n: 3, id: 'maid', name: 'Maid outfit' },
  { n: 4, id: 'bikini', name: 'Bikini' },
  { n: 5, id: 'shadow', name: 'Shadow form', rare: .2 },
  { n: 6, id: 'rough', name: 'Down on his luck' },
  { n: 7, id: 'biker', name: 'Booty shorts biker' },
  { n: 8, id: 'tux', name: 'High life tuxedo' }
];

// Machines you walk up to that are not games. `reach` is how far to each side they can be used from.
const STATIONS = [
  { id: 'packs', name: 'Card packs', verb: 'OPEN', x: 1060, y: 350 },
  { id: 'case', name: 'Display case', verb: 'OPEN', x: 750, y: 1000, around: true, reach: 185 }, // can be reached from behind too
  { id: 'wheel', name: 'Prize wheel', verb: 'SPIN', x: 330, y: 1170, around: true, reach: 130 }
];

// Newest first. Add one entry for every update players can see.
const PATCHES = [
  ['.23', 'Jan 2', 'A fresh coat of paint', [
    'The menu has a new look, with Fredriks in the arcade, big picture buttons and your progress at a glance',
    'Basement Brawlers has new story scenes before the Kitchen and the Bathroom',
    'Version numbers now start with a point. Version 1.0 is saved for when the game is finished'
  ]],
  ['.22', 'Jan 2', 'Basement Brawlers: fairer final boss', [
    'Ability cooldowns in Basement Brawlers are much easier to see',
    'The Porcelain Terror is easier to beat, with a new med pack and boosts to help'
  ]],
  ['.21', 'Jan 1', 'Basement Brawlers: the Bathroom', [
    'New stage 1-3 in Basement Brawlers, with new monsters and a final boss',
    'Two new challenges: clear stage 1-3, and clear it in under 3 minutes',
    'Your Basement Brawlers progress is better protected, even with the arcade open in two tabs'
  ]],
  ['.20', 'Jan 1', 'Didley Hop', [
    'New cabinet: Didley Hop. Bounce up a sheet of notebook paper for as long as you can',
    'Tilt your phone to steer, or hold the left or right side of the screen. Arrow keys and controllers work inside the game too',
    'Five new challenges and some new daily challenges pay tokens',
    'Save slots and backup codes keep your Didley Hop progress too'
  ]],
  ['.19', 'Jan 1', 'Rags to riches', [
    'Four new outfits on the prize wheel: Down on his luck, Booty shorts biker, High life tuxedo and Shadow form',
    'Shadow form is rare, and it moves'
  ]],
  ['.18', 'Jan 1', 'Dress code', [
    'Fredriks has outfits! Win them from the prize wheel, in the same slices as decorations',
    'Four to collect: police, firefighter, maid and bikini',
    'New Wardrobe page in the menu, where you choose what he wears'
  ]],
  ['.171', 'Jan 1', 'Token tune-up', [
    'Challenges and daily challenges pay a little less, so there is more to work towards',
    'You keep every token and prize you already have',
    'The prize wheel now lists what you can win, without the chances'
  ]],
  ['.17', 'Jan 1', 'More elbow room', [
    'The arcade is much bigger, with more space between the machines and decorations',
    'Everything has a new spot. The prize wheel is still near the front door, on the left',
    'Fredriks walks a little faster'
  ]],
  ['.161', 'Jan 1', 'Cutscene touch-ups', [
    'Fredriks now eats his pizza with his own arm in the opening cutscene',
    'Redrew his beak in the first scene',
    'He now holds his job application properly'
  ]],
  ['.16', 'Jan 1', 'The prize wheel', [
    'New prize wheel near the front door. Swipe it to spin for 10 tokens',
    'Win decorations, tokens, free card packs or the 50 token jackpot',
    '8 decorations to collect. They appear in your arcade, and you can turn each one on or off in the menu',
    'Free packs wait for you at the card pack machine'
  ]],
  ['.15', 'Dec 31', 'How Fredriks got the job', [
    'New opening cutscene for new saves. It tells the story and explains how the arcade works',
    'Watch it again any time with Watch the intro in the menu',
    'Upbeat background music in the arcade, with its own on/off button'
  ]],
  ['.14', 'Dec 31', 'Slice and show off', [
    'Drag across the top of a pack to slice it open yourself. Tapping still works',
    'New display case in the arcade. Show off 5 cards',
    'Rare and ultra cards on display add up to 5 tokens to your bonus for finishing all three dailies',
    'First arcade sounds, with an on/off button in the menu'
  ]],
  ['.13', 'Dec 31', 'Card packs', [
    'New card pack machine, with 20 cards to collect from Basement Brawlers and the arcade',
    'Collection book in the menu, where you can also sell cards',
    'Three daily challenges worth up to 40 tokens a day',
    'Every stage clear now pays 1 token'
  ]],
  ['.12', 'Dec 31', 'Three save slots', [
    'Three save slots, each with its own arcade and game progress',
    'Your existing progress is in slot 1',
    'One short backup code now covers the arcade and your games together',
    'Old save codes still work'
  ]],
  ['.11', 'Dec 31', 'Earn your first tokens', [
    'Five Basement Brawlers challenges now pay tokens',
    'Stages you already cleared pay out the next time you open the game',
    'New Challenges page in the menu',
    'New sign on the arcade wall'
  ]],
  ['.10', 'Dec 31', 'The doors are open', [
    'Walk around Guck Arcade as Fredriks, the arcade\'s mascot',
    'Play Basement Brawlers from its cabinet',
    'Token counter added. Earning tokens comes in the next update',
    'Your arcade saves by itself, with a save code for backup'
  ]]
];
