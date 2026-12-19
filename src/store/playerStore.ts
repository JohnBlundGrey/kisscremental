import { mergeWith } from "lodash-es";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ACHIEVEMENTS } from "../game/achievements";
import { generateGirl, type Girl } from "../game/girls";
import {
  addGirl,
  ARRIVAL_SECONDS,
  createCustomer,
  GYM_ARRIVAL_SECONDS,
} from "../game/locations";
import { MAX_ENERGY, RECORD_REPS } from "../game/training";
const STARTING_STATS = { Fitness: 0, Charm: 0, Creativity: 0, Intelligence: 0 };

/** Reads the progress kept between meetings, which is saved in the browser. Use the actions in `game/actions.ts` to change it. */
export const usePlayerStore = create(
  persist(
    () => ({
      youUnlocked: false,
      /** Whether each of `ACHIEVEMENTS` is earned, in the same order. */
      achievements: ACHIEVEMENTS.map(() => false),
      /** Whether an achievement was earned since the Achievements tab was last opened. */
      newAchievement: false,
      locationsUnlocked: false,
      hasJob: false,
      money: 0,
      advertising: 0,
      customer: createCustomer([], []),
      /** Seconds left serving the customer. 0 means they're waiting to be served. */
      serveTimeLeft: 0,
      barGirls: addGirl([], generateGirl(STARTING_STATS, 1, "Bar"), "Charm"),
      /** Seconds until the next girl arrives at the bar. */
      nextGirlIn: ARRIVAL_SECONDS,
      /** Girls at the gym. Fills up before the gym is unlocked. */
      gymGirls: addGirl([], generateGirl(STARTING_STATS, 1, "Gym"), "Fitness"),
      /** Seconds until the next girl arrives at the gym. */
      nextGymGirlIn: GYM_ARRIVAL_SECONDS,
      strength: 0,
      /** Exp toward the next strength level. */
      strengthExp: 0,
      stamina: 0,
      /** Exp toward the next stamina level. */
      staminaExp: 0,
      energy: MAX_ENERGY,
      fatigue: 0,
      /** Whether a set is in progress. */
      lifting: false,
      /** Plates on the bar in the current or last set. */
      liftPlates: [] as number[],
      /** Reps done in the current or last set. */
      reps: 0,
      /** Seconds until the next rep. */
      nextRepIn: 0,
      /** Heaviest weight lifted for each of `RECORD_REPS`, in the same order. */
      records: RECORD_REPS.map(() => 0),
      /** Girls whose number you got, in the order you got them. */
      savedGirls: [] as Girl[],
      /** Player score at each place. */
      playerScores: { Bar: 0, Gym: 0 },
      unlockedProducers: 3,
      unlockedStats: 2,
      determination: 0,
      buyMode: "1",
      stats: STARTING_STATS,
    }),
    {
      name: "kiss-incremental-player",
      /** Raise the version to wipe old saves when they no longer fit the state. */
      version: 0,
      /** Fills in anything missing from old saves, such as new stats. Saved lists replace the initial ones. */
      merge: (saved, initial) =>
        mergeWith({}, initial, saved, (_, value) =>
          Array.isArray(value) ? value : undefined,
        ),
    },
  ),
);
