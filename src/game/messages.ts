import { mapValues } from "lodash-es";
import type { Girl } from "./girls";

/** A phone message from her or you: text, or an image key looked up for her like other images. */
export type Message = { from: "her" | "you" } & ({ text: string } | { image: string });

/** A saved girl's phone chat: every message sent, how many you've read, and the chains sent. */
export type Chat = { messages: Message[]; read: number; chains: string[] };

/** Each archetype's message chains by id. */
const CHAINS: Partial<Record<string, Partial<Record<string, Message[]>>>> = {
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

/** Her chat with chain `id` added, in her archetype's version. Unchanged if it was sent before or her archetype doesn't have it. */
export const sendChain = (chat = EMPTY_CHAT, girl: Girl, id: string) => {
  const messages = CHAINS[girl.archetype]?.[id];
  if (!messages || chat.chains.includes(id)) return chat;
  return { ...chat, messages: [...chat.messages, ...messages], chains: [...chat.chains, id] };
};

/** Every saved girl's chat at the end of a meeting, with each chain whose trigger is met sent. */
export const sendMeetingEndChains = (
  savedGirls: Record<string, Girl>,
  chats: Record<string, Chat>,
) => mapValues(savedGirls, (girl, id) => sendChain(chats[id], girl, "greeting"));
