import { mapValues } from "lodash-es";
import { hasAchievement } from "./achievements";
import type { Girl, UnlockableImage } from "./girls";

/** A phone message from her or you: text, or an image of her. Reading an image unlocks it and makes it her contact image. Reading one with `unlocks` unlocks that place. */
export type Message = { from: "her" | "you"; unlocks?: "Circus" } & (
  | { text: string }
  | { image: UnlockableImage }
);

/** A saved girl's phone chat: every message sent, how many you've read, and the chains sent. */
export type Chat = { messages: Message[]; read: number; chains: string[] };

/** Each tailored girl's and archetype's message chains by id. */
const CHAINS: Partial<Record<string, Partial<Record<string, Message[]>>>> = {
  alex: {
    greeting: [
      { from: "you", text: "guess who's back in town" },
      { from: "her", text: "no way. ten years and not even a heads up??" },
      { from: "you", text: "went to a bar tonight. met a girl. completely fumbled it" },
      { from: "her", text: "lol of course you did" },
      { from: "her", text: "ok but that's just practice. figure out what went wrong and work on it" },
    ],
    gym: [
      { from: "you", text: "the girl tonight talked about her workouts the whole time" },
      { from: "her", text: "and you just nodded along?" },
      {
        from: "her",
        text: "there's a gym on main street. go lift something, then you'll have something to say",
      },
    ],
    fair: [
      { from: "you", text: "got a girl's number today" },
      { from: "her", text: "look at you" },
      {
        from: "her",
        text: "the fair's in town this month. take her there, any girl would enjoy a trip to the fair",
        unlocks: "Circus",
      },
      { from: "you", text: "how would you know?" },
      { from: "her", text: "did you forget i'm a girl too?" },
      { from: "her", image: "selfie" },
    ],
  },
  Normal: {
    greeting: [
      {
        from: "her",
        text: "hey it's me from the bar!! sorry if this is weird, my friend said i should text first lol",
      },
    ],
  },
};

const EMPTY_CHAT: Chat = { messages: [], read: 0, chains: [] };

/** Her chat with chain `id` added, in her own version if she's tailored, otherwise her archetype's. Unchanged if it was sent before or she doesn't have it. */
export const sendChain = (chat = EMPTY_CHAT, girl: Girl, id: string) => {
  const messages = CHAINS[girl.tailored ?? girl.archetype]?.[id];
  if (!messages || chat.chains.includes(id)) return chat;
  return { ...chat, messages: [...chat.messages, ...messages], chains: [...chat.chains, id] };
};

/** When each chain is sent, checked at the end of every meeting. */
const TRIGGERS = {
  greeting: () => true,
  gym: (_, achievements) => hasAchievement(achievements, "Workout Partner"),
  fair: (savedGirls) => Object.values(savedGirls).some(({ tailored }) => !tailored),
} satisfies Record<string, (savedGirls: Record<string, Girl>, achievements: boolean[]) => boolean>;

/** Every saved girl's chat at the end of a meeting, with each chain whose trigger is met sent. */
export const sendMeetingEndChains = (
  savedGirls: Record<string, Girl>,
  chats: Record<string, Chat>,
  achievements: boolean[],
) =>
  mapValues(savedGirls, (girl, id) =>
    Object.entries(TRIGGERS)
      .filter(([, trigger]) => trigger(savedGirls, achievements))
      .reduce((chat, [chain]) => sendChain(chat, girl, chain), chats[id]),
  );
