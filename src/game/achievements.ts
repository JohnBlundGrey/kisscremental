/** Hidden achievements. Each is earned by the code where its condition happens, and its reward is applied by the code it changes. The number shown is the index plus 1. */
export const ACHIEVEMENTS = [
  {
    name: "Workout Partner",
    condition: "3 changes of pace with a girl interested in fitness",
    reward: "Unlocks the gym, where you can meet girls who are more often into fitness",
  },
  {
    name: "Casanova",
    condition: "3 changes of pace with a girl interested in charm",
    reward: "Player score falls 1 point per 20 seconds instead of 30",
  },
  {
    name: "Signature Cocktail",
    condition: "3 changes of pace with a girl interested in creativity",
    reward: "Customers order four-ingredient drinks, which pay more",
  },
  {
    name: "Reading the Room",
    condition: "3 changes of pace with a girl interested in intelligence",
    reward: "Hover a girl at the bar to see her interests",
  },
  {
    name: "Tough Crowd",
    condition: "Land a pick-up line on a girl who dislikes creativity",
    reward: "Pick-up lines get the creativity tension bonus with every girl",
  },
  {
    name: "Ice Breaker",
    condition: "Hug a girl who dislikes charm",
    reward: "Hugs get the charm tension bonus with every girl",
  },
  {
    name: "Higher Stakes",
    condition: "1 change of pace with a climber",
    reward: "Tension actions with every girl",
  },
] as const satisfies { name: string; condition: string; reward: string }[];

/** Name of an achievement. */
export type AchievementName = (typeof ACHIEVEMENTS)[number]["name"];

/** Whether the named achievement is earned. Takes the player's `achievements`. */
export const hasAchievement = (achievements: boolean[], name: AchievementName) =>
  achievements[ACHIEVEMENTS.findIndex((achievement) => achievement.name === name)];

/** The player's `achievements` with the named ones earned. Covers achievements added after the save. */
export const addAchievements = (achievements: boolean[], names: AchievementName[]) =>
  ACHIEVEMENTS.map(({ name }, index) => achievements[index] || names.includes(name));
