/* Everything that is easy to tune lives here: cabinets, room layout, patch notes.
   Prices, rewards and card odds will be added to this file in later steps. */
const ARCADE_VERSION = '1.2';

const ROOM = { w: 1100, h: 1060, wall: 300, start: { x: 550, y: 640 }, speed: 250 };

// x is the middle of the cabinet, y is where it touches the floor.
// A cabinet with a `url` can be played. The others are "coming soon" spots.
const CABINETS = [
  { id: 'soon-1', x: 262, y: 350 },
  {
    id: 'basement-brawlers', name: 'Basement Brawlers', x: 550, y: 350,
    url: 'games/basement-brawlers/index.html?v=1.13', saveKey: 'bb-save',
    marquee: ['BASEMENT', 'BRAWLERS'], screens: 'arcade/img/basement-brawlers.png', frames: 3,
    color: '#a8321c', dark: '#5c160e', trim: '#ffd23f'
  },
  { id: 'soon-2', x: 838, y: 350 },
  { id: 'soon-3', x: 262, y: 700 },
  { id: 'soon-4', x: 838, y: 700 }
];

// Challenges for each cabinet. Each one pays its tokens once.
// `id` is what the game reports. It is done when the reported number reaches `goal`, or is less than `under`.
// `n` is its number inside backup codes. Give each new challenge the next unused number, across all games (next: 6).
// Never change or reuse an `id` or `n` after release, because saves and backup codes remember which ones were paid.
const CHALLENGES = {
  'basement-brawlers': [
    { n: 1, id: 'clear-1-1', text: 'Clear stage 1-1', goal: 1, tokens: 5 },
    { n: 2, id: 'clear-1-2', text: 'Clear stage 1-2', goal: 1, tokens: 5 },
    { n: 3, id: 'no-falls', text: 'Clear a stage without falling in a pit', note: 'In one run, not from a checkpoint', goal: 1, tokens: 10 },
    { n: 4, id: 'bugs', text: 'Defeat 100 bugs in total', goal: 100, tokens: 10 },
    { n: 5, id: 'time-1-1', text: 'Clear stage 1-1 in under 2 minutes', note: 'In one run, not from a checkpoint', under: 120, tokens: 15 }
  ]
};

// Newest first. Add one entry for every update players can see.
const PATCHES = [
  ['1.2', 'Dec 31', 'Three save slots', [
    'Three save slots, each with its own arcade and game progress',
    'Your existing progress is in slot 1',
    'One short backup code now covers the arcade and your games together',
    'Old save codes still work'
  ]],
  ['1.1', 'Dec 31', 'Earn your first tokens', [
    'Five Basement Brawlers challenges now pay tokens',
    'Stages you already cleared pay out the next time you open the game',
    'New Challenges page in the menu',
    'New sign on the arcade wall'
  ]],
  ['1.0', 'Dec 31', 'The doors are open', [
    'Walk around Guck Arcade as Fredriks, the arcade\'s mascot',
    'Play Basement Brawlers from its cabinet',
    'Token counter added. Earning tokens comes in the next update',
    'Your arcade saves by itself, with a save code for backup'
  ]]
];
