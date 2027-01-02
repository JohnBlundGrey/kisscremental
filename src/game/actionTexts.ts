import type { Girl } from "./girls";
import type { TensionAction } from "./tension";

type ActionTexts = Partial<
  Pick<TensionAction, "action" | "reaction" | "likedReaction" | "failReaction">
>;

/** Girls' own tension action texts by action name, keyed by tailored id, archetype and hair color like "renaissance/black", or archetype like "renaissance". */
const ACTION_TEXTS: Partial<Record<string, Partial<Record<string, ActionTexts>>>> = {
  "normal/black": {
    "Pick-up line": {
      reaction: "She raises one eyebrow, slowly, and waits for you to hear it yourself.",
    },
  },
  "normal/blonde": {
    Hug: {
      reaction: "She sinks into it like she's been waiting all day for someone to lean on.",
    },
  },
  "normal/red": {
    "Ask for her number": {
      likedReaction: "She types it in, then makes you call it right there so she knows it works.",
    },
  },
  climber: {
    "Pick-up line": {
      reaction: "She grins and says she'd have lapped you twice by now.",
      likedReaction: "She laughs and asks what her split time was.",
      failReaction: "She checks her watch like she's timing how long the silence lasts.",
    },
    Hug: {
      reaction: "She hugs back harder than you expected, and your ribs notice.",
      likedReaction: "She squeezes tight and holds on until you're the one who lets go.",
      failReaction: "She gives you a quick one-armed hug, the kind teammates give.",
    },
  },
  "climber/black": {
    "Ask for her number": {
      reaction:
        "She snatches your phone, saves her number under a row of climbing emojis and hands it back.",
    },
  },
  "climber/blonde": {
    Hug: {
      likedReaction: "She lifts you clean off the ground and sets you down laughing.",
    },
  },
  "climber/red": {
    Hug: {
      reaction: "She throws her arms around you like you just won something.",
    },
  },
  renaissance: {
    "Pick-up line": {
      reaction: "She snorts and tells you that line was old when her dress was in fashion.",
      likedReaction:
        "She curtsies and says she's been too busy sewing to run anywhere, but she'll allow it.",
      failReaction: "She goes back to adjusting her sleeve like you never spoke.",
    },
    Hug: {
      reaction: "You run into a wall of boning and wool. She laughs at your face and hugs you back.",
      likedReaction: "She melts into it, and you feel her laugh through the bodice.",
      failReaction: "She holds you off by the shoulders and warns you about the pins.",
    },
    "Ask for her number": {
      action: "You tell her the dress is stunning and ask if you can take her picture.",
      reaction:
        "She smooths her apron and poses. When you show her the photo, she takes your phone and adds her number so you can send it to her.",
      likedReaction:
        "She points out every seam she's proud of before she poses, then adds her number so you can send her the picture.",
      failReaction: "She lets you take the picture, but says it will have to do.",
    },
  },
  "renaissance/black": {
    Hug: {
      reaction: "She stands still for a moment, then rests her cheek against your shoulder.",
    },
    "Ask for her number": {
      action:
        "You take her picture, then show it to her on a new contact page with the number left empty.",
      reaction: "She looks at the screen, then at you, and types her number in without a word.",
      likedReaction: "She laughs, fills in her number and adds a needle emoji after her name.",
      failReaction: "She hands the phone back with the number still empty.",
    },
  },
  "renaissance/blonde": {
    "Pick-up line": {
      reaction: "She laughs loud enough that people at the next stall turn around.",
    },
  },
  "renaissance/red": {
    Hug: {
      failReaction: "She slips out of it and tells you the dress is worth more than your hug.",
    },
    "Ask for her number": {
      reaction:
        "She strikes a pose, then tells you that you'll need her number if you want to send her that.",
      likedReaction:
        "She poses, then takes your phone before you can lower it and puts her number in herself.",
    },
  },
};

/** The action with her own texts where she has them. Each text comes from her tailored id, her archetype and hair color, her archetype, then the action. */
export const getActionTexts = (action: TensionAction, girl: Girl) => {
  const archetype = girl.archetype.toLowerCase();
  return {
    ...action,
    ...ACTION_TEXTS[archetype]?.[action.name],
    ...ACTION_TEXTS[`${archetype}/${girl.hairColor.toLowerCase()}`]?.[action.name],
    ...(girl.tailored && ACTION_TEXTS[girl.tailored]?.[action.name]),
  };
};
