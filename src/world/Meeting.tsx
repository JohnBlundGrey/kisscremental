import { buyDrink, changePace, endMeeting, setBuyMode, unlockProducer } from "../game/actions";
import { DRINK_PRICE, getDetermination, getDrinkInterest, getMaxPatience } from "../game/meeting";
import { getPace, getPaceGoal, PACE_PRODUCER } from "../game/pace";
import { BUY_MODES, getRevealedCount, getVisibleCount, PRODUCERS } from "../game/producers";
import { STATS } from "../game/girls";
import { getAttraction, getLevelCost } from "../game/stats";
import { getTensionRate } from "../game/tension";
import { useMeetingGirl, useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { buttonClass } from "../styles";
import { Tooltip } from "../Tooltip";
import { format, formatPrice, formatRate } from "./format";
import { getGirlImage } from "./images";
import { Producers } from "./Producers";
import { TensionActions, TensionBoost, TensionThread } from "./Tension";

/** The current meeting: the girl, patience, interest, producers and the meeting's actions. The end button's border glows green once the meeting pays enough determination for a level. */
export const Meeting = () => {
  const girl = useMeetingGirl();
  const {
    interest,
    peakInterest,
    patienceSpent,
    producers,
    paceChanges,
    drinks,
    lastAction,
    keptActions,
  } = useMeetingStore();
  const {
    achievements,
    buyMode,
    hasJob,
    money,
    stats,
    strength,
    unlockedProducers,
    unlockedStats,
    youUnlocked,
  } = usePlayerStore();
  const maxPatience = getMaxPatience(stats, girl);
  const determination = getDetermination(peakInterest, girl);
  const canLevelUp = STATS.slice(0, unlockedStats).some(
    (stat) => determination >= getLevelCost(stats, stat, hasJob, strength),
  );
  const nextProducer = PRODUCERS.at(unlockedProducers);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-4 p-6">
      <section className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 sm:h-72 sm:grid-rows-[auto_1fr]">
        <img
          className="h-72 w-48 rounded border border-(--border) sm:row-span-2"
          src={getGirlImage(girl, paceChanges, lastAction)}
          alt={girl.name}
        />
        <header>
          <h2 className="text-(--text-h)">
            {girl.name}, {girl.age}
          </h2>
          <p>{girl.hairColor} hair</p>
          <Tooltip
            content={STATS.map((stat) => (
              <p key={stat}>
                {girl.interests.includes(stat) ? "♥ " : girl.dislikes.includes(stat) ? "✕ " : ""}
                {stat}: {girl.impressions[stat].toFixed(1)}
              </p>
            ))}
          >
            <p>Attraction: {getAttraction(stats, girl).toFixed(1)}</p>
          </Tooltip>
          {keptActions.includes("Ask for her number") && (
            <p>
              You have her number (+
              {formatRate(
                getTensionRate(["Ask for her number"], stats, girl, achievements, paceChanges),
              )}{" "}
              tension/s)
            </p>
          )}
        </header>
        <TensionThread />
      </section>
      <section className="flex flex-wrap gap-2">
        {hasJob && (
          <button
            className={buttonClass}
            disabled={
              money < DRINK_PRICE || interest < getDrinkInterest(drinks) || patienceSpent === 0
            }
            onClick={buyDrink}
          >
            Buy her a drink (${DRINK_PRICE}, {formatPrice(getDrinkInterest(drinks))} interest)
          </button>
        )}
        <TensionActions />
      </section>
      <label>
        Patience: {maxPatience - patienceSpent}/{maxPatience}
        <progress
          className="block w-full accent-(--accent)"
          max={maxPatience}
          value={maxPatience - patienceSpent}
        />
      </label>

      <p>
        Interest: {format(interest)}
        {youUnlocked && ` (peak ${format(peakInterest)}) +${determination} determination`}
      </p>
      <TensionBoost />
      {paceChanges > 0 && <p>Pace: x{getPace(paceChanges)}</p>}
      <Producers />
      {nextProducer &&
        getRevealedCount(producers) > unlockedProducers &&
        peakInterest >= nextProducer.unlockCost && (
          <button
            className={buttonClass}
            disabled={interest < nextProducer.unlockCost}
            onClick={unlockProducer}
          >
            Unlock {nextProducer.name} ({formatPrice(nextProducer.unlockCost)})
          </button>
        )}
      {getVisibleCount(producers, unlockedProducers) > PACE_PRODUCER && (
        <button
          className={buttonClass}
          disabled={producers[PACE_PRODUCER].bought < getPaceGoal(paceChanges)}
          onClick={changePace}
        >
          Change of pace ({producers[PACE_PRODUCER].bought}/{getPaceGoal(paceChanges)}{" "}
          {PRODUCERS[PACE_PRODUCER].name})
        </button>
      )}
      <label>
        Buy:{" "}
        <select
          className="rounded border border-(--accent-border) bg-(--bg) px-3 py-1"
          value={buyMode}
          onChange={(event) => setBuyMode(event.target.value)}
        >
          {BUY_MODES.map((mode) => (
            <option key={mode}>{mode}</option>
          ))}
        </select>
      </label>
      <button
        className={`${buttonClass} ${canLevelUp ? "border-green-500! shadow-[0_0_6px] shadow-green-500/60" : ""}`}
        onClick={endMeeting}
      >
        End meeting
      </button>
    </main>
  );
};
