import { hasAchievement } from "../game/achievements";
import { type Place, PLACES } from "../game/girls";
import { useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { Bar } from "./Bar";
import { Circus } from "./Circus";
import { Gym } from "./Gym";
import { Meeting } from "./Meeting";

/** World tab. Shows the current meeting, or an unlocked place to find a girl to meet. The selected place is kept by the parent so it survives switching tabs. */
export const World = ({ place, setPlace }: { place: Place; setPlace: (place: Place) => void }) => {
  const { active } = useMeetingStore();
  const { achievements, circusUnlocked } = usePlayerStore();
  const unlocked = {
    Bar: true,
    Gym: hasAchievement(achievements, "Workout Partner"),
    Circus: circusUnlocked,
  };

  if (active) return <Meeting />;

  return (
    <main className="relative min-h-screen min-w-0 flex-1">
      <div className="absolute z-10 m-6 flex flex-col items-start gap-2">
        {(unlocked.Gym || unlocked.Circus) && (
          <div className="flex gap-2 rounded bg-(--bg) p-1">
            {PLACES.filter((name) => unlocked[name]).map((name) => (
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
      {place === "Gym" ? <Gym /> : place === "Circus" ? <Circus /> : <Bar />}
    </main>
  );
};
