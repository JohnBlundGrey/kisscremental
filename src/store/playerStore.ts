import { mergeWith } from "lodash-es";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ACHIEVEMENTS } from "../game/achievements";
import { generateGirl, type Girl } from "../game/girls";
import { addGirl, createCustomer, PLACE_SETTINGS } from "../game/locations";
import type { Chat } from "../game/messages";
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
      circusUnlocked: false,
      hasJob: false,
      money: 0,
      advertising: 0,
      customer: createCustomer([], {}, [], false),
      /** Seconds left serving the customer. 0 means they're waiting to be served. */
      serveTimeLeft: 0,
      bartending: 0,
      /** Exp toward the next bartending level. */
      bartendingExp: 0,
      /** Seconds left of happy hour. 0 means it's not on. */
      happyHourLeft: 0,
      /** Ingredients in drinks served right in a row in the current or last happy hour. A wrong mix resets it. */
      happyHourCombo: 0,
      /** Highest combo held at the end of a happy hour. */
      happyHourRecord: 0,
      /** Girls at each place. Places fill up before they're unlocked. */
      placeGirls: {
        Bar: addGirl([], { girl: generateGirl(STARTING_STATS, "Bar") }, "Bar", {}),
        Gym: addGirl([], { girl: generateGirl(STARTING_STATS, "Gym") }, "Gym", {}),
        Circus: addGirl([], { girl: generateGirl(STARTING_STATS, "Circus") }, "Circus", {}),
      },
      /** Seconds until the next girl arrives at each place. */
      nextGirlIn: {
        Bar: PLACE_SETTINGS.Bar.arrivalSeconds,
        Gym: PLACE_SETTINGS.Gym.arrivalSeconds,
        Circus: PLACE_SETTINGS.Circus.arrivalSeconds,
      },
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
      /** Girls whose number you got by their id, in the order you got them. */
      savedGirls: {} as Record<string, Girl>,
      /** Phone chat with each saved girl by her id. Missing until a meeting ends after you saved her. */
      chats: {} as Record<string, Chat>,
      /** Player score at each place. */
      playerScores: { Bar: 0, Gym: 0, Circus: 0 },
      unlockedProducers: 3,
      unlockedStats: 2,
      determination: 0,
      buyMode: "1",
      stats: STARTING_STATS,
      /** Seconds saved up from time away, spent to speed up waiting. */
      timeBank: 0,
      /** How fast waiting passes while the time bank lasts. One of `SPEEDS`. */
      speed: 1,
      /** When the game last ticked or banked time, in milliseconds since 1970. */
      lastSeen: Date.now(),
    }),
    {
      name: "kiss-incremental-player",
      /** Raise the version to wipe old saves when they no longer fit the state. */
      version: 1,
      /** Fills in anything missing from old saves, such as new stats. Saved lists replace the initial ones. */
      merge: (saved, initial) =>
        mergeWith({}, initial, saved, (_, value) => (Array.isArray(value) ? value : undefined)),
    },
  ),
);
