import { getMaxEnergy, MAX_ENERGY } from "./game/training";
import { usePlayerStore } from "./store/playerStore";
import { format } from "./world/format";

/** The player's key stats for the left column, or a row under the tabs on small screens: money, and energy with fatigue in red from the right. */
export const KeyStats = () => {
  const { money, energy, fatigue } = usePlayerStore();

  return (
    <div className="flex flex-col gap-2 px-3 max-md:order-last max-md:w-full max-md:flex-row max-md:items-center max-md:gap-4">
      <p>Money: {format(money)}</p>
      <label className="max-md:flex-1">
        Energy: {Math.floor(energy)} / {Math.floor(getMaxEnergy(fatigue))}
        <div className="relative h-2 w-full overflow-hidden rounded bg-(--border)">
          <div
            className="absolute inset-y-0 left-0 bg-(--accent)"
            style={{ width: `${(energy / MAX_ENERGY) * 100}%` }}
          />
          <div
            className="absolute inset-y-0 right-0 bg-red-500"
            style={{ width: `${(Math.min(fatigue, MAX_ENERGY) / MAX_ENERGY) * 100}%` }}
          />
        </div>
      </label>
    </div>
  );
};
