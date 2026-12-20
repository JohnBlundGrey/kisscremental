import {
  buyDrink,
  changePace,
  endMeeting,
  setBuyMode,
  unlockProducer,
} from "../game/actions";
import {
  DRINK_PRICE,
  getDetermination,
  getDrinkInterest,
  getMaxPatience,
  getNextDeterminationGoal,
} from "../game/meeting";
import { getPace, getPaceGoal, PACE_PRODUCER } from "../game/pace";
import {
  BUY_MODES,
  getInterestRate,
  getRevealedCount,
  getVisibleCount,
  PRODUCERS,
} from "../game/producers";
import { STATS } from "../game/girls";
import { getAttraction, getLevelCost } from "../game/stats";
import { useMeetingGirl, useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { buttonClass } from "../styles";
import { format, formatPrice } from "./format";
import { getGirlImage } from "./images";
import { Producers } from "./Producers";
import { Tension } from "./Tension";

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
    tension,
  } = useMeetingStore();
  const { buyMode, hasJob, money, stats, strength, unlockedProducers, unlockedStats, youUnlocked } =
    usePlayerStore();
  const maxPatience = getMaxPatience(stats, girl);
  const determination = getDetermination(peakInterest, girl);
  const canLevelUp = STATS.slice(0, unlockedStats).some(
    (stat) => determination >= getLevelCost(stats, stat, hasJob, strength),
  );
  const nextProducer = PRODUCERS.at(unlockedProducers);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-4 p-6">
      <section className="flex gap-4">
        <img
          className="h-72 w-48 rounded border border-(--border)"
          src={getGirlImage(girl, paceChanges)}
          alt={girl.name}
        />
        <div>
          <h2 className="text-(--text-h)">
            {girl.name}, {girl.age}
          </h2>
          <p>{girl.hairColor} hair</p>
          <p>Interested in {girl.interests.join(", ")}</p>
          {girl.dislikes.length > 0 && <p>Dislikes {girl.dislikes.join(", ")}</p>}
          <p title="Her average impression of your stats. Her interests count twice.">
            Attraction: {getAttraction(stats, girl).toFixed(1)}%
          </p>
          {hasJob && (
            <button
              className={`${buttonClass} mt-2`}
              disabled={
                money < DRINK_PRICE ||
                interest < getDrinkInterest(drinks) ||
                patienceSpent === 0
              }
              onClick={buyDrink}
            >
              Buy her a drink (${DRINK_PRICE},{" "}
              {formatPrice(getDrinkInterest(drinks))} interest)
            </button>
          )}
        </div>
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
        Interest: {format(interest)} (+
        {format(
          getInterestRate(
            producers,
            stats,
            girl,
            paceChanges,
            unlockedProducers,
            tension,
          ),
        )}
        /s)
      </p>
      <Tension />
      {paceChanges > 0 && <p>Pace: x{getPace(paceChanges)}</p>}
      {youUnlocked && (
        <p>
          Peak: {format(peakInterest)} (+{determination} determination, next at{" "}
          {formatPrice(getNextDeterminationGoal(peakInterest, girl))})
        </p>
      )}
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
          Change of pace ({producers[PACE_PRODUCER].bought}/
          {getPaceGoal(paceChanges)} {PRODUCERS[PACE_PRODUCER].name})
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
