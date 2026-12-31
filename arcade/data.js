/* Everything that is easy to tune lives here: cabinets, room layout, patch notes.
   Prices, rewards and card odds will be added to this file in later steps. */
const ARCADE_VERSION = '1.0';

const ROOM = { w: 1100, h: 1060, wall: 300, start: { x: 550, y: 640 }, speed: 250 };

// x is the middle of the cabinet, y is where it touches the floor.
// A cabinet with a `url` can be played. The others are "coming soon" spots.
const CABINETS = [
  { id: 'soon-1', x: 262, y: 350 },
  {
    id: 'basement-brawlers', name: 'Basement Brawlers', x: 550, y: 350,
    url: 'games/basement-brawlers/index.html?v=1.11',
    marquee: ['BASEMENT', 'BRAWLERS'], screens: 'arcade/img/basement-brawlers.png', frames: 3,
    color: '#a8321c', dark: '#5c160e', trim: '#ffd23f'
  },
  { id: 'soon-2', x: 838, y: 350 },
  { id: 'soon-3', x: 262, y: 700 },
  { id: 'soon-4', x: 838, y: 700 }
];

// Newest first. Add one entry for every update players can see.
const PATCHES = [
  ['1.0', 'Dec 31', 'The doors are open', [
    'Walk around Guck Arcade as Fredriks, the arcade\'s mascot',
    'Play Basement Brawlers from its cabinet',
    'Token counter added. Earning tokens comes in the next update',
    'Your arcade saves by itself, with a save code for backup'
  ]]
];
