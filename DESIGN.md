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
  margins. Every producer is slowed by a factor per tier, which stacks down the chain, so
  tension is needed to get far. Interest pays more determination per tier.
- **Gym:** she only shows up there, and stays twice as long as a normal girl.
- **Preferences:** random, and can be locked stats. Her interest leans to fitness. She
  has one dislike: a random stat she isn't interested in. Tier 0 has no dislikes.
- **Dislike:** ascending the producer of that stat costs double patience plus a flat
  amount, which hurts early and fades as patience grows. Her impression of that stat
  counts as 0 in attraction, so a dislike of your spiked stat hurts. A fitness dislike weakens
  fitness's boost to production by a factor and adds a smaller flat amount to every
  ascension. A dislike of a tension action's stat raises its base cost.
- Later: likes could mirror dislikes.

## Tension (tier 1)

- **Three layers:** attraction is long-term chemistry, interest is this meeting's
  connection, tension is this meeting's intimacy. Connection unlocks the relationship,
  intimacy unlocks eroticism.
- **Tier 1** has less patience and slower interest, but interest pays more determination.
- **Actions** (pick-up line, hug, arm around her, later a kiss) can each be done once per
  meeting. Many have their own image.
- **Patience cost:** a base cost that falls by a factor per power of ten of peak
  interest, times a random roll (1–2) when used. A roll above her remaining patience
  empties it and fails; a drink allows a retry. Preferences start hidden.
- **Action stats:** each action has a stat (pick-up line creativity, hug charm, number
  charm, kiss fitness). Not every action has a dislike achievement. Her dislike of it raises the base cost, her liking it raises tension income
  per level of the stat.
- **Texts:** each action has a success, a liked and a fail text.
- **Built:** pick-up line (affordable around a few tens of millions after spending on
  the first three producers, 0.1/s) and hug (affordable after change of pace, needs 5K
  tension, 50/s) and her number (needs 50M tension, 500/s, costs 50–100 late). The
  cost's floor is its base to the power of 0.2, so later actions stay expensive. Hug and
  number values are untested, and the number doesn't save her yet.
- **Tension** trickles in from actions done, faster for bolder ones and x2 per change of
  pace like producers, which gives tier 0 its edge for tension. It boosts all
  producers and never resets or gets spent within a meeting. Bolder actions require
  some. The boost is x1.2 per power of ten of tension, so each new action is worth more
  than the last and needs stricter balancing.
- **Tuning goal:** spending all patience on producers raises interest, which makes the
  action cheaper. The choice is the last expensive ascension against the action. The
  first drink at 10B refills patience, so going all in to reach it is a valid plan.
- **Dislikes** still raise tension. The push and pull is the point.
- **Dislike achievements (built for creativity and charm):** do an action with a girl
  who dislikes its stat, so they come in action order. The reward is that action's liked
  buff on every meeting (no stacking with her liking it). Fitness waits for the kiss,
  intelligence for its action.
- **Tier 0 tension (built):** the Higher Stakes achievement, 1 change of pace with a
  climber. Can go up to 2 if it's too easy.
- **Idle:** an overnight meeting likely reaches 10B without tension. Probably needs
  another small production nerf eventually.
- Later: tension could lower the change of pace requirement.

## Saved girls (after her number)

- **Dates:** invite her to a place. Each place rerolls her impression of its stat (gym
  fitness, bar charm), so leveling after you met her pays off. New places can cover
  creativity and intelligence.
- **Running into her:** when a place would generate a girl with her look and she's free,
  she shows up instead at some chance (50%?). Approaching her is a normal meeting plus
  her saved tension income. Seated, she gets the place's rerolls like anyone else.
- **Rewards:** achievements, such as a first number or a climber's number. A resource per
  unique number can come later, once there are enough types to collect.
- Open: several saved girls with the same look.

## Later

- **Four-ingredient drinks:** a harder set that pays more, for example through a
  promotion. Mojito (rum, mint, lime, sugar), Whisky sour (whisky, lemon, sugar,
  egg white), Cosmopolitan (vodka, triple sec, cranberry, lime), Tom Collins (gin,
  lemon, sugar, soda), Manhattan (whisky, vermouth, bitters, cherry).
- **Records (built):** fitness impressions are multiplied by 1 + (1RM + 10RM) / 400 when
  a girl is rolled, so you build first and show off after.
- **Pull-up feat:** a feat using the lift cost with tunable factors (weight, strength,
  fatigue), e.g. 10 pull-ups at 75 kg with strength counting more. Unlocks +10% to the
  feat multiplier. Not settled.
- **Feats:** pass/fail gym challenges (10 push-ups, 100 push-ups, handstand). Each
  is a fixed set checked with the lifting energy cost, so energy and fatigue matter.
  Heavy, low-rep feats lean on Strength, long ones on Stamina. Plain feats give a
  permanent bonus the first time. Flashy feats unlock a peacock move at fitting
  places: same check, a public failure costs something, and energy and fatigue
  limit how often you can use it.
- **Circus:** Creativity location with room for many small acts (tarot, mirror maze,
  rigged games, acrobatics, animal handling) and new archetypes (acrobat, fortune teller,
  tamer). First mini-game idea: tarot readings using real card meanings, learned like
  drink recipes. The location unlocks before its job; how you get the job is open.

## Attraction rework (not built)

- **Attributes:** aspects of you (the stats), levelled with determination.
- **Impressions:** her view of each attribute, earned by impressing her: rolled from
  your level (`level^0.6 / 2.5`, level 18 ≈ 2.3 plus luck), rerolled by skills (drinks, gym
  sets).
- **Luck:** the roll's bonus has a chance of 0.2^(k²) to reach k: median ≈ 0.66, 1.5 ≈
  2.7%, 2 ≈ 1 in 600.
- **Preferences:** a dislike makes the impression harder to get (× 0.5 on the roll),
  then it counts like any other. An interest counts more: its impression is × 1.15 in the
  curve.
- **Two translations of an impression:**
  - **Patience:** `60 × mean of 2^(0.4 × (w × impression)^1.71)`, w 1.15 for interests,
    else 1. Impression 1 ≈ 79, 2 ≈ 150, 3 ≈ 370, ~98 hits the number limit (e308). The top
    term dominates, so a high preferred impression beats a high average. The fitness
    milestone makes the 0.4 × 1.1.
  - **Production:** boosts its producer, multiplied by feats.
- **Attraction:** the overall relationship level and starting patience: the same mean on
  the impression scale, `(log2(mean) / 0.4)^(1 / 1.71)`. Computed in log space. Shown
  as one number, with her impressions (♥ interest, ✕ dislike) on hover.
- **Skills → feats → production; skills → rerolls.** Feats no longer multiply the
  impression itself, so they don't inflate patience.
- **Tension** stays tied to attribute levels for now.
- **Tiers** still divide patience.

