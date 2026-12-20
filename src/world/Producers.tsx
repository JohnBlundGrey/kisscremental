import { ascend, buy } from "../game/actions";
import { getMaxPatience } from "../game/meeting";
import {
  canAscend,
  getAscensionCost,
  getAscensionMultiplier,
  getAscensionPatience,
  getBuyCount,
  getVisibleCount,
  getTotalCost,
  PRODUCERS,
  reachesMilestone,
} from "../game/producers";
import { useMeetingGirl, useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { buttonClass } from "../styles";
import { format, formatPrice } from "./format";

/** The current meeting's unlocked producers, with buttons to buy and ascend them. */
export const Producers = () => {
  const girl = useMeetingGirl();
  const { interest, patienceSpent, producers } = useMeetingStore();
  const { buyMode, stats, unlockedProducers } = usePlayerStore();
  const patience = getMaxPatience(stats, girl) - patienceSpent;
  return PRODUCERS.slice(0, getVisibleCount(producers, unlockedProducers)).map(
    ({ name }, index) => {
      const { amount, bought, ascension } = producers[index];
      const count = getBuyCount(buyMode, index, bought, ascension, interest);
      const cost = getTotalCost(index, bought, count);
      const ascensionCost = getAscensionCost(index, ascension);
      const patienceCost = getAscensionPatience(index, ascension, girl);
      return (
        <div key={name} className="flex items-center justify-between">
          <span>
            {name} x{getAscensionMultiplier(index, ascension, stats).toFixed(2)}: {format(amount)} (
            {bought} bought)
          </span>
          <div className="flex gap-2">
            {canAscend(bought, ascension) && (
              <button
                className={buttonClass}
                disabled={interest < ascensionCost || patience < patienceCost}
                onClick={() => ascend(index)}
              >
                A ({formatPrice(ascensionCost)}, {patienceCost} patience)
              </button>
            )}
            <button
              className={`${buttonClass} ${reachesMilestone(bought, count, ascension) ? "ring-(--accent) enabled:ring-2" : ""}`}
              disabled={count === 0 || interest < cost}
              onClick={() => buy(index, count)}
            >
              Buy {count} ({formatPrice(cost)})
            </button>
          </div>
        </div>
      );
    },
  );
};
