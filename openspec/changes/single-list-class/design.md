# Design

## Context

See proposal.md for the motivation. Before this change, `AbstractList` held the shared operations and six subclasses each repeated `filter`, `map`, `flatMap`, `filterEmpty` and about ten `toXxxList` / `flattenToXxxList` conversions. All six files imported each other. The conversions existed because `NumberList.map` could only return numbers.

This document records decisions that were already made and built on the branch.

## Goals / Non-Goals

**Goals:**

- One list class, with no conversions between list types.
- A list that cannot be changed from outside.
- Correct `equals`, `sortBy`, `mergeBy`, `min` and `max`.
- Type errors and style violations fail CI before anything is published.

**Non-Goals:**

- A CommonJS build.
- New collection operations beyond `find`, `isEmpty` and `reverse`.
- Changing the `Addable`, `Comparable` and `Mergeable` interfaces.
- Changing how the release is authenticated (see Open Questions).

## Decisions

### One class with `this`-typed methods

Type-specific methods declare a `this` parameter: `sum(this: List<number>)`, `join(this: List<string>)`, `add<A extends Addable<A>>(this: List<A>, initialValue: A)`. The compiler rejects the call on any other list.

Alternatives considered:

- Keep six classes and move the conversions to the base class. The base class would import its own subclasses, which breaks `extends` at module load depending on import order. It also keeps the either-addable-or-comparable limit.
- Free functions (`sum(list)`). No chaining, and a bigger change for consumers than keeping the method names.

### Private constructor, copy at the edges

The constructor is private. `List.from` copies with `Array.from`, `List.of` receives a fresh rest array, and every internal call passes a newly built array. `toArray()` and `toJSON()` return a copy.

Alternative considered: copy in a public constructor. Every transforming operation would then copy twice.

### No runtime interface checks

`isAddable`, `isComparable` and `isMergeable` are removed. They only fired for callers who cast to `any`, and `equals` scanned both lists for it on every call.

### `equals` as multiset comparison

`equals` copies the other side, then for each item finds and removes one match. Lengths must be equal first. This stays quadratic in the worst case, because `Comparable` only offers pairwise `equals` and no hash or order.

### `mergeBy` on a `Map`

Items are folded into a `Map` keyed by the identifier, which gives linear time, first-seen order, and the same key comparison as `groupBy` and `distinctBy`.

### Total order for `sortBy`

The comparator handles three cases: two strings (fixed `en` collator), two numbers (`NaN` last, otherwise `a - b`), and mixed (number first). Descending multiplies the result by -1, so `NaN` comes first in descending order.

Alternative considered for strings: code-unit comparison. It is locale-independent but puts `'B'` before `'a'`, which is wrong for names.

### `min` and `max` with `reduce`

`Math.max(...items)` overflows the call stack around a few hundred thousand items. `reduce` has no limit. An empty list returns `undefined`, the same as `first()` and `last()`.

### Names follow decimal.js

`add`, `sub`, `sum`, `equals`, `min` and `max` keep their decimal.js names, so `sub` stays. The convention is recorded in `.claude/code-style.md`.

### Typecheck as its own command

`vitest --typecheck` only checks `*.test-d.ts` files, and the project has none, so it reported no errors for any input. `yarn typecheck` runs `tsc --noEmit` over `src` and `test`. The `@ts-expect-error` lines in `test/list.spec.ts` make the type restrictions part of that check.

### CI split

`ci.yml` runs on pull requests: commitlint, typecheck, lint, format, coverage, build. A second job runs the tests on Node 20, the lowest version `engines.node` allows. `publish.yml` runs the same checks and then `yarn release`, on `main` only. `semantic-release` is already a dev dependency, so the third-party release action is not needed.

commitlint's body and footer line-length rules are off, because commit bodies in this repo are unwrapped paragraphs.

## Risks / Trade-offs

- Every consumer breaks → one major release, with a migration list in `README.md`.
- Callers who cast to `any` now get a `TypeError` from the missing method instead of a descriptive error → accepted; the types are the contract.
- `toArray()` copies on every call → accepted for a list that cannot be changed from outside.
- The fixed `en` collator sorts differently from a user's own locale → `toSorted` takes a custom comparator.
- Branch prereleases are gone, so a branch can no longer be tested from npm → use `yarn link` or a packed tarball.
- The new workflows have only been checked locally step by step, not run on GitHub → the first pull request shows whether they pass.

## Migration Plan

1. Merge with a `feat!:` commit or a `BREAKING CHANGE:` footer so semantic-release cuts a major.
2. Consumers follow "Migrating from 1.x" in `README.md`.
3. Rollback: consumers pin the last 1.x version.

## Open Questions

- `publish.yml` sets both `id-token: write` and `NPM_TOKEN`. Which one authenticates the publish depends on whether npm trusted publishing is configured for the package. The unused one can be removed later without affecting this change.
