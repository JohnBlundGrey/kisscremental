import { useState } from "react";
import { resetGame } from "./game/actions";
import { useGameClock } from "./game/useGameClock";
import { usePlayerStore } from "./store/playerStore";
import { World } from "./world/World";
import { You } from "./you/You";

const TABS = ["World", "You"] as const;

const App = () => {
  const youUnlocked = usePlayerStore((state) => state.youUnlocked);
  const unlockedTabs = { World: true, You: youUnlocked };
  const [tab, setTab] = useState<(typeof TABS)[number]>("World");

  useGameClock();

  return (
    <div className="flex min-h-screen">
      <nav className="flex flex-col gap-2 border-r border-(--border) p-6">
        {TABS.filter((name) => unlockedTabs[name]).map((name) => (
          <button
            key={name}
            className={`cursor-pointer rounded px-3 py-1 text-left ${tab === name ? "bg-(--accent-bg) text-(--text-h)" : ""}`}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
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
      {tab === "World" && <World />}
      {tab === "You" && <You />}
    </div>
  );
};

export default App;
