import { useState } from "react";
import { startSet } from "../game/actions";
import { getLiftWeight, getPlateBonus, PLATES } from "../game/training";
import { usePlayerStore } from "../store/playerStore";

/** Strength, plates to toggle on the bar and a button to start a set, with the reps of the current or last set. */
export const Training = () => {
  const { strength, stamina, lifting, reps } = usePlayerStore();
  const [plates, setPlates] = useState<number[]>([]);
  const weight = getLiftWeight(plates);

  const toggle = (plate: number) =>
    setPlates(plates.includes(plate) ? plates.filter((p) => p !== plate) : [...plates, plate]);

  return (
    <div className="flex w-1/2 flex-col items-center gap-3">
      <p>
        Strength {strength}, Stamina {stamina}
      </p>
      <div className="flex gap-1">
        {PLATES.map((plate) => (
          <button
            key={plate}
            className={`group relative rounded border px-2 py-1 text-sm enabled:cursor-pointer disabled:opacity-40 ${plates.includes(plate) ? "border-(--accent) bg-(--accent-bg)" : "border-(--border)"}`}
            disabled={lifting}
            onClick={() => toggle(plate)}
          >
            {plate}
            {getPlateBonus(plate) && (
              <span className="absolute top-full left-0 z-10 mt-1 hidden w-64 rounded bg-black/80 px-3 py-2 text-left text-sm text-white group-hover:block">
                {getPlateBonus(plate)}
              </span>
            )}
          </button>
        ))}
      </div>
      <button
        className="rounded border border-(--accent-border) px-3 py-1 enabled:cursor-pointer disabled:opacity-40"
        disabled={lifting}
        onClick={() => startSet(plates)}
      >
        Lift {weight} kg
      </button>
      {(lifting || reps > 0) && <p>{lifting ? `Rep ${reps}` : `Last set: ${reps} reps`}</p>}
    </div>
  );
};
