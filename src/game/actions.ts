import { mapValues } from "lodash-es";
import { useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { type AchievementName, addAchievements, hasAchievement } from "./achievements";
import { getPaceAchievements } from "./pace";
import { isRightMix } from "./drinks";
import { generateGirl, type Girl, isSameGirl, type Place, type Stat } from "./girls";
import {
  BAR_SEATS,
  createCustomer,
  getAdvertisingPrice,
  getArrivalSeconds,
  getNextPlayerScore,
  getTip,
  getPlayerScoreDecay,
  GYM_ARRIVAL_SECONDS,
  GYM_SEATS,
  impressBarGirl,
  impressGymGirls,
  passPlaceTime,
  pickArrival,
  SERVE_SECONDS,
} from "./locations";
import {
  createMeeting,
  DRINK_PATIENCE,
  DRINK_PRICE,
  getDetermination,
  getDrinkInterest,
  getMaxPatience,
  getPacePatience,
  STARTING_INTEREST,
} from "./meeting";
import {
  createProducers,
  getAscensionCost,
  getAscensionPatience,
  getProduction,
  getTotalCost,
  PRODUCERS,
} from "./producers";
import { getLevelCost } from "./stats";
import { getTensionRate, rollActionPatience, type TensionAction } from "./tension";
import { getFeatMultiplier, getFitnessRolls, passTrainingTime, REP_SECONDS } from "./training";

const { setState: setMeeting } = useMeetingStore;
const { setState: setPlayer } = usePlayerStore;

/** Permanently deletes all progress and starts the game over. */
export const resetGame = () => {
  setPlayer(usePlayerStore.getInitialState());
  setMeeting(useMeetingStore.getInitialState());
};

/** Approaches a girl at the bar or the gym, who leaves, and starts a meeting with her, replacing the current one. With a saved girl, you already have her number. Raises that place's player score. Unspent determination is lost. */
export const approachGirl = (place: Place, index: number) => {
  const { barGirls, gymGirls, playerScores, savedGirls, stats } = usePlayerStore.getState();
  const { girl } = (place === "Bar" ? barGirls : gymGirls)[index];
  setMeeting({
    ...createMeeting(girl, stats, playerScores[place]),
    usedActions: savedGirls.some((saved) => isSameGirl(saved, girl)) ? ["Ask for her number"] : [],
  });
  setPlayer({
    determination: 0,
    ...(place === "Bar"
      ? { barGirls: barGirls.toSpliced(index, 1) }
      : { gymGirls: gymGirls.toSpliced(index, 1) }),
    playerScores: { ...playerScores, [place]: getNextPlayerScore(playerScores[place]) },
  });
};

/** Permanently unlocks the next stat without spending determination. Doesn't check the requirements. */
export const unlockStat = () =>
  setPlayer(({ unlockedStats }) => ({ unlockedStats: unlockedStats + 1 }));

/** Spends determination to level up a stat. Doesn't check if it's affordable. */
export const levelUp = (stat: Stat) =>
  setPlayer(({ determination, stats, hasJob, strength }) => ({
    determination: determination - getLevelCost(stats, stat, hasJob, strength),
    stats: { ...stats, [stat]: stats[stat] + 1 },
  }));

/** Changes how many producers to buy at once. Takes one of `BUY_MODES`. */
export const setBuyMode = (buyMode: string) => setPlayer({ buyMode });

/** Spends interest to buy a number of one producer. Doesn't check if it's affordable. */
export const buy = (index: number, count: number) =>
  setMeeting(({ interest, producers }) => {
    const { amount, bought, ascension } = producers[index];
    return {
      interest: interest - getTotalCost(index, bought, count),
      producers: producers.with(index, {
        amount: amount + count,
        bought: bought + count,
        ascension,
      }),
    };
  });

/** Spends interest and patience to ascend a producer. Doesn't check if it's unlocked or affordable. */
export const ascend = (index: number) =>
  setMeeting(({ girl, interest, patienceSpent, producers }) => {
    const { amount, bought, ascension } = producers[index];
    return {
      interest: interest - getAscensionCost(index, ascension),
      patienceSpent: patienceSpent + getAscensionPatience(index, ascension, girl),
      producers: producers.with(index, {
        amount,
        bought,
        ascension: ascension + 1,
      }),
    };
  });

/** Spends interest to permanently unlock the next producer. Doesn't check if it's affordable. */
export const unlockProducer = () => {
  const { unlockedProducers } = usePlayerStore.getState();
  setMeeting(({ interest }) => ({
    interest: interest - PRODUCERS[unlockedProducers].unlockCost,
  }));
  setPlayer({ unlockedProducers: unlockedProducers + 1 });
};

/** Resets interest and producers to speed up every producer for the rest of the meeting, and gives back patience from the creativity milestone. Unlocks the Locations tab and any achievements reached. Doesn't check if enough have been bought. */
export const changePace = () => {
  const { girl, paceChanges, patienceSpent } = useMeetingStore.getState();
  const { stats } = usePlayerStore.getState();
  setMeeting({
    interest: STARTING_INTEREST,
    patienceSpent: Math.max(0, patienceSpent - getPacePatience(stats, girl)),
    producers: createProducers(stats),
    paceChanges: paceChanges + 1,
  });
  setPlayer({ locationsUnlocked: true });
  earnAchievements(getPaceAchievements(girl, paceChanges + 1));
};

/** Marks the named achievements as earned, and flags them as new if any weren't already. */
const earnAchievements = (names: AchievementName[]) =>
  setPlayer(({ achievements, newAchievement }) => ({
    achievements: addAchievements(achievements, names),
    newAchievement: newAchievement || names.some((name) => !hasAchievement(achievements, name)),
  }));

/** Marks new achievements as seen. */
export const seeAchievements = () => setPlayer({ newAchievement: false });

/** Takes the bar job, which lets the player serve customers and makes charm cheaper to level. Doesn't check the charm requirement. */
export const takeJob = () => setPlayer({ hasJob: true });

/** Spends money on the next advertising level, making girls arrive at the bar faster. Doesn't check the charm requirement or if it's affordable. */
export const buyAdvertising = () =>
  setPlayer(({ advertising, money }) => ({
    advertising: advertising + 1,
    money: money - getAdvertisingPrice(advertising),
  }));

/** Starts serving the customer at the counter if the ingredients make their order. They pay when it's done. A wrong mix sends them away unpaid. Doesn't check if already serving. */
export const serve = (ingredients: string[]) =>
  setPlayer(({ achievements, barGirls, customer }) =>
    isRightMix(customer.order, ingredients)
      ? { serveTimeLeft: SERVE_SECONDS }
      : { customer: createCustomer(barGirls, achievements) },
  );

/** Spends money and interest to buy her a drink, giving back patience up to her max. Doesn't check if it's affordable. */
export const buyDrink = () => {
  const { drinks } = useMeetingStore.getState();
  setPlayer(({ money }) => ({ money: money - DRINK_PRICE }));
  setMeeting(({ interest, patienceSpent }) => ({
    interest: interest - getDrinkInterest(drinks),
    patienceSpent: Math.max(0, patienceSpent - DRINK_PATIENCE),
    drinks: drinks + 1,
  }));
};

/** Spends a rolled amount of patience on a tension action, which adds its tension income. If the roll is more than her patience left, it empties her patience and fails. Succeeding with a girl who dislikes its stat earns its achievement. Getting her number saves her. Doesn't check if it's already used or allowed. */
export const doTensionAction = (action: TensionAction) => {
  const { stats } = usePlayerStore.getState();
  const { girl, patienceSpent, peakInterest, usedActions, failedActions } =
    useMeetingStore.getState();
  const maxPatience = getMaxPatience(stats, girl);
  const cost = rollActionPatience(action, peakInterest, girl);
  if (patienceSpent + cost > maxPatience) {
    setMeeting({ patienceSpent: maxPatience, failedActions: [...failedActions, action.name] });
    return;
  }
  setMeeting({ patienceSpent: patienceSpent + cost, usedActions: [...usedActions, action.name] });
  if (action.achievement && girl.dislikes?.includes(action.stat))
    earnAchievements([action.achievement]);
  if (action.name === "Ask for her number") saveGirl(girl);
};

/** Adds her to the phone's contacts and unlocks her profile image. Doesn't check if she's already there. */
const saveGirl = (girl: Girl) =>
  setPlayer(({ savedGirls }) => ({ savedGirls: [...savedGirls, { ...girl, images: ["profile"] }] }));

/** Starts a set with the given plates on the bar. Doesn't check if already lifting. */
export const startSet = (plates: number[]) =>
  setPlayer({
    lifting: true,
    liftPlates: plates,
    reps: 0,
    nextRepIn: REP_SECONDS,
  });

/** Ends the meeting, pays out determination and unlocks the You tab. */
export const endMeeting = () => {
  const { girl, peakInterest } = useMeetingStore.getState();
  setMeeting({ active: false });
  setPlayer(({ determination }) => ({
    youUnlocked: true,
    determination: determination + getDetermination(peakInterest, girl),
  }));
};

/** Advances the game by the given time. Runs the bar and the gym, training, serves the customer and runs the meeting. */
export const tick = (seconds: number) => {
  setPlayer((state) => {
    const { achievements, advertising, playerScores, records, savedGirls, stats } = state;
    const feats = getFeatMultiplier(records);
    const meeting = useMeetingStore.getState();
    /** Girls who can't arrive anywhere: the one you're meeting and those at the given places. */
    const getPresent = (...places: { girl: Girl }[][]) => [
      ...(meeting.active ? [meeting.girl] : []),
      ...places.flat().map(({ girl }) => girl),
    ];
    const bar = passPlaceTime(
      state.barGirls,
      state.nextGirlIn,
      seconds,
      getArrivalSeconds(advertising),
      BAR_SEATS,
      "Charm",
      () =>
        pickArrival(
          generateGirl(stats, feats, "Bar"),
          savedGirls,
          getPresent(state.barGirls, state.gymGirls),
        ),
    );
    const gym = passPlaceTime(
      state.gymGirls,
      state.nextGymGirlIn,
      seconds,
      GYM_ARRIVAL_SECONDS,
      GYM_SEATS,
      "Fitness",
      () =>
        pickArrival(
          generateGirl(stats, feats, "Gym"),
          savedGirls,
          getPresent(bar.girls, state.gymGirls),
        ),
    );
    return {
      barGirls: bar.girls,
      nextGirlIn: bar.nextGirlIn,
      gymGirls: gym.girls,
      nextGymGirlIn: gym.nextGirlIn,
      playerScores: mapValues(playerScores, (score) => Math.max(0, score - getPlayerScoreDecay(achievements) * seconds)),
    };
  });
  setPlayer((state) => {
    const training = passTrainingTime(state, seconds);
    return state.lifting && training.lifting === false
      ? {
          ...training,
          gymGirls: impressGymGirls(
            state.gymGirls,
            getFitnessRolls(state.liftPlates, state.reps),
            state.stats.Fitness,
            getFeatMultiplier(state.records),
          ),
        }
      : training;
  });

  if (usePlayerStore.getState().hasJob) {
    setPlayer(({ achievements, barGirls, customer, money, serveTimeLeft, stats }) => {
      const served = serveTimeLeft > 0 && serveTimeLeft <= seconds;
      const { order, girl } = customer;
      return {
        serveTimeLeft: Math.max(0, serveTimeLeft - seconds),
        money: served ? money + getTip(stats.Charm) * order.value : money,
        customer: served ? createCustomer(barGirls, achievements) : customer,
        barGirls:
          served && order.name !== "Beer" ? impressBarGirl(barGirls, girl, stats.Charm) : barGirls,
      };
    });
  }

  const state = useMeetingStore.getState();
  const { active, girl, producers, paceChanges, tension, usedActions } = state;
  if (!active) return;

  const { achievements, stats, unlockedProducers } = usePlayerStore.getState();
  const produced = getProduction(
    producers,
    stats,
    girl,
    paceChanges,
    unlockedProducers,
    tension,
  ).map((perSecond) => perSecond * seconds);
  const interest = state.interest + produced[0];
  setMeeting({
    interest,
    peakInterest: Math.max(state.peakInterest, interest),
    tension:
      tension + getTensionRate(usedActions, stats, girl, achievements, paceChanges) * seconds,
    producers: producers.map(({ amount, bought, ascension }, index) => ({
      amount: amount + (produced[index + 1] ?? 0),
      bought,
      ascension,
    })),
  });
};
