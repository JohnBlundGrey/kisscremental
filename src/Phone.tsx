import { useState } from "react";
import { usePlayerStore } from "./store/playerStore";
import { getProfileImage } from "./world/images";

const APPS = ["Contacts"] as const;

/** The phone's contacts app: the girls whose number you got, or the profile of the one at `contact`. */
const Contacts = ({
  contact,
  setContact,
}: {
  contact?: string;
  setContact: (contact: string) => void;
}) => {
  const savedGirls = usePlayerStore((state) => state.savedGirls);
  const girl = contact === undefined ? undefined : savedGirls[contact];

  return (
    <>
      <p className="border-b border-[#2d3642] bg-linear-to-b from-[#b2bccb] to-[#6d83a1] py-1.5 text-center text-sm font-bold text-white [text-shadow:0_-1px_0_rgb(0_0_0/0.4)]">
        {girl ? girl.name : "Contacts"}
      </p>
      {girl ? (
        <div className="flex flex-1 flex-col overflow-y-auto bg-white">
          <div className="flex items-start gap-2 border-b border-neutral-300 p-2">
            <img
              className="h-30 w-20 rounded object-cover object-top"
              src={getProfileImage(girl)}
              alt=""
            />
            <div>
              <p className="font-bold">{girl.name}</p>
              <p>{girl.age}</p>
              <p className="mt-1 text-xs">Likes {girl.interests.join(", ")}</p>
              {girl.dislikes.length > 0 && (
                <p className="text-xs">Dislikes {girl.dislikes.join(", ")}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-white">
          {Object.entries(savedGirls).map(([id, girl]) => (
            <button
              key={id}
              className="flex w-full cursor-pointer items-center gap-2 border-b border-neutral-300 px-2 py-1.5"
              onClick={() => setContact(id)}
            >
              <img
                className="size-8 rounded object-cover object-top"
                src={getProfileImage(girl)}
                alt=""
              />
              <span className="font-bold">{girl.name}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
};

/** The player's phone for the left column, styled as an old smartphone: a home screen with apps. The home button goes back to it, and the back arrow goes up one screen. Hidden until the first saved girl. */
export const Phone = () => {
  const hasContacts = usePlayerStore((state) => Object.keys(state.savedGirls).length > 0);
  const [app, setApp] = useState<(typeof APPS)[number]>();
  const [contact, setContact] = useState<string>();

  if (!hasContacts) return null;

  return (
    <div className="flex flex-col items-center gap-3 rounded-[2rem] border border-neutral-600 bg-linear-to-b from-neutral-800 to-black px-3 py-5 shadow-lg">
      <div className="h-1.5 w-12 rounded-full bg-neutral-700" />
      <div className="flex h-80 w-full flex-col overflow-hidden rounded-sm text-black">
        <div className="flex justify-between bg-black px-1.5 text-[10px] text-white">
          <span>▮▮▮▮▯</span>
          <span>▬</span>
        </div>
        {app === "Contacts" && <Contacts contact={contact} setContact={setContact} />}
        {app === undefined && (
          <div className="grid flex-1 grid-cols-4 content-start gap-2 bg-linear-to-b from-[#1d3a5f] to-[#5b2a4e] p-2">
            {APPS.map((name) => (
              <button
                key={name}
                className="flex cursor-pointer flex-col items-center gap-0.5"
                onClick={() => setApp(name)}
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-linear-to-b from-neutral-200 to-neutral-500 text-xl shadow">
                  💃
                </span>
                <span className="text-[9px] text-white [text-shadow:0_1px_1px_rgb(0_0_0/0.8)]">
                  {name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        <button
          className="size-6 cursor-pointer text-neutral-400 disabled:invisible"
          disabled={app === undefined}
          onClick={() => (contact === undefined ? setApp(undefined) : setContact(undefined))}
        >
          ◀
        </button>
        <button
          className="size-9 cursor-pointer rounded-full border-2 border-neutral-600 bg-black"
          onClick={() => {
            setApp(undefined);
            setContact(undefined);
          }}
        />
        <div className="size-6" />
      </div>
    </div>
  );
};
