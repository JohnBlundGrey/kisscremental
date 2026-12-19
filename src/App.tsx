import { useState } from "react";
import { Achievements } from "./achievements/Achievements";
import { resetGame, seeAchievements } from "./game/actions";
import { useGameClock } from "./game/useGameClock";
import { KeyStats } from "./KeyStats";
import { Phone } from "./Phone";
import { usePlayerStore } from "./store/playerStore";
import type { Place } from "./game/girls";
import { World } from "./world/World";
import { You } from "./you/You";

const TABS = ["World", "You", "Achievements"] as const;

const App = () => {
  const youUnlocked = usePlayerStore((state) => state.youUnlocked);
  const achievementsUnlocked = usePlayerStore((state) => state.achievements.some(Boolean));
  const newAchievement = usePlayerStore((state) => state.newAchievement);
  const unlockedTabs = { World: true, You: youUnlocked, Achievements: achievementsUnlocked };
  const [tab, setTab] = useState<(typeof TABS)[number]>("World");
  const [place, setPlace] = useState<Place>("Bar");

  useGameClock();

  return (
    <div className="flex min-h-screen">
      <nav className="flex w-64 shrink-0 flex-col gap-2 border-r border-(--border) p-6">
        {TABS.filter((name) => unlockedTabs[name]).map((name) => (
          <button
            key={name}
            className={`cursor-pointer rounded px-3 py-1 text-left ${tab === name ? "bg-(--accent-bg) text-(--text-h)" : ""}`}
            onClick={() => {
              setTab(name);
              if (name === "Achievements") seeAchievements();
            }}
          >
            {name}
            {name === "Achievements" && newAchievement && (
              <span className="ml-2 inline-block size-2 rounded-full bg-(--accent)" />
            )}
          </button>
        ))}
        <KeyStats />
        <Phone />
        <button
          className="mt-auto cursor-pointer px-3 py-1 text-left"
          onClick={() => {
            if (!confirm("Reset all progress?")) return;
            resetGame();
            setTab("World");
          }}
        >
          Reset
        </button>
      </nav>
      {tab === "World" && <World place={place} setPlace={setPlace} />}
      {tab === "You" && <You />}
      {tab === "Achievements" && <Achievements />}
    </div>
  );
};

export default App;
