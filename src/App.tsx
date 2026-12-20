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

/** "Phone" only shows on small screens, where the phone moves out of the nav. */
const TABS = ["World", "You", "Achievements", "Phone"] as const;

const App = () => {
  const youUnlocked = usePlayerStore((state) => state.youUnlocked);
  const achievementsUnlocked = usePlayerStore((state) => state.achievements.some(Boolean));
  const newAchievement = usePlayerStore((state) => state.newAchievement);
  const hasContacts = usePlayerStore((state) => Object.keys(state.savedGirls).length > 0);
  const unlockedTabs = {
    World: true,
    You: youUnlocked,
    Achievements: achievementsUnlocked,
    Phone: hasContacts,
  };
  const [tab, setTab] = useState<(typeof TABS)[number]>("World");
  const [place, setPlace] = useState<Place>("Bar");

  useGameClock();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <nav className="flex shrink-0 flex-wrap items-center gap-2 border-b border-(--border) p-2 md:w-64 md:flex-col md:flex-nowrap md:items-stretch md:border-r md:border-b-0 md:p-6">
        {TABS.filter((name) => unlockedTabs[name]).map((name) => (
          <button
            key={name}
            className={`cursor-pointer rounded px-3 py-1 text-left ${tab === name ? "bg-(--accent-bg) text-(--text-h)" : ""} ${name === "Phone" ? "md:hidden" : ""}`}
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
        <div className="contents max-md:hidden">
          <Phone />
        </div>
        <button
          className="cursor-pointer px-3 py-1 text-left max-md:ml-auto md:mt-auto"
          onClick={() => {
            if (!confirm("Reset all progress?")) return;
            resetGame();
            setTab("World");
          }}
        >
          Reset
        </button>
      </nav>
      {tab === "Phone" && (
        <div className="mx-auto w-64 py-6 md:hidden">
          <Phone />
        </div>
      )}
      {/* On wide screens the Phone tab is hidden, so it shows the world instead. */}
      {(tab === "World" || tab === "Phone") && (
        <div className={tab === "Phone" ? "contents max-md:hidden" : "contents"}>
          <World place={place} setPlace={setPlace} />
        </div>
      )}
      {tab === "You" && <You />}
      {tab === "Achievements" && <Achievements />}
    </div>
  );
};

export default App;
