import { random, sumBy } from "lodash-es";
import { type AchievementName, hasAchievement } from "./achievements";
import { type Girl, getTier, type Stat } from "./girls";
import { getPace } from "./pace";

/** An action that builds tension in a meeting. */
export type TensionAction = {
  name: string;
  /** Her dislike of it raises the cost, her liking it raises the tension. */
  stat: Stat;
  /** Patience it costs at a peak interest of 1. */
  patience: number;
  /** Tension per second once done. */
  tension: number;
  /** Tension needed before she allows it. */
  requiredTension: number;
  /** What happens when you do it. */
  text: string;
  /** What happens when you do it and she likes its stat. */
  likedText: string;
  /** What happens when it costs more patience than she has left. */
  failText: string;
  /** Earned by doing it with a girl who dislikes its stat. Gives the liked bonus with every girl. */
  achievement?: AchievementName;
};

/** Tension actions, in order. Each can be done once per meeting. */
export const TENSION_ACTIONS = [
  {
    name: "Pick-up line",
    stat: "Creativity",
    patience: 500,
    tension: 0.1,
    requiredTension: 0,
    text: "You tell her she must be tired from running through your mind all day. She groans and rolls her eyes, but the smile stays.",
    likedText:
      "You tell her she must be tired from running through your mind all day. She laughs and fires back that you must be tired too, after all that rehearsing.",
    failText:
      "You tell her she must be tired from running through your mind all day. She stares at you until the silence gets heavy, then looks away.",
    achievement: "Tough Crowd",
  },
  {
    name: "Hug",
    stat: "Charm",
    patience: 100_000,
    tension: 50,
    requiredTension: 5_000,
    text: "You pull her into a hug. She stiffens for a second, then leans in and holds on a little longer than she needs to.",
    likedText:
      "You pull her into a hug. She wraps her arms around you right away and rests her head against your shoulder.",
    failText: "You pull her into a hug. She goes stiff and pats your back twice until you let go.",
    achievement: "Ice Breaker",
  },
  {
    name: "Ask for her number",
    stat: "Charm",
    patience: 312_500_000,
    tension: 500,
    requiredTension: 50_000_000,
    text: "You ask for her number. She hesitates, then takes your phone and types it in.",
    likedText:
      "You ask for her number. She grins, types it into your phone and texts herself so she has yours too.",
    failText:
      "You ask for her number. She smiles politely and says she doesn't really give it out.",
  },
] satisfies TensionAction[];

/** Action patience multiplier per power of ten of peak interest. */
const ACTION_DISCOUNT = 0.6;
/** Lowest base patience an action can fall to from peak interest, as a power of its base patience. */
const MIN_ACTION_PATIENCE_POWER = 0.2;
/** Action patience multiplier if she dislikes its stat. */
const DISLIKED_ACTION_PATIENCE = 1.5;
/** Highest roll on a tension action's patience cost, as a multiplier of its base cost. */
export const MAX_COST_ROLL = 2;
/** Action tension added per level of its stat, as a share, if she likes the stat. */
const LIKED_ACTION_TENSION = 0.01;
/** Every producer's multiplier per power of ten of tension. */
const TENSION_BOOST_PER_DECADE = 1.2;

/** Whether she allows tension actions: tier 1 and up, or every girl with Higher Stakes. */
export const hasTension = (girl: Girl, achievements: boolean[]) =>
  getTier(girl) >= 1 || hasAchievement(achievements, "Higher Stakes");

/** Base patience an action costs. Falls by `ACTION_DISCOUNT` per power of ten of peak interest, but not below its base patience to the `MIN_ACTION_PATIENCE_POWER`, and is `DISLIKED_ACTION_PATIENCE` times more if she dislikes its stat. Old saves have girls without dislikes. */
export const getActionPatience = (action: TensionAction, peakInterest: number, girl: Girl) =>
  Math.round(
    Math.max(
      action.patience ** MIN_ACTION_PATIENCE_POWER,
      action.patience * ACTION_DISCOUNT ** Math.log10(peakInterest),
    ) * (girl.dislikes?.includes(action.stat) ? DISLIKED_ACTION_PATIENCE : 1),
  );

/** Rolls what an action costs this time: its base cost times 1 up to `MAX_COST_ROLL`. */
export const rollActionPatience = (action: TensionAction, peakInterest: number, girl: Girl) =>
  Math.round(getActionPatience(action, peakInterest, girl) * random(1, MAX_COST_ROLL, true));

/** Tension per second from the actions done. Each is raised by `LIKED_ACTION_TENSION` per level of its stat if she likes the stat or its achievement is earned. Multiplied by the meeting's changes of pace like producers. */
export const getTensionRate = (
  usedActions: string[],
  stats: Record<Stat, number>,
  girl: Girl,
  achievements: boolean[],
  paceChanges: number,
) =>
  getPace(paceChanges) *
  sumBy(
    TENSION_ACTIONS.filter(({ name }) => usedActions.includes(name)),
    ({ stat, tension, achievement }) =>
      tension *
      (girl.interests.includes(stat) || (achievement && hasAchievement(achievements, achievement))
        ? 1 + LIKED_ACTION_TENSION * stats[stat]
        : 1),
  );

/** Output multiplier every producer gets from tension: x`TENSION_BOOST_PER_DECADE` per power of ten. */
export const getTensionBoost = (tension: number) =>
  TENSION_BOOST_PER_DECADE ** Math.log10(1 + tension);
