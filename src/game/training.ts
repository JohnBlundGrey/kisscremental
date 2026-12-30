import { intersection, sum } from "lodash-es";

const BAR_WEIGHT = 20;
/** Plates that can be put on the bar, in kg. Each can be used once. */
export const PLATES = [1, 3, 8, 12, 21, 34, 55];
/** Plates that give every girl at the gym a fitness roll when a set of at least `FITNESS_ROLL_REPS` ends. */
const FITNESS_PLATES = [12, 21];
const FITNESS_ROLL_REPS = 10;
/** Plate that adds 1 to `MAX_REPS`. */
const REPS_PLATE = 3;
/** Plate that raises the strength score by `STRENGTH_PLATE_BONUS`. */
const STRENGTH_PLATE = 34;
const STRENGTH_PLATE_BONUS = 0.1;
export const MAX_ENERGY = 100;
export const REP_SECONDS = 1;
const MAX_REPS = 20;
const START_WEIGHT = 40;
const COST_BASE = 1.15;
const STRENGTH_CUT = 0.2;
/** How much heavier the weight feels at 0 energy. */
const TIRED_WEIGHT = 0.15;
/** Each stamina level multiplies `TIRED_WEIGHT` by this. */
const STAMINA_TIRED_CUT = 0.98;
const REFILL_PER_SECOND = 10;
const FATIGUE_PER_ENERGY = 0.1;
/** Stamina level that cuts fatigue gained by `MILESTONE_FATIGUE_CUT`. */
const STAMINA_MILESTONE = 10;
const MILESTONE_FATIGUE_CUT = 0.25;
const FATIGUE_RECOVERY_PER_SECOND = 100 / 3600;
const SCORE_REPS = 10;
const EXP_BASE = 0.3;
const EXP_GROWTH = 1.21;
const DECADE_MULTIPLIER = 1.5;
/** Rep counts with a record: the heaviest weight lifted for at least that many reps. */
export const RECORD_REPS = [1, 10];

/** Energy one rep costs. The weight feels heavier the less energy is left, less so with stamina. Fresh at strength 0, 40 kg costs all of `MAX_ENERGY`. */
const getRepCost = (weight: number, strength: number, stamina: number, energy: number) =>
  MAX_ENERGY *
  COST_BASE **
    (weight * (1 + TIRED_WEIGHT * STAMINA_TIRED_CUT ** stamina * (1 - energy / MAX_ENERGY)) -
      START_WEIGHT) *
  (1 - STRENGTH_CUT) ** strength;

/** Fatigue gained per energy spent. Less from the stamina milestone. */
export const getFatiguePerEnergy = (stamina: number) =>
  FATIGUE_PER_ENERGY * (stamina >= STAMINA_MILESTONE ? 1 - MILESTONE_FATIGUE_CUT : 1);

/** Records in kg per +1 to the feat multiplier. */
const RECORDS_PER_FEAT = 400;

/** Multiplier on a fitness impression's boost to production from your records: 1 + their sum / `RECORDS_PER_FEAT`. */
export const getFeatMultiplier = (records: number[]) => 1 + sum(records) / RECORDS_PER_FEAT;

/** Weight of the bar with the given plates on. */
export const getLiftWeight = (plates: number[]) => BAR_WEIGHT + sum(plates);

/** Fitness rolls every girl at the gym gets when a set with the given plates and reps ends. */
export const getFitnessRolls = (plates: number[], reps: number) =>
  reps >= FITNESS_ROLL_REPS ? intersection(plates, FITNESS_PLATES).length : 0;

/** Hover text for a plate's bonus, if it has one. */
export const getPlateBonus = (plate: number) => {
  if (FITNESS_PLATES.includes(plate)) {
    return `With at least ${FITNESS_ROLL_REPS} reps, every girl at the gym rolls her impression of your fitness again`;
  }
  if (plate === REPS_PLATE) return "+1 max reps";
  if (plate === STRENGTH_PLATE) return `+${STRENGTH_PLATE_BONUS * 100}% strength score`;
};

