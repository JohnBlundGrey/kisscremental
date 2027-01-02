import { useState } from "react";
import { readMessage } from "./game/actions";
import { usePlayerStore } from "./store/playerStore";
import { getMessageImage, getPickedImage } from "./world/images";

const APPS = [
  ["Contacts", "💃"],
  ["Messages", "💬"],
] as const;

/** An app's title bar. */
const AppTitle = ({ title }: { title: string }) => (
  <p className="border-b border-[#2d3642] bg-linear-to-b from-[#b2bccb] to-[#6d83a1] py-1.5 text-center text-sm font-bold text-white [text-shadow:0_-1px_0_rgb(0_0_0/0.4)]">
    {title}
  </p>
);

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
      <AppTitle title={girl ? girl.name : "Contacts"} />
      {girl ? (
        <div className="flex flex-1 flex-col overflow-y-auto bg-white">
          <div className="flex items-start gap-2 border-b border-neutral-300 p-2">
            <img
              className="h-30 w-20 rounded object-cover object-top"
              src={getPickedImage(girl)}
              alt=""
            />
            <div>
              <p className="font-bold">{girl.name}</p>
              <p>{girl.age}</p>
              {girl.interests.length > 0 && (
                <p className="mt-1 text-xs">Likes {girl.interests.join(", ")}</p>
              )}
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
                src={getPickedImage(girl)}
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

/** Your chat with a saved girl, up to the last message read. Tapping the text field shows the next message, with your own typed into it first. */
const Chat = ({ girlId }: { girlId: string }) => {
  const girl = usePlayerStore((state) => state.savedGirls[girlId]);
  const { messages, read } = usePlayerStore((state) => state.chats[girlId]);
  const next = messages.at(read);

  return (
    <>
      <div className="flex flex-1 flex-col gap-1 overflow-y-auto bg-white p-2 text-xs">
        {messages.slice(0, read).map((message, index) => (
          <span
            key={index}
            className={`max-w-[80%] rounded-lg px-2 py-1 ${message.from === "her" ? "self-start bg-neutral-200" : "self-end bg-[#4a8fd8] text-white"}`}
          >
            {"text" in message ? (
              message.text
            ) : (
              <img className="rounded" src={getMessageImage(girl, message.image)} alt="" />
            )}
          </span>
        ))}
        {next?.from === "her" && (
          <span className="self-start text-neutral-400 italic">{girl.name} is typing…</span>
        )}
      </div>
      <button
        className="flex cursor-pointer items-center gap-1.5 border-t border-neutral-400 bg-linear-to-b from-[#dfe3e8] to-[#b4bcc8] p-1.5 text-left text-xs disabled:cursor-default"
        disabled={!next}
        onClick={() => readMessage(girlId)}
      >
        <span className="flex-1 truncate rounded-full border border-neutral-400 bg-white px-2.5 py-1 shadow-[inset_0_1px_2px_rgb(0_0_0/0.25)]">
          {next?.from === "you" && "text" in next ? (
            next.text
          ) : (
            <span className="text-neutral-400">Text message</span>
          )}
        </span>
        <span
          className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${next?.from === "you" ? "border-[#1f4f9a] bg-linear-to-b from-[#7ab0f0] to-[#2f6fd0] text-white [text-shadow:0_-1px_0_rgb(0_0_0/0.3)]" : "border-neutral-400 bg-linear-to-b from-neutral-100 to-neutral-300 text-neutral-400"}`}
        >
          Send
        </span>
      </button>
    </>
  );
};

/** The phone's messages app: girls who have messaged you with how many are unread, or the chat with the one at `contact`. */
const Messages = ({
  contact,
  setContact,
}: {
  contact?: string;
  setContact: (contact: string) => void;
}) => {
  const savedGirls = usePlayerStore((state) => state.savedGirls);
  const chats = usePlayerStore((state) => state.chats);

  return (
    <>
      <AppTitle title={contact === undefined ? "Messages" : savedGirls[contact].name} />
      {contact !== undefined ? (
        <Chat girlId={contact} />
      ) : (
        <div className="flex-1 overflow-y-auto bg-white">
          {Object.entries(chats)
            .filter(([, chat]) => chat.messages.length > 0)
            .map(([id, chat]) => (
              <button
                key={id}
                className="flex w-full cursor-pointer items-center gap-2 border-b border-neutral-300 px-2 py-1.5"
                onClick={() => setContact(id)}
              >
                <img
                  className="size-8 rounded object-cover object-top"
                  src={getPickedImage(savedGirls[id])}
                  alt=""
                />
                <span className="font-bold">{savedGirls[id].name}</span>
                {chat.read < chat.messages.length && (
                  <span className="ml-auto rounded-full bg-red-600 px-1.5 text-[10px] text-white">
                    {chat.messages.length - chat.read}
                  </span>
                )}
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
  const hasUnread = usePlayerStore((state) =>
    Object.values(state.chats).some(({ messages, read }) => read < messages.length),
  );
  const [app, setApp] = useState<(typeof APPS)[number][0]>();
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
        {app === "Messages" && <Messages contact={contact} setContact={setContact} />}
        {app === undefined && (
          <div className="grid flex-1 grid-cols-4 content-start gap-2 bg-linear-to-b from-[#1d3a5f] to-[#5b2a4e] p-2">
            {APPS.map(([name, icon]) => (
              <button
                key={name}
                className="flex cursor-pointer flex-col items-center gap-0.5"
                onClick={() => setApp(name)}
              >
                <span className="relative flex size-10 items-center justify-center rounded-lg bg-linear-to-b from-neutral-200 to-neutral-500 text-xl shadow">
                  {icon}
                  {name === "Messages" && hasUnread && (
                    <span className="absolute -top-1 -right-1 size-3 rounded-full bg-red-600" />
                  )}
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
