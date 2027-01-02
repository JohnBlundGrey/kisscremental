import { doTensionAction } from "../game/actions";
import { getMaxPatience } from "../game/meeting";
import { getActionTexts } from "../game/actionTexts";
import {
  getActionPatience,
  getTensionBoost,
  getTensionRate,
  hasTension,
  MAX_COST_ROLL,
  TENSION_ACTIONS,
} from "../game/tension";
import { useMeetingGirl, useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { buttonClass } from "../styles";
import { format, formatRate } from "./format";

/** Share of an action's tension requirement at which its button shows up. */
const REVEAL_SHARE = 0.1;

/** What happened this meeting, scrolling, for next to her image: each action you did with her reaction and its tension income, then any failed one. Leaves out actions kept from earlier meetings. Shows nothing for girls without tension. */
export const TensionThread = () => {
  const girl = useMeetingGirl();
  const { paceChanges, usedActions, keptActions, failedActions } = useMeetingStore();
  const { achievements, stats } = usePlayerStore();

  if (!hasTension(girl, achievements)) return null;

  const used = TENSION_ACTIONS.filter(
    ({ name }) => usedActions.includes(name) && !keptActions.includes(name),
  ).map((action) => getActionTexts(action, girl));
  const failed = TENSION_ACTIONS.filter(
    ({ name }) => failedActions.includes(name) && !usedActions.includes(name),
  ).map((action) => getActionTexts(action, girl));

  return (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto max-sm:col-span-2 max-sm:h-48">
      {used.map(({ name, stat, action, reaction, likedReaction }) => (
        <div key={name}>
          <p className="text-sm italic">{action}</p>
          <p className="w-fit rounded bg-(--accent-bg) px-3 py-2">
            {girl.interests.includes(stat) ? likedReaction : reaction}
          </p>
          <p className="text-sm text-(--accent)">
            +{formatRate(getTensionRate([name], stats, girl, achievements, paceChanges))} tension/s
          </p>
        </div>
      ))}
      {failed.map(({ name, action, failReaction }) => (
        <div key={name}>
          <p className="text-sm italic">{action}</p>
          <p className="w-fit rounded bg-(--accent-bg) px-3 py-2">{failReaction}</p>
        </div>
      ))}
    </div>
  );
};

/** Tension and its boost to every producer, once any action is done. */
export const TensionBoost = () => {
  const { tension, usedActions } = useMeetingStore();

  if (usedActions.length === 0) return null;

  return (
    <p>
      Tension: {format(tension)} (x{getTensionBoost(tension).toFixed(2)} to every producer)
    </p>
  );
};

/** A button for each action left, once tension is within `REVEAL_SHARE` of its requirement. Shows nothing for girls without tension. */
export const TensionActions = () => {
  const girl = useMeetingGirl();
  const { peakInterest, patienceSpent, tension, usedActions } = useMeetingStore();
  const { achievements, stats } = usePlayerStore();

  if (!hasTension(girl, achievements)) return null;

  const patienceLeft = getMaxPatience(stats, girl) - patienceSpent;
  const left = TENSION_ACTIONS.filter(
    ({ name, requiredTension }) =>
      !usedActions.includes(name) && tension >= requiredTension * REVEAL_SHARE,
  );

  return (
    <>
      {left.map((action) => {
        const patience = getActionPatience(action, peakInterest, girl);
        return (
          <button
            key={action.name}
            className={buttonClass}
            disabled={tension < action.requiredTension || patienceLeft < patience}
            onClick={() => doTensionAction(action)}
          >
            {action.name} (
            {tension < action.requiredTension
              ? `needs ${format(action.requiredTension)} tension`
              : `${patience}–${Math.round(patience * MAX_COST_ROLL)} patience`}
            )
          </button>
        );
      })}
    </>
  );
};
