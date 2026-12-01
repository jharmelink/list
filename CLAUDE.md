# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```sh
yarn typecheck                         # tsc --noEmit over src + test
yarn test                              # run all tests (vitest)
yarn test:coverage                     # run tests with coverage thresholds enforced
yarn test:update                       # update snapshots
yarn vitest run test/list.spec.ts      # run a single test file
yarn vitest run -t "should group by"   # run tests matching a name
yarn lint                              # eslint (flat config scopes src + test)
yarn lint:fix                          # eslint --fix
yarn format                            # prettier --check
yarn format:fix                        # prettier --write
yarn build                             # vite library build (ESM) into dist/
```

Vitest does not typecheck `*.spec.ts` files. `yarn typecheck` does, and it is what verifies the `@ts-expect-error` lines in `test/list.spec.ts`; run it together with `yarn test`. Coverage thresholds (`yarn test:coverage`) are enforced: 100% lines, functions, branches and statements.

## Architecture

`@jharmelink/list` is an immutable, type-safe collection library. A list wraps a `readonly T[]` and every transformation returns a **new** list instance — `items` is never mutated.

### One class

`List<T>` (`src/list.ts`) is the only list class. Its constructor is private: `List.from` copies its input and `List.of` takes rest arguments, so no caller holds a reference to `items`. `toArray()` returns a copy for the same reason.

Methods that only apply to some item types take a `this` parameter, so they only compile on a matching list:

- `sum` / `sub` / `min` / `max` — `this: List<number>`.
- `join` — `this: List<string>`.
- `sort` — `this: List<S>` with `S extends number | string`.
- `add` — items implement `Addable`; folds items via each item's `add`.
- `equals` — items implement `Comparable`; order-independent multiset equality via each item's `equals`.
- `mergeBy` — items implement `Mergeable`; merges same-key items via each item's `merge`.

The `Addable` / `Comparable` / `Mergeable` interfaces live in `src/interface/`. There are no runtime checks that items implement them; the `this` types are the gate.

## Code style

See `.claude/code-style.md` for the full list of code style rules. Read that file before writing or reviewing code in
this project. When the user gives a new code style rule, add it to `.claude/code-style.md` — that file is the single
source of truth for style in this repo. Do not save style rules to auto-memory.

### Build & release

- Build is a Vite **library** build emitting ESM (`index.js`) plus one bundled `index.d.ts` (`tsconfig.build.json` is declaration-only and used by `vite-plugin-dts` — Vite produces the JS).
- Releases are automated via **semantic-release** driven by **Conventional Commits** (`commitlint` enforces this). Commit types map to changelog sections in `.releaserc.yaml`: `feat` → Features, `fix` → Bug fixes; `chore`/`perf`/`test` are hidden. Use these prefixes. A breaking change is `feat!:` / `fix!:` or a `BREAKING CHANGE:` footer. Prefer `!`: a footer swallows the trailer lines after it (`Co-Authored-By`, `Claude-Session`) into the release notes.
- Only `main` publishes (`.github/workflows/publish.yml`). Pull requests run `.github/workflows/ci.yml`: commitlint, typecheck, lint, format, tests with coverage and build.
