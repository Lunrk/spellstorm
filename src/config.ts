export const GAME_STATE = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAMEOVER: 'gameover',
  VICTORY: 'victory',
} as const;

export type GameState = (typeof GAME_STATE)[keyof typeof GAME_STATE];

export const COOLDOWNS = {
  shield: 4000,
  fire: 3000,
  lightning: 5000,
  poison: 6000,
  heal: 5000,
  freeze: 8000,
  blackhole: 10000,
} as const;

export type SpellKey = keyof typeof COOLDOWNS;

export const MAX_WAVE = 20;
export const BOSS_WAVE_INTERVAL = 5;
export const BASE_PROJECTILE_INTERVAL = 3.5;

export const SPECIAL_TYPES = (() => {
  const types = ['healer', 'bomb', 'accelerator', 'blocker'];
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  return types;
})();

export const SPECIAL_UNLOCK_WAVES = [1, 6, 11, 16] as const;
export const SPECIAL_SPAWN_CHANCE = 0.18;
