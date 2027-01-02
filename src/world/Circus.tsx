import { approachGirl } from "../game/actions";
import { getGirl } from "../game/girls";
import { getPlaceTitle } from "../game/locations";
import circusImage from "../images/circus/circus.jpeg";
import { usePlayerStore } from "../store/playerStore";
import { Tooltip } from "../Tooltip";
import { getPlaceImage } from "./images";

/** Where each girl stands on the background, in percent. */
const SPOTS = [
  { left: 27, top: 60 },
  { left: 40, top: 43 },
  { left: 68, top: 33 },
  { left: 80, top: 58 },
  { left: 78, top: 86 },
  { left: 20, top: 86 },
  { left: 51, top: 70 },
  { left: 55, top: 49 },
  { left: 10, top: 40 },
  { left: 13, top: 15 },
];

/** The player score and the girls at the circus as round image buttons on the full-width circus background. Clicking one approaches her. */
export const Circus = () => {
  const {
    achievements,
    placeGirls: { Circus: circusGirls },
    playerScores: { Circus: playerScore },
    savedGirls,
  } = usePlayerStore();

  return (
    <div className="relative w-full">
      <img className="w-full" src={circusImage} alt="" />
      <label className="absolute top-4 left-1/2 w-[30%] -translate-x-1/2 rounded bg-black/60 px-3 py-1 text-white">
        Player score: {Math.round(playerScore)}
        <progress className="block w-full accent-(--accent)" max={100} value={playerScore} />
      </label>
      {circusGirls.map((circusGirl, index) => (
        <Tooltip key={circusGirl.seat} content={getPlaceTitle(circusGirl, savedGirls, achievements)}>
          <button
            className="absolute aspect-square w-[8%] -translate-1/2 cursor-pointer overflow-hidden rounded-full border border-(--border)"
            style={{
              left: `${SPOTS[circusGirl.seat].left}%`,
              top: `${SPOTS[circusGirl.seat].top}%`,
            }}
            onClick={() => approachGirl("Circus", index)}
          >
            <img
              className="size-full object-cover object-top"
              src={getPlaceImage(getGirl(circusGirl, savedGirls), "Circus")}
              alt=""
            />
          </button>
        </Tooltip>
      ))}
    </div>
  );
};
