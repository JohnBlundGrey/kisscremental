import { hasAchievement } from "../game/achievements";
import { useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { Bar } from "./Bar";
import { Gym } from "./Gym";
import { Meeting } from "./Meeting";

const PLACES = ["Bar", "Gym"] as const;

/** A place in the World tab. */
export type Place = (typeof PLACES)[number];

/** World tab. Shows the current meeting, or the bar or the gym to find a girl to meet. The selected place is kept by the parent so it survives switching tabs. */
export const World = ({ place, setPlace }: { place: Place; setPlace: (place: Place) => void }) => {
  const { active } = useMeetingStore();
  const { achievements } = usePlayerStore();

  if (active) return <Meeting />;

  return (
    <main className="relative min-h-screen min-w-0 flex-1">
      <div className="absolute z-10 m-6 flex flex-col items-start gap-2">
        {hasAchievement(achievements, "Workout Partner") && (
          <div className="flex gap-2 rounded bg-(--bg) p-1">
            {PLACES.map((name) => (
              <button
                key={name}
                className={`cursor-pointer rounded px-3 py-1 ${place === name ? "bg-(--accent-bg) text-(--text-h)" : ""}`}
                onClick={() => setPlace(name)}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
      {place === "Gym" ? <Gym /> : <Bar />}
    </main>
  );
};
