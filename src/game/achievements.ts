import type { Girl, Stat } from "./girls";

/** Changes of pace needed in one meeting to earn an achievement. */
const ACHIEVEMENT_PACE = 3;

/** Hidden achievements, each earned by reaching `ACHIEVEMENT_PACE` changes of pace with a girl interested in its stat. The number shown is the index plus 1. */
export const ACHIEVEMENTS = [
  {
    name: "Workout Partner",
    interest: "Fitness",
    reward: "Unlocks the gym, where you can meet girls who are more often into fitness",
  },
  {
    name: "Casanova",
    interest: "Charm",
    reward: "Player score falls 1 point per 20 seconds instead of 30",
  },
  {
    name: "Signature Cocktail",
    interest: "Creativity",
    reward: "Customers order four-ingredient drinks, which pay more",
  },
  {
    name: "Reading the Room",
    interest: "Intelligence",
    reward: "Hover a girl at the bar to see her interests",
  },
] as const satisfies { name: string; interest: Stat; reward: string | undefined }[];

/** Whether the named achievement is earned. Takes the player's `achievements`. */
export const hasAchievement = (
  achievements: boolean[],
  name: (typeof ACHIEVEMENTS)[number]["name"],
) => achievements[ACHIEVEMENTS.findIndex((achievement) => achievement.name === name)];

/** What has to be done to earn an achievement. */
export const getAchievementCondition = (interest: Stat) =>
  `${ACHIEVEMENT_PACE} changes of pace with a girl interested in ${interest.toLowerCase()}`;

/** Which achievements are earned after a change of pace, given which ones already were. */
export const earnAchievements = (achievements: boolean[], girl: Girl, paceChanges: number) =>
  achievements.map(
    (earned, index) =>
      earned ||
      (paceChanges >= ACHIEVEMENT_PACE && girl.interests.includes(ACHIEVEMENTS[index].interest)),
  );
