# Design

Incremental/roguelite with a dating sim theme. Goal: a complete first run before
New Year 2027. No prestige until the first loop is finished.

## General rule

- **Active and passive feed each other.** These are the two main tabs. Features are
  sub-tabs within them.
- **Start with only what the current stage needs.** New stages can unlock new
  self-development.
- **Failure is natural and still gives progress.**
- **Passives are a choice.** Different girls benefit from different stats.
- **Girls come in tiers**, with a significant jump in difficulty between them.
- **Generated girls first.** Tailored girls are a mid-stage reward.

## First loop

- Active: first meetings. They can fail; success unlocks the girl. Succeeding with
  her after that is a separate challenge.
- Passive: fitness and charm.

## First version

- Meeting mechanics stop at change of pace. The only new one is tension, with tier 1.
- Growth comes from attributes and locations.
- Goal: her number. Asking for it is a tension action, so it needs enough tension and
  costs patience. It locks in her name, age and looks. Two women can share the same
  images.
- Later: some actions are kept between dates. Her number is the first, so you start
  the next date with its tension income.
- Tier 1 unlocks tension for tier 0, which sends you back to tier 0 for numbers, so
  neither goes obsolete.
- Changes of pace get flavor text.

## Tier 1: climber

- **Tier:** divides her patience by a constant per tier, so builds keep their order and
  margins. Interest pays more determination per tier.
- **Preferences:** random, and can be locked stats. Her interest leans to fitness. She
  has one dislike: a random stat she isn't interested in. Tier 0 has no dislikes.
- **Dislike:** ascending the producer of that stat costs more patience. A fitness
  dislike weakens fitness's boost to production by a factor.
- Later: likes could mirror dislikes.

## Tension (tier 1)

- **Three layers:** attraction is long-term chemistry, interest is this meeting's
  connection, tension is this meeting's intimacy. Connection unlocks the relationship,
  intimacy unlocks eroticism.
- **Tier 1** has less patience and slower interest, but interest pays more determination.
- **Actions** (pick-up line, hug, arm around her, later a kiss) can each be done once per
  meeting. Many have their own image.
- **Patience cost** is a random range set by her personality, and falls with attraction
  and interest (probably peak). Preferences start hidden.
- **Tension** trickles in from actions done, faster for bolder ones and with attraction.
  It boosts all producers and never resets or gets spent. Bolder actions require some.
- **Dislikes** still raise tension. The push and pull is the point.
- Her first change of pace unlocks tension for tier 0.
- Later: tension could lower the change of pace requirement.

## Later

- **Four-ingredient drinks:** a harder set that pays more, for example through a
  promotion. Mojito (rum, mint, lime, sugar), Whisky sour (whisky, lemon, sugar,
  egg white), Cosmopolitan (vodka, triple sec, cranberry, lime), Tom Collins (gin,
  lemon, sugar, soda), Manhattan (whisky, vermouth, bitters, cherry).
- **Feats:** pass/fail gym challenges (10 push-ups, 100 push-ups, handstand). Each
  is a fixed set checked with the lifting energy cost, so energy and fatigue matter.
  Heavy, low-rep feats lean on Strength, long ones on Stamina. Plain feats give a
  permanent bonus the first time. Flashy feats unlock a peacock move at fitting
  places: same check, a public failure costs something, and energy and fatigue
  limit how often you can use it.

## Attraction rework (ideas, not settled)

- **Attributes and feats:** impression = attribute × feats. Attributes are the
  baseline and every level should matter. Feats (1RM, 10RM, 100 push-ups) are
  multipliers, so new ones are easy to add. Strength only counts through feats.
- **Patience:** a weighted sum of `base^impression` per stat, so a 4, 3, 2, 3 beats a
  3, 3, 3, 3. One global base, used for balancing.
- **Preferences:** weights in that sum. They make an impression count for more, not
  roll higher. A dislike is a low weight, which punishes a too specialized build.
- **Tiers:** divide the final patience, see Tier 1. Any tier can reach 100% with
  enough stats.
- **Scale:** 100% could be e308, a nod to the infinity problem. 0.1% is then about
  one doubling.

Open questions:

- Should 100% map to patience or interest? Interest is the measure of success.
- How much should luck matter? A flat bonus keeps its value, a percentage grows.
- Should one maxed stat be enough for 100%? With a plain sum it nearly is.
