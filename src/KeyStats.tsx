import { setSpeed } from "./game/actions";
import { SPEEDS } from "./game/timeBank";
import { getMaxEnergy, MAX_ENERGY } from "./game/training";
import { usePlayerStore } from "./store/playerStore";
import { format } from "./world/format";

/** The player's key stats for the left column, or a row under the tabs on small screens: money, energy with fatigue in red from the right, and the time bank with its speed buttons. */
export const KeyStats = () => {
  const { money, energy, fatigue, timeBank, speed } = usePlayerStore();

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
      <div>
        Time bank: {Math.floor(timeBank / 60)}:{String(Math.floor(timeBank % 60)).padStart(2, "0")}
        <div
          className="flex w-fit overflow-hidden rounded border border-(--accent-border)"
          role="radiogroup"
        >
          {SPEEDS.map((option) => (
            <button
              key={option}
              className={`px-3 py-1 enabled:cursor-pointer disabled:opacity-40 ${speed === option ? "bg-(--accent) text-white" : ""}`}
              role="radio"
              aria-checked={speed === option}
              disabled={option > 1 && timeBank === 0}
              onClick={() => setSpeed(option)}
            >
              x{option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
