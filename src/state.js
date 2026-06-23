export const MODES = {
  bear_step: {
    id: "bear_step",
    label: "Медвежий шаг",
    hint: "Медленный удар — медвежий шаг",
    status: "Удар прозвучал. След медведя появился.",
    sound: "deep",
  },
  forest_alarm: {
    id: "forest_alarm",
    label: "Тревога леса",
    hint: "Два удара — тревога леса",
    status: "Удар прозвучал. Волна тревоги прошла по лесу.",
    sound: "soft",
  },
  group_rhythm: {
    id: "group_rhythm",
    label: "Общий ритм",
    hint: "Слушай гида и бей в общий ритм",
    status: "Удар прозвучал. Общий орнамент стал ярче.",
    sound: "hit",
  },
};

export const state = {
  started: false,
  selectedMode: "bear_step",
  tapCount: 0,
  lastTapAt: 0,
  effects: [],
  audioReady: false,
};

export function getMode() {
  return MODES[state.selectedMode];
}

export function setMode(modeId) {
  if (MODES[modeId]) {
    state.selectedMode = modeId;
  }
}

export function registerTap() {
  state.tapCount += 1;
  state.lastTapAt = Date.now();
}

export function resetRhythm() {
  state.tapCount = 0;
  state.lastTapAt = 0;
  state.effects = [];
}
