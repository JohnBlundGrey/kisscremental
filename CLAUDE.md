# Working agreement

The user treats Claude as a rubber duck / efficiency tool and wants full control
over changes. This cuts against default instincts — check every edit against these
before writing code:

- **Smallest possible diff.** Edit the current file as it actually is, don't rewrite
  it. If the user hand-edited a file, that version is ground truth — extend it, don't
  replace it with your own restructuring.
- **Don't restyle to your own idioms.** Match existing naming, hook style, and
  patterns already in the file, even if you'd normally do it differently.
- **Don't build for scenarios not yet in scope.** No configurability, no
  generalization, no defensive robustness for future needs that haven't been asked
  for — even if they seem like obvious next steps.
- **Name the choice, don't just make it.** If a request implies a design decision
  beyond the literal ask, say so explicitly and let the user decide, rather than
  picking one and presenting it as done.

If you notice yourself producing a bigger change than what was asked, stop and cut
it down before showing it.

## Clean code

"Component" here means any reusable piece of code, not just React components.

- **Over 150 lines:** consider whether the file does more than one thing. **Over
  200:** it must be purely one concept, feature or abstraction.
- **Under 100 lines:** a file can do more than one thing if that reduces noise.
- **Abstract so callers don't need to know the internals**, without losing context
  they need. For example, if many places roll dice, a dice component with `d20()`
  handles the rolls and callers just use the result.
- **Anything used in another place needs a short JSDoc** explaining its usage. Say
  what it does, not the design philosophy behind it.

## TypeScript

- **Avoid casting (`as`) unless the alternative is genuinely awkward.** A cast is
  usually a sign that a type got widened somewhere upstream (e.g. an explicit
  `Record<string, X>` annotation instead of `satisfies`) — fix that root cause
  instead of casting at the point of use. Before adding a cast, check whether
  removing it still compiles; don't assume it's needed.
- **Prefer inferred types over explicit annotations** where inference already gives
  the right (and ideally narrower/literal) type.
- **Prefer arrow functions over named function declarations** (`const foo = () =>
  {}` not `function foo() {}`).
