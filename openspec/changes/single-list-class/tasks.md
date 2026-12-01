# Tasks

All tasks are completed on the branch. Task 3.4 was added after the pull request review.

## 1. Single List class

- [x] 1.1 Rewrite `src/list.ts` as one `List<T>` with a private constructor, `from`/`of`, and `this`-typed `sum`, `sub`, `min`, `max`, `join`, `sort`, `add`, `equals` and `mergeBy`; verify with `yarn typecheck`
- [x] 1.2 Remove `src/abstract-list.ts`, `src/addable-list.ts`, `src/comparable-list.ts`, `src/mergeable-list.ts`, `src/number-list.ts`, `src/string-list.ts` and `src/global/`, and export only `interface` and `list` from `src/index.ts`; verify `dist/index.d.ts` declares only `List`, `Addable`, `Comparable` and `Mergeable` after `yarn build`
- [x] 1.3 Make `equals` a multiset comparison, `mergeBy` Map-based, `min`/`max` reduce-based with `undefined` for an empty list, and `sortBy` a total order with `'asc' | 'desc'` in `src/util/sort.ts`; verify with the `comparable items`, `mergeable items`, `number items` and `sort` tests in `test/list.spec.ts`
- [x] 1.4 Rename `filterEmpty` to `filterNullish`, add `find`, `isEmpty`, `reverse` and `toJSON`, let `concat` take any iterable, and make callback `index`/`array` required; verify with the `read` and `transform` tests
- [x] 1.5 Replace the six spec files with `test/list.spec.ts`, including `@ts-expect-error` lines for every type-specific method; verify `yarn test:coverage` passes its thresholds
- [x] 1.6 Rewrite `README.md` for the single class with a "Migrating from 1.x" section, and update `CLAUDE.md` and `.claude/code-style.md`; verify `yarn format` passes

## 2. Tooling

- [x] 2.1 Add a `typecheck` script and drop `--typecheck` from the test scripts in `package.json`; verify `yarn typecheck` fails on a type error in a spec file
- [x] 2.2 Enforce `curly` and ban `let` for `src` and `test` in `eslint.config.ts`; verify `yarn lint` passes
- [x] 2.3 Point `format` at the whole repo and add `.prettierignore` for `.claude` and `openspec`; verify `yarn format` passes
- [x] 2.4 Rename the commitlint config to `commitlint.config.cjs` and turn off the body and footer line-length rules; verify `yarn commitlint --from HEAD~2 --to HEAD` passes
- [x] 2.5 Set `engines.node` to `>=20`, add `"sideEffects": false`, remove `tslib` and the unused `@src` alias; verify `yarn build` and `yarn test` pass

## 3. CI and release

- [x] 3.1 Add `.github/workflows/ci.yml` for pull requests (commitlint, typecheck, lint, format, coverage, build); verify each step's command passes locally
- [x] 3.2 Limit `.github/workflows/publish.yml` to `main`, run the checks before `yarn release`, use `--frozen-lockfile`, and remove the skip-tests input and the branch-name step; verify each step's command except the release passes locally
- [x] 3.3 Remove the prerelease branch and the `breaking` type from `.releaserc.yaml`; verify the file lists only `main` under `branches`
- [x] 3.4 Add a `test-node-20` job to `.github/workflows/ci.yml` that installs with `--ignore-engines` and runs `yarn test` on Node 20, the lowest version `engines.node` allows; verify the job passes on the pull request

## 4. OpenSpec

- [x] 4.1 Remove the repo-local OpenSpec 1 skills (`.claude/skills/openspec-*`) and commands (`.claude/commands/opsx/`), which the user-wide OpenSpec skills replace; verify `openspec validate --all --strict` passes

## Workflow follow-up

- Open a pull request and confirm `ci.yml` passes on GitHub.
- Commit with `feat!:` or a `BREAKING CHANGE:` footer so the release is a major.
- Archive the change after the pull request is merged.
