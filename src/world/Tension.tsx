import { doTensionAction } from "../game/actions";
import { getMaxPatience } from "../game/meeting";
import {
  getActionPatience,
  getTensionBoost,
  hasTension,
  MAX_COST_ROLL,
  TENSION_ACTIONS,
} from "../game/tension";
import { useMeetingGirl, useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { buttonClass } from "../styles";
import { format } from "./format";

/** The meeting's tension: her reaction to each action done or failed, the tension boost, and a button for each action left. Shows nothing for girls without tension. */
export const Tension = () => {
  const girl = useMeetingGirl();
  const { peakInterest, patienceSpent, tension, usedActions, failedActions } = useMeetingStore();
  const { achievements, stats } = usePlayerStore();

  if (!hasTension(girl, achievements)) return null;

  const patienceLeft = getMaxPatience(stats, girl) - patienceSpent;
  const used = TENSION_ACTIONS.filter(({ name }) => usedActions.includes(name));
  const left = TENSION_ACTIONS.filter(({ name }) => !usedActions.includes(name));

  return (
    <>
      {used.map(({ name, stat, text, likedText }) => (
        <p key={name}>{girl.interests.includes(stat) ? likedText : text}</p>
      ))}
      {left
        .filter(({ name }) => failedActions.includes(name))
        .map(({ name, failText }) => (
          <p key={name}>{failText}</p>
        ))}
      {used.length > 0 && (
        <p>
          Tension: {format(tension)} (x{getTensionBoost(tension).toFixed(2)} to every producer)
        </p>
      )}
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
