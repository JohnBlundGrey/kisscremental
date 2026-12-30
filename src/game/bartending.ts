/** Happy hour seconds per energy spent at bartending 0. */
const SECONDS_PER_ENERGY = 0.12;
/** Share each bartending level adds to happy hour's length. */
const BARTENDING_LENGTH = 0.05;
/** Bartending exp per drink point served right in happy hour, before the combo. */
const EXP_PER_POINT = 0.05;
/** Exp multiplier per ingredient of combo. */
const COMBO_GROWTH = 1.2;
/** Seconds it takes to serve a customer during happy hour. */
export const HAPPY_HOUR_SERVE_SECONDS = 1;
/** Tip multiplier during happy hour. */
export const HAPPY_HOUR_TIPS = 2;
/** Multiplier on each bar girl's chance to come up as a customer during happy hour. */
export const HAPPY_HOUR_CHANCE = 2;
/** Happy hour record combo per +1 to the charm multiplier. */
const RECORD_PER_CHARM = 200;

/** Seconds a happy hour lasts when spending the given energy. Longer with bartending. */
export const getHappyHourSeconds = (energy: number, bartending: number) =>
  energy * SECONDS_PER_ENERGY * (1 + BARTENDING_LENGTH * bartending);

/** Multiplier on a charm impression's boost to production from your happy hour record: 1 + record / `RECORD_PER_CHARM`. */
export const getCharmMultiplier = (record: number) => 1 + record / RECORD_PER_CHARM;

/** Bartending exp for a drink served right in happy hour, from its points and the combo including it. */
export const getDrinkExp = (points: number, combo: number) =>
  points * EXP_PER_POINT * COMBO_GROWTH ** combo;
