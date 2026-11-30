// The apps that moved from thecorcoran.github.io into the Learning Folk house, and what each one keeps
// in the browser. Used on both sides of a move, so only these keys and databases are ever copied.
const LF_MOVE_FROM = 'https://thecorcoran.github.io';
const LF_MOVE_TO = 'https://learningfolk.com';
const LF_MOVE_APPS = {
  soundstudio: { name: 'Sound Studio', path: '/reading/sound-studio/', ls: '^learningfolk\\.soundstudio', idb: ['learningfolk-soundstudio'], what: 'progress and the sounds you recorded' },
  wordcastle: { name: 'Word Castle', path: '/reading/word-castle/', ls: '^word-castle:', idb: ['word-castle-audio'], what: 'castle, words learned and recordings' },
  storycave: { name: 'Story Cave', path: '/reading/story-cave/', ls: '^sd\\.', idb: [], what: 'adventures finished and stories written' },
  factgarden: { name: 'Fact Garden', path: '/number/fact-garden/', ls: '^factGarden_', idb: [], what: 'garden and facts learned' },
  onthefrig: { name: 'On The Frig', path: '/week/', ls: '^onthefrig_', idb: [], what: 'family schedules' }
};
