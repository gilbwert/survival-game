// Emberfall tuning: every number the game runs on lives here, so the
// rest of the code reads as rules instead of magic numbers.
window.EF = window.EF || {};

EF.CONFIG = {
  viewW: 1280,
  viewH: 800,
  worldW: 2400,
  worldH: 1600,

  dayLength: 100, // seconds of daylight in one cycle
  nightLength: 55, // seconds of night in one cycle

  playerSpeed: 178,
  playerRadius: 14,
  maxHealth: 100,
  maxHunger: 100,
  hungerPerSecond: 100 / 260, // a full belly lasts a bit over one cycle
  starvePerSecond: 4, // health lost per second while hunger is empty
  fireHealPerSecond: 4,
  fireHealRadius: 95,
  fireSafeRadius: 125, // wolves will not cross this ring around a fire

  gatherRange: 54,
  swingRange: 60,
  swingCooldown: 0.35,
  swingTime: 0.18,

  wolfSpeed: 116,
  wolfBiteRange: 30,
  wolfBiteDamage: 8,
  wolfBiteCooldown: 0.85,
  wolfHealth: 2,

  campfireCost: { wood: 5, stone: 3 },
  berryFood: 26,
  meatFood: 55,
  meatHeal: 10,
};
