import { ACHIEVEMENTS, getAchievementCondition } from "../game/achievements";
import { usePlayerStore } from "../store/playerStore";

/** Achievements tab. A grid of numbered squares. Hovering shows the name, and for earned ones also how they were earned and the reward. */
export const Achievements = () => {
  const { achievements } = usePlayerStore();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-4 p-6">
      <div className="flex flex-wrap gap-2">
        {ACHIEVEMENTS.map(({ name, interest, reward }, index) => (
          <button
            key={name}
            className={`group relative flex size-16 items-center justify-center rounded border ${achievements[index] ? "border-(--accent) text-(--text-h)" : "border-(--border) text-(--text)/40"}`}
          >
            {index + 1}
            <span className="absolute top-full left-0 z-10 mt-1 hidden w-64 rounded bg-black/80 px-3 py-2 text-left text-sm whitespace-pre-line text-white group-hover:block group-focus:block">
              {achievements[index]
                ? [name, getAchievementCondition(interest), reward].filter(Boolean).join("\n")
                : name}
            </span>
          </button>
        ))}
      </div>
    </main>
  );
};
