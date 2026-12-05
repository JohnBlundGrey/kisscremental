import { useState } from "react";
import { levelUp, unlockStat } from "../game/actions";
import { STATS } from "../game/girls";
import {
  getLevelCost,
  getStatBuff,
  STAT_MILESTONES,
  STAT_UNLOCKS,
} from "../game/stats";
import { Locations } from "../locations/Locations";
import { usePlayerStore } from "../store/playerStore";
import { buttonClass } from "../styles";

const STAT_EFFECTS = {
  Fitness: "to all producers per level",
  Charm: "to jokes per level",
  Creativity: "to stories per level",
  Intelligence: "to shared topics per level",
};

const SUB_TABS = ["Attributes", "Locations"] as const;

/** You tab. Shows determination and lets the player level up stats. Has a Locations sub-tab once unlocked. */
export const You = () => {
  const {
    determination,
    hasJob,
    locationsUnlocked,
    stats,
    unlockedProducers,
    unlockedStats,
  } = usePlayerStore();
  const [subTab, setSubTab] = useState<(typeof SUB_TABS)[number]>("Attributes");
  const nextStat = STATS.at(unlockedStats);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-4 p-6">
      {locationsUnlocked && (
        <div className="flex gap-2">
          {SUB_TABS.map((name) => (
            <button
              key={name}
              className={`cursor-pointer rounded px-3 py-1 ${subTab === name ? "bg-(--accent-bg) text-(--text-h)" : ""}`}
              onClick={() => setSubTab(name)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      {subTab === "Locations" ? (
        <Locations />
      ) : (
        <>
          <p>Determination: {determination}</p>
          {STATS.slice(0, unlockedStats).map((stat) => {
            const cost = getLevelCost(stats, stat, hasJob);
            const unlockedMilestones = Object.values(
              STAT_MILESTONES[stat],
            ).filter(({ level }) => level <= stats[stat]);
            return (
              <div key={stat} className="flex items-center justify-between">
                <div>
                  <p>
                    {stat} {stats[stat]}: +
                    {getStatBuff(stat, stats[stat]) * 100}% {STAT_EFFECTS[stat]}
                  </p>
                  {unlockedMilestones.map(({ description }) => (
                    <p key={description}>{description}</p>
                  ))}
                </div>
                <button
                  className={buttonClass}
                  disabled={determination < cost}
                  onClick={() => levelUp(stat)}
                >
                  Level up ({cost})
                </button>
              </div>
            );
          })}
          {nextStat &&
            unlockedProducers >= STAT_UNLOCKS[nextStat].producers && (
              <button
                className={buttonClass}
                disabled={determination < STAT_UNLOCKS[nextStat].cost}
                onClick={unlockStat}
              >
                Unlock {nextStat} ({STAT_UNLOCKS[nextStat].cost})
              </button>
            )}
        </>
      )}
    </main>
  );
};
