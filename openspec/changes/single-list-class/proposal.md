# Proposal

## Why

A review of the library found wrong results (`equals` with duplicates, `sortBy` with `NaN`), a crash (`min`/`max` on large lists), type errors on normal use (callback `index`), and six near-identical list classes that forced a value to be either addable or comparable but not both. The next release is already a major (ESM only), so the breaking fixes go out together.

This change is written after the work was done on the branch. It records what was built and why.

## What Changes

- **BREAKING** One `List<T>` replaces `List`, `NumberList`, `StringList`, `AddableList`, `ComparableList`, `MergeableList` and `AbstractList`. Methods that only apply to some item types (`sum`, `sub`, `min`, `max`, `join`, `sort`, `add`, `equals`, `mergeBy`) only compile on a list of those items.
- **BREAKING** `toXxxList` and `flattenToXxxList` are removed; `map` and `flatMap` replace them.
- **BREAKING** `new List(items)` is removed. `List.from` copies its input and `toArray()` returns a copy, so a list cannot change after it is created.
- **BREAKING** `equals` compares as a multiset and accepts a list or an array.
- **BREAKING** `min()` and `max()` return `undefined` for an empty list, and work on lists of any size.
- **BREAKING** `filterEmpty` is renamed to `filterNullish`.
- **BREAKING** `sortBy(key, true)` becomes `sortBy(key, 'desc')`. `NaN` sorts after every other number, numbers sort before strings, and strings are compared with a fixed locale.
- **BREAKING** `add`, `equals` and `mergeBy` no longer check at runtime that items have the method.
- **BREAKING** `JSON.stringify(list)` gives an array.
- **BREAKING** `nonNullable` is no longer exported.
- Callbacks receive `index` and `array` as required parameters.
- `mergeBy` compares keys like `Map` keys and runs in linear time.
- `concat` accepts a list. `find`, `isEmpty` and `reverse` are added. `distinct` works on any item type.
- Method names keep following decimal.js (`add`, `sub`, `sum`, `equals`, `min`, `max`).
- Tooling: `yarn typecheck` replaces the `vitest --typecheck` flag, which checked nothing. ESLint enforces braces and bans `let` in `src` and `test`. Prettier checks the whole repo. commitlint loads and runs on pull requests.
- CI: a new workflow checks pull requests and branch pushes. Only `main` publishes; branch prereleases stop.
- `engines.node` is lowered to `>=20`.

## Capabilities

### New Capabilities

- `list`: the behavior of the `List` class that consumers rely on: immutability, type-gated methods, equality, merging, sorting and number operations.

### Modified Capabilities

- `test-coverage`: the requirements that name `AbstractList`, `NumberList`, `StringList`, the conversion methods, `filterEmpty` and `sortBy` with `reverse = true` are replaced by one requirement for the single `List`, and a requirement for the typecheck command is added.

## Impact

- **Public API**: every consumer must migrate. `README.md` has a "Migrating from 1.x" section.
- **Code**: `src/list.ts` rewritten; `src/abstract-list.ts`, `src/addable-list.ts`, `src/comparable-list.ts`, `src/mergeable-list.ts`, `src/number-list.ts`, `src/string-list.ts` and `src/global/` removed; `src/util/sort.ts` and `src/util/empty.ts` changed.
- **Tests**: six spec files removed; `test/list.spec.ts` covers the whole class.
- **Tooling**: `package.json`, `eslint.config.ts`, `vitest.config.ts`, `.prettierignore`, `commitlint.config.cjs`, `.releaserc.yaml`.
- **CI**: `.github/workflows/ci.yml` added, `.github/workflows/publish.yml` changed.
- **Dependencies**: `tslib` removed. No new dependencies.
- **Release**: needs a `feat!:` commit or a `BREAKING CHANGE:` footer.