const getMaxReps = (plates: number[]) => MAX_REPS + (plates.includes(REPS_PLATE) ? 1 : 0);

/** Max energy after fatigue. */
export const getMaxEnergy = (fatigue: number) => Math.max(0, MAX_ENERGY - fatigue);

const getWeightScore = (weight: number) => COST_BASE ** ((weight - START_WEIGHT) / 2);

/** Strength score grows with weight and reps, peaking around `SCORE_REPS` reps. */
const getStrengthScore = (plates: number[], reps: number) =>
  ((getWeightScore(getLiftWeight(plates)) * reps) / (reps + SCORE_REPS)) *
  (plates.includes(STRENGTH_PLATE) ? 1 + STRENGTH_PLATE_BONUS : 1);

/** Stamina score grows with weight and reps, but `MAX_REPS` always beats fewer reps at a heavier weight. */
const getStaminaScore = (weight: number, reps: number) =>
  (getWeightScore(weight) * reps) / MAX_REPS;

const getLevelExp = (level: number) =>
  EXP_BASE * EXP_GROWTH ** level * DECADE_MULTIPLIER ** Math.floor(level / 10);

/** Level and leftover exp after adding exp at a level, on the same curve as strength and stamina. */
export const addExp = (startLevel: number, exp: number) => {
  let level = startLevel;
  let rest = exp;
  while (rest >= getLevelExp(level)) {
    rest -= getLevelExp(level);
    level++;
  }
  return [level, rest];
};

type Training = {
  strength: number;
  strengthExp: number;
  stamina: number;
  staminaExp: number;
  energy: number;
  fatigue: number;
  lifting: boolean;
  liftPlates: number[];
  reps: number;
  nextRepIn: number;
  records: number[];
  happyHourLeft: number;
};

/** Advances training. A set does a rep every `REP_SECONDS` until max reps or out of energy, then pays out strength and stamina exp. Energy only refills between sets, and not during happy hour. Fatigue grows with energy spent and always wears off. Recovery and refill run on `waitSeconds`, which the time bank can speed up. */
export const passTrainingTime = (state: Training, seconds: number, waitSeconds: number) => {
  const { strength, strengthExp, stamina, staminaExp, energy, liftPlates, reps } = state;
  const liftWeight = getLiftWeight(liftPlates);
  const fatigue = Math.max(0, state.fatigue - FATIGUE_RECOVERY_PER_SECOND * waitSeconds);
  if (!state.lifting) {
    if (state.happyHourLeft > 0) return { fatigue };
    return {
      fatigue,
      energy: Math.min(getMaxEnergy(fatigue), energy + REFILL_PER_SECOND * waitSeconds),
    };
  }
  const nextRepIn = state.nextRepIn - seconds;
  if (nextRepIn > 0) return { fatigue, nextRepIn };
  const cost = getRepCost(liftWeight, strength, stamina, energy);
  if (reps < getMaxReps(liftPlates) && cost <= energy) {
    return {
      fatigue: fatigue + cost * getFatiguePerEnergy(stamina),
      energy: energy - cost,
      reps: reps + 1,
      nextRepIn: nextRepIn + REP_SECONDS,
    };
  }
  const [newStrength, newStrengthExp] = addExp(
    strength,
    strengthExp + getStrengthScore(liftPlates, reps),
  );
  const [newStamina, newStaminaExp] = addExp(
    stamina,
    staminaExp + getStaminaScore(liftWeight, reps),
  );
  return {
    fatigue,
    lifting: false,
    strength: newStrength,
    strengthExp: newStrengthExp,
    stamina: newStamina,
    staminaExp: newStaminaExp,
    records: state.records.map((record, index) =>
      reps >= RECORD_REPS[index] ? Math.max(record, liftWeight) : record,
    ),
  };
};
