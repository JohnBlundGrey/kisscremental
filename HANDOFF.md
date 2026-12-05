# Handoff

Keep it simple, stupid. A fresh incremental game informed by an earlier project,
incredichad (`../incredichad/incredichad`). Nothing here is a spec: the theme and
core mechanic are undecided, and the user decides them.

## Goals

- Simple systems, so content is quick to make.
- Onion progression: one mechanic at a time, with new layers opening over time.
- No content comes from incredichad: no characters, story, text or art. Its code and
  DESIGN.md are not a template. Look there only when asked.

## What went wrong

- **Too many systems at once.** Attributes, skills, caps, affection, trust,
  attraction, sessions, chat and a minigame all existed before the first life story
  was finished.
- **Content was expensive to wire up.** One quest needed its actions, plus separate
  prerequisite, exclusion and session entries, a chat and an affection gate. Some
  beats also needed new engine code.
- **Design ran ahead of the game.** DESIGN.md filled up with unbuilt systems, and
  later sessions treated brainstormed ideas as requirements.
- **Tuning piled up.** Many numbers stayed placeholders, and interacting systems make
  them harder to tune.

## Ideas worth keeping

Options, not requirements. Add one only when the game needs it.

- Actions as plain typed data, with ids inferred from the object (`satisfies`, `keyof typeof`).
- One completion count per action. Progress, such as the calendar date, can be
  derived from the counts.
- Save only real progress. Derive everything else, so rebalancing also reaches old saves.
- One active action at a time, resolved from timestamps by a single game clock.
- Energy and rest as the basic loop.
- Sources that raise a cap are separate from sources that fill it.

## Suggestions (not decided)

- Define each piece of content in one place: text, requirements and effects together.
- Make each layer fun and give it finished content before starting the next.
- Before adding a system, name the content that needs it now.
- Keep design notes to what's built plus the next step.

## Setup

React 19 with React Compiler, TypeScript, Vite, Tailwind 4, ESLint with Prettier.
Zustand, lodash-es and Vitest are installed but not used yet. `App.tsx` is a
placeholder. Working rules are in CLAUDE.md, with more in Claude's memory for this folder.

## Next step

Brainstorm the first mechanic with the user. Don't build until they say so.
