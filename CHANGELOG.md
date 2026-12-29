## v0.4.0 — 2026-12-29

### ✨ Features

- **protection:** add signed-URL prefetch, CDN failover, and 401/403 recovery (`d1e8f90`)

### 📚 Documentation

- readme updated (`dd659f7`)

### 📝 Other Changes

- Merge pull request #233 from taj54/main (`e20778d`)
- main' into main (`51e1d86`)
- Merge pull request #232 from taj54/main (`95fd986`)
- //github.com/taj54/interactive-video-core (`9e8ab72`)

## v0.3.12 — 2026-12-29

### ♻️ Refactoring

- **adapters:** split RemoteApiDecisionAdapter into submodules (`4a92f89`)
- **core:** split IVLabsPlayer and TimelineDebugger into modules (`e55ff58`)

### 🔧 Chores & Dependencies

- **vitest:** configure ESM loading for configLoader native (`dc35b6d`)
- type added in the package.json (`0eb7a03`)
- import renamed (`3e501ee`)
- remove unnecessary files (`81880fc`)
- update tsconfig for library declaration output (`5cf2b60`)

### 📝 Other Changes

- Merge pull request #230 from taj54/main (`409017c`)
- Merge pull request #229 from taj54/main (`cfdfe42`)
- //github.com/taj54/interactive-video-core (`941ee0a`)
- Merge pull request #228 from taj54/main (`a40e577`)

## v0.3.11 2026-12-23

### Changed

- Merge pull request #225 from taj54/main
- Refactor code structure for improved readability and maintainability
- update pnpm version to 12.30.1 in workflows and package files
- Merge pull request #223 from interactive-video-labs/dependabot/github_actions/taj54/universal-version-bump-1.7.2
- bump taj54/universal-version-bump from 1.7.0 to 1.7.2
- Merge pull request #219 from taj54/main

### Fixed

- update video URLs in README for correct asset paths

## v0.3.10 2026-12-12

### Added

- load player configuration from external JSON and improve player initialization

### Changed

- Merge pull request #217 from taj54/main
- Merge pull request #216 from taj54/main
- Merge pull request #215 from taj54/main
- Refactor test assertions for clarity and consistency
- Simplify npm publish step in release workflow

### Fixed

- update image and video URLs in README and example HTML

## v0.3.9 2026-12-08

### Changed

- Refactor npm publish step in release workflow

## v0.3.8 2026-12-08

### Added

- Add artifact metadata linking to npm registry in release workflow

### Changed

- Merge pull request #212 from taj54/main
- main' into main

## v0.3.7 2026-12-08

### Added

- Implement WebSocket-based live synchronization and media management
- implement mediaSourcesMatch utility and refactor related code for consistency
- trim trailing slashes from base URL in RemoteApiDecisionAdapter
- add badges for code of conduct, security policy, GitHub stars, open issues, and last commit in README
- add security policy documentation

### Changed

- Merge pull request #210 from taj54/main
- Update CONTRIBUTING and DEVELOPER guides for improved clarity and structure
- //github.com/taj54/interactive-video-core
- change analyticsOptions type from any to unknown for improved type safety
- Merge pull request #209 from interactive-video-labs/version-bump/v0.3.6
- bump version to v0.3.6
- Merge pull request #208 from taj54/main
- main' into main
- //github.com/taj54/interactive-video-core
- Merge pull request #207 from taj54/main
- Refactor InteractionManager and related types for improved type safety and response handling
- main' into main
- Merge pull request #206 from interactive-video-labs/version-bump/v0.3.5
- bump version to v0.3.5
- Refactor event listener management in IVLabsPlayer and SegmentManager for improved cleanup and maintainability
- Merge pull request #205 from taj54/main
- Add LiveSyncManager and StreamProtectionManager for enhanced live video synchronization and protection
- move type definition to liveSync.ts and clean up imports
- Implement code changes to enhance functionality and improve performance
- Validate stored decision history shape
- Share the local storage key across instances
- Keep decision storage collection stable
- Allow analytics hooks to unsubscribe
- Replace repeated translation placeholders
- Centralize the default locale
- Release cue handler resources on destroy
- Avoid mutating registered cue arrays
- Use a map for analytics hooks
- Merge pull request #204 from taj54/main
- add security section to README with vulnerability reporting instructions
- Merge pull request #202 from taj54/main
- update pnpm workspace configuration by removing minimum release age exclusions and adding an override for html-encoding-sniffer
- Merge pull request #201 from taj54/main
- remove renovate configuration file
- Merge pull request #200 from taj54/main
- main' into main
- Merge pull request #199 from interactive-video-labs/alert-autofix-1
- Workflow does not contain permissions
- Update Dependabot configuration for npm and GitHub Actions
- Merge pull request #196 from taj54/main
- Merge pull request #195 from taj54/main

## v0.3.6 2026-12-08

### Added

- trim trailing slashes from base URL in RemoteApiDecisionAdapter
- add badges for code of conduct, security policy, GitHub stars, open issues, and last commit in README
- add security policy documentation

### Changed

- Merge pull request #208 from taj54/main
- main' into main
- //github.com/taj54/interactive-video-core
- Merge pull request #207 from taj54/main
- Refactor InteractionManager and related types for improved type safety and response handling
- main' into main
- Merge pull request #206 from interactive-video-labs/version-bump/v0.3.5
- bump version to v0.3.5
- Refactor event listener management in IVLabsPlayer and SegmentManager for improved cleanup and maintainability
- Merge pull request #205 from taj54/main
- Add LiveSyncManager and StreamProtectionManager for enhanced live video synchronization and protection
- move type definition to liveSync.ts and clean up imports
- Implement code changes to enhance functionality and improve performance
- Validate stored decision history shape
- Share the local storage key across instances
- Keep decision storage collection stable
- Allow analytics hooks to unsubscribe
- Replace repeated translation placeholders
- Centralize the default locale
- Release cue handler resources on destroy
- Avoid mutating registered cue arrays
- Use a map for analytics hooks
- Merge pull request #204 from taj54/main
- add security section to README with vulnerability reporting instructions
- Merge pull request #202 from taj54/main
- update pnpm workspace configuration by removing minimum release age exclusions and adding an override for html-encoding-sniffer
- Merge pull request #201 from taj54/main
- remove renovate configuration file
- Merge pull request #200 from taj54/main
- main' into main
- Merge pull request #199 from interactive-video-labs/alert-autofix-1
- Workflow does not contain permissions
- Update Dependabot configuration for npm and GitHub Actions
- Merge pull request #196 from taj54/main
- Merge pull request #195 from taj54/main

## v0.3.5 2026-12-08

### Added

- trim trailing slashes from base URL in RemoteApiDecisionAdapter
- add badges for code of conduct, security policy, GitHub stars, open issues, and last commit in README
- add security policy documentation

### Changed

- Merge pull request #205 from taj54/main
- Add LiveSyncManager and StreamProtectionManager for enhanced live video synchronization and protection
- move type definition to liveSync.ts and clean up imports
- Implement code changes to enhance functionality and improve performance
- Validate stored decision history shape
- Share the local storage key across instances
- Keep decision storage collection stable
- Allow analytics hooks to unsubscribe
- Replace repeated translation placeholders
- Centralize the default locale
- Release cue handler resources on destroy
- Avoid mutating registered cue arrays
- Use a map for analytics hooks
- Merge pull request #204 from taj54/main
- add security section to README with vulnerability reporting instructions
- Merge pull request #202 from taj54/main
- update pnpm workspace configuration by removing minimum release age exclusions and adding an override for html-encoding-sniffer
- Merge pull request #201 from taj54/main
- remove renovate configuration file
- Merge pull request #200 from taj54/main
- main' into main
- Merge pull request #199 from interactive-video-labs/alert-autofix-1
- Workflow does not contain permissions
- Update Dependabot configuration for npm and GitHub Actions
- Merge pull request #196 from taj54/main
- Merge pull request #195 from taj54/main

## v0.3.4 2026-12-04

### Added

- add npm publish workflow trigger after release

### Changed

- Merge pull request #193 from taj54/main
- main' into main

## v0.3.3 2026-12-04

### Changed

- Merge pull request #191 from taj54/main

### Fixed

- update release event type from 'released' to 'published'

## v0.3.2 2026-12-04

## v0.3.1 2026-11-24

### Changed

- Merge pull request #178 from taj54/main
- main' into main

### Fixed

- update cue time mapping in SubtitlesManager to preserve non-subtitle cue times

## v0.3.0 2026-11-23

### Added

- add WebSocket-based live sync transport and integrate with player
- implement remote decision and playback progress sync with configurable API endpoints
- enable debugger option in player configuration
- add opt-in timeline debugger for player interactions and events

### Changed

- Merge pull request #176 from taj54/main
- main' into main
- Merge pull request #174 from taj54/main
- reorganize type exports and improve type imports across modules
- Merge pull request #171 from taj54/main
- Merge pull request #170 from interactive-video-labs/renovate/pnpm-12.x
- update pnpm to v12.23.0
- Merge pull request #168 from interactive-video-labs/renovate/vitest-monorepo
- Merge pull request #169 from interactive-video-labs/renovate/taj54-universal-version-bump-1.x
- update taj54/universal-version-bump action to v1.6.0
- update vitest monorepo to v5.1.1
- Merge pull request #167 from interactive-video-labs/renovate/taj54-universal-version-bump-1.x
- update taj54/universal-version-bump action to v1.4.0
- Merge pull request #164 from taj54/main
- update pnpm-workspace.yaml to exclude specific @typescript-eslint packages from minimum release age
- Merge pull request #161 from interactive-video-labs/renovate/eslint-monorepo
- update dependency eslint to v10.15.0
- Merge pull request #159 from interactive-video-labs/renovate/pnpm-12.x
- update pnpm to v12.21.0
- Merge pull request #160 from taj54/main
- //github.com/taj54/interactive-video-core
- add pnpm workspace configuration to allow esbuild builds
- Merge pull request #149 from interactive-video-labs/renovate/node-26.x
- Merge pull request #147 from interactive-video-labs/renovate/softprops-action-gh-release-3.x
- Merge pull request #146 from interactive-video-labs/renovate/pnpm-action-setup-6.x
- Merge pull request #145 from interactive-video-labs/renovate/pnpm-12.x
- Merge pull request #150 from interactive-video-labs/renovate/eslint-monorepo
- Merge pull request #157 from interactive-video-labs/renovate/jsdom-31.x
- update dependency jsdom to v31
- Merge pull request #148 from interactive-video-labs/renovate/major-vitest-monorepo
- update vitest monorepo to v5
- update pnpm to v12
- update dependency eslint to v10.15.0
- Merge pull request #143 from interactive-video-labs/renovate/tsup-9.x
- Merge pull request #156 from interactive-video-labs/renovate/taj54-universal-version-bump-1.x
- Merge pull request #152 from interactive-video-labs/renovate/prettier-3.x-lockfile
- update dependency tsup to v9
- update taj54/universal-version-bump action to v1.1.0
- update dependency prettier to v3.10.1
- Merge pull request #151 from interactive-video-labs/renovate/rimraf-6.x-lockfile
- update dependency rimraf to v6.1.4
- Merge pull request #155 from taj54/main
- Update universal-version-bump action to v1.0.0
- update dependency node to v26
- Merge pull request #141 from interactive-video-labs/renovate/typescript-eslint-monorepo
- update typescript-eslint monorepo to v8.72.2
- update softprops/action-gh-release action to v3
- update pnpm/action-setup action to v6
- Merge pull request #130 from interactive-video-labs/renovate/major-eslint-monorepo
- update eslint monorepo to v10
- Merge pull request #132 from interactive-video-labs/renovate/eslint-monorepo
- Merge pull request #131 from interactive-video-labs/renovate/rimraf-6.x-lockfile
- Merge pull request #126 from interactive-video-labs/renovate/vitest-monorepo
- update eslint monorepo to v9.39.5
- update dependency rimraf to v6.1.3
- Merge pull request #133 from interactive-video-labs/renovate/eslint-eslintrc-3.x-lockfile
- Merge pull request #137 from interactive-video-labs/renovate/eslint-plugin-prettier-5.x-lockfile
- Merge pull request #138 from interactive-video-labs/renovate/actions-checkout-7.x
- Merge pull request #139 from interactive-video-labs/renovate/actions-setup-node-7.x
- Merge pull request #140 from interactive-video-labs/renovate/codecov-codecov-action-7.x
- update dependency eslint-plugin-prettier to v5.5.7
- Merge pull request #125 from interactive-video-labs/renovate/prettier-3.x-lockfile
- update codecov/codecov-action action to v7
- update actions/setup-node action to v7
- update vitest monorepo to v4.1.12
- update dependency @eslint/eslintrc to v3.3.7
- Merge pull request #127 from interactive-video-labs/renovate/pnpm-10.x
- Merge pull request #128 from interactive-video-labs/renovate/typescript-eslint-monorepo
- update pnpm to v10.34.9
- update typescript-eslint monorepo to v8.72.0
- update dependency prettier to v3.9.10
- update actions/checkout action to v7
- Merge pull request #124 from interactive-video-labs/renovate/prettier-3.x-lockfile
- update dependency prettier to v3.8.0
- Merge pull request #120 from interactive-video-labs/renovate/typescript-eslint-monorepo
- Merge pull request #122 from interactive-video-labs/renovate/vitest-monorepo
- Merge pull request #123 from interactive-video-labs/renovate/eslint-plugin-prettier-5.x-lockfile
- update typescript-eslint monorepo to v8.53.1
- update vitest monorepo to v4.0.17
- update dependency eslint-plugin-prettier to v5.5.5
- Merge pull request #121 from interactive-video-labs/renovate/eslint-monorepo
- update eslint monorepo to v9.39.2
- Merge pull request #119 from interactive-video-labs/renovate/pnpm-10.x
- Merge pull request #118 from interactive-video-labs/renovate/jsdom-27.x-lockfile
- update pnpm to v10.28.1
- update dependency jsdom to v27.4.0
- Merge pull request #117 from interactive-video-labs/renovate/eslint-eslintrc-3.x-lockfile
- Merge pull request #113 from interactive-video-labs/renovate/rimraf-6.x-lockfile
- Merge pull request #116 from interactive-video-labs/renovate/prettier-3.x-lockfile
- Merge pull request #115 from interactive-video-labs/renovate/actions-checkout-6.x
- update dependency rimraf to v6.1.2
- Merge pull request #112 from interactive-video-labs/renovate/typescript-eslint-monorepo
- update typescript-eslint monorepo to v8.48.1
- Merge pull request #111 from interactive-video-labs/renovate/vitest-monorepo
- Merge pull request #114 from interactive-video-labs/renovate/pnpm-10.x
- update dependency prettier to v3.7.4
- update vitest monorepo to v4.0.15
- update dependency @eslint/eslintrc to v3.3.3
- update pnpm to v10.24.0
- update actions/checkout action to v6
- Merge pull request #105 from interactive-video-labs/renovate/node-24.x
- Merge pull request #106 from interactive-video-labs/renovate/rimraf-6.x-lockfile
- Merge pull request #107 from interactive-video-labs/renovate/jsdom-27.x-lockfile
- Merge pull request #108 from interactive-video-labs/renovate/eslint-monorepo
- update eslint monorepo to v9.39.1
- Merge pull request #109 from interactive-video-labs/renovate/typescript-eslint-monorepo
- Merge pull request #110 from interactive-video-labs/renovate/tsup-8.x-lockfile
- update dependency jsdom to v27.2.0
- update dependency tsup to v8.5.1
- Merge pull request #104 from interactive-video-labs/renovate/major-vitest-monorepo
- Merge pull request #103 from interactive-video-labs/renovate/pnpm-10.x
- update vitest monorepo to v4
- update pnpm to v10.22.0
- update dependency rimraf to v6.1.0
- update typescript-eslint monorepo to v8.46.4
- update dependency node to v24
- Merge pull request #102 from interactive-video-labs/renovate/typescript-eslint-monorepo
- update typescript-eslint monorepo to v8.46.2
- Merge pull request #101 from interactive-video-labs/renovate/jsdom-27.x-lockfile
- Merge pull request #100 from interactive-video-labs/renovate/eslint-monorepo
- Merge pull request #99 from interactive-video-labs/renovate/actions-setup-node-6.x
- update eslint monorepo to v9.38.0
- Merge pull request #98 from interactive-video-labs/renovate/typescript-eslint-monorepo
- Merge pull request #97 from interactive-video-labs/renovate/pnpm-10.x
- update dependency jsdom to v27.0.1
- update pnpm to v10.18.3
- update actions/setup-node action to v6
- update typescript-eslint monorepo to v8.46.1
- Merge pull request #96 from interactive-video-labs/renovate/eslint-monorepo
- Merge pull request #95 from interactive-video-labs/renovate/pnpm-10.x
- update eslint monorepo to v9.37.0
- Merge pull request #94 from interactive-video-labs/renovate/typescript-5.x-lockfile
- update dependency typescript to v5.9.3
- Merge pull request #93 from interactive-video-labs/renovate/typescript-eslint-monorepo
- update pnpm to v10.18.0
- update typescript-eslint monorepo to v8.45.0

### Fixed

- enhance error handling in LocalStorageDecisionAdapter and update interaction types

## v0.2.0 2025-09-24

### Added

- simplify version bump process
- coverage added
- file relative path updated
- vitest updated
- node version upgraded 20 to 22
- gitignore xml file added
- Add Vitest coverage and update pnpm dependencies
- Migrate CI workflow to use pnpm
- Use rimraf for cross-platform clean script
- Add GitHub Actions workflow for tagging releases
- remove package-lock.json and update examples
- Configure tsup for build process
- support subtitles #14
- Add JSDoc comment to FALLBACK_CSS
- Add mock for document.head and style element in player tests
- Enhance localStorage error handling and update Decision interface
- Add error handling for getDecisionHistory()
- Allow DecisionAdapter to be injected via config
- Add unit tests for decision adapters
- Move InMemoryDecisionAdapter to its own file and add JSDoc
- Add JSDoc comments and type import
- Implement internationalization for player
- implement analytics hook system
- add segmentManager test
- Bump version to 0.1.0 and update changelog
- Improve README and example usage
- Implement Semantic Release with GitHub Actions
- Automate versioning and publishing with semantic-release
- Add GitHub Actions workflow for running tests

### Changed

- Merge pull request #91 from interactive-video-labs/renovate/typescript-eslint-monorepo
- Merge pull request #90 from interactive-video-labs/renovate/pnpm-10.x
- update typescript-eslint monorepo to v8.44.1
- update pnpm to v10.17.1
- Merge pull request #89 from interactive-video-labs/renovate/eslint-monorepo
- update eslint monorepo to v9.36.0
- Merge pull request #88 from interactive-video-labs/renovate/pnpm-10.x
- update pnpm to v10.17.0
- Merge pull request #87 from interactive-video-labs/renovate/typescript-eslint-monorepo
- update typescript-eslint monorepo to v8.44.0
- Merge pull request #86 from interactive-video-labs/renovate/jsdom-27.x
- Merge pull request #85 from interactive-video-labs/renovate/pnpm-10.x
- update dependency jsdom to v27
- update pnpm to v10.16.1
- Merge pull request #84 from interactive-video-labs/renovate/typescript-eslint-monorepo
- update typescript-eslint monorepo to v8.43.0
- Merge pull request #82 from interactive-video-labs/renovate/eslint-monorepo
- Merge pull request #83 from taj54/main
- remove unnecessary git_tag setting
- update eslint monorepo to v9.35.0
- Merge pull request #81 from taj54/main
- split types into multiple files
- Merge pull request #80 from interactive-video-labs/version-bump/v0.1.6
- bump version to v0.1.6
- Merge pull request #79 from taj54/main
- add version bump workflow
- Merge pull request #78 from taj54/main
- improve CI/CD and code style
- Merge pull request #77 from interactive-video-labs/renovate/actions-setup-node-5.x
- update actions/setup-node action to v5
- Merge pull request #76 from interactive-video-labs/renovate/taj54-universal-version-bump-0.x
- update taj54/universal-version-bump action to v0.14.0
- Merge pull request #75 from interactive-video-labs/renovate/taj54-universal-version-bump-0.x
- Merge pull request #74 from interactive-video-labs/renovate/pnpm-10.x
- update taj54/universal-version-bump action to v0.13.2
- update pnpm to v10.15.1
- Merge pull request #73 from taj54/main
- update version-bump action to v0.12.0
- Merge pull request #72 from interactive-video-labs/renovate/taj54-universal-version-bump-0.x
- update taj54/universal-version-bump action to v0.10.0
- Merge pull request #71 from taj54/main
- new latest version added
- Merge pull request #69 from interactive-video-labs/renovate/pnpm-10.x
- update pnpm to v10.15.0
- Update tag-after-merge.yml
- Merge pull request #68 from taj54/main
- Update .github/workflows/tag-after-merge.yml
- Update .github/workflows/tag-after-merge.yml
- add major/minor release heading in GitHub release notes
- Merge pull request #67 from interactive-video-labs/release/v0.1.5
- bump version to v0.1.5
- Merge pull request #66 from taj54/main
- Merge pull request #65 from taj54/main
- Merge pull request #64 from taj54/main
- checking for ci test
- Merge pull request #63 from interactive-video-labs/renovate/actions-checkout-5.x
- update actions/checkout action to v5
- Merge pull request #62 from taj54/main
- order updated
- //github.com/taj54/interactive-video-core
- codecov test adde inti test
- Merge pull request #59 from interactive-video-labs/renovate/actions-checkout-5.x
- Merge pull request #60 from taj54/main
- //github.com/taj54/interactive-video-core
- update actions/checkout action to v5
- Merge pull request #58 from taj54/main
- Merge pull request #57 from interactive-video-labs/renovate/actions-checkout-5.x
- update actions/checkout action to v5
- Merge pull request #56 from taj54/main
- //github.com/taj54/interactive-video-core
- Merge pull request #55 from taj54/main
- //github.com/taj54/interactive-video-core
- unused types are removed
- Merge pull request #54 from interactive-video-labs/renovate/major-vitest-monorepo
- update dependency vitest to v3
- Merge pull request #53 from interactive-video-labs/renovate/node-22.x
- Merge pull request #52 from interactive-video-labs/renovate/actions-checkout-5.x
- update dependency node to v22
- update actions/checkout action to v5
- Merge pull request #50 from interactive-video-labs/renovate/pnpm-10.x
- Merge pull request #49 from interactive-video-labs/renovate/typescript-5.x-lockfile
- update pnpm to v10.14.0
- update dependency typescript to v5.9.2
- Merge pull request #48 from interactive-video-labs/renovate/configure
- Add renovate.json
- Merge pull request #46 from taj54/main
- Update CHANGELOG.md for v0.1.4
- Merge pull request #45 from interactive-video-labs/release/v0.1.4
- bump version to v0.1.4
- Merge pull request #44 from taj54/main
- Update src/interactionManager.ts
- //github.com/taj54/interactive-video-core
- InteractionManager test failures and improved test robustness.
- Merge pull request #43 from taj54/main
- Improve tsup build configuration
- Merge pull request #42 from taj54/main
- Merge pull request #41 from taj54/main
- update build status link in README
- Merge pull request #40 from Bmongo/main
- Update examples/index.html
- Update src/subtitlesManager.ts
- Merge pull request #38 from interactive-video-labs/release/v0.1.3
- bump version to v0.1.3
- Merge pull request #37 from taj54/main
- Update repository URL in package.json
- Merge pull request #36 from taj54/main
- Update CHANGELOG.md
- Merge pull request #35 from interactive-video-labs/release/v0.1.2
- bump version to v0.1.2
- Merge pull request #33 from taj54/main
- Scope global CSS rules to .ivl-player-container
- Re-embed fallback CSS in player.ts with !important rules
- Update README and DEVELOPER.md for decision tracking and serve command
- Merge pull request #32 from interactive-video-labs/release/v0.1.1
- bump version to v0.1.1
- Merge pull request #31 from taj54/main
- Improve log message rendering in examples/index.html
- //github.com/taj54/core
- implement decision tracking and persistence
- Merge pull request #30 from taj54/main
- Merge pull request #29 from taj54/main
- Merge pull request #28 from taj54/main
- Merge pull request #27 from taj54/main
- //github.com/taj54/core
- changelog minor release version updated
- Merge pull request #26 from taj54/main
- Remove semantic-release json file
- Merge pull request #25 from taj54/main
- Merge branch 'main' into main
- Remove semantic-release dependencies
- Update CHANGELOG.md for v0.0.4
- Merge pull request #24 from interactive-video-labs/release/v0.0.4
- bump version to v0.0.4
- Merge pull request #23 from taj54/main
- //github.com/taj54/core
- Delete logo.svg
- Add files via upload
- Merge pull request #20 from interactive-video-labs/release/v0.0.3
- bump version to v0.0.3
- Merge pull request #19 from taj54/main
- Merge branch 'main' into main
- Update release.yml
- main' into main
- Update release workflow to publish to npm on release creation\"
- Merge pull request #18 from taj54/main
- //github.com/taj54/core
- main' into main
- Add version bump workflow\"
- txt removed
- Update publishing workflow and changelog
- Merge pull request #17 from taj54/main
- //github.com/taj54/core
- Merge pull request #16 from taj54/main
- Ensure VIDEO_ENDED event is tracked 2 3 The `VIDEO_ENDED` event was not being tracked due to a missing event listener in `src/player.ts`. This commit adds the `ended` event listener to the video element to ensure `VIDEO_ENDED` is tracked by analytics. 4 5 Additionally, the `test/player.test.ts` file was updated to correctly identify the `ended` event listener, making the test more robust.

### Fixed

- Ensure VIDEO_ENDED event is tracked
- Standardize pnpm version in GitHub Actions
- Resolve 'Multiple versions of pnpm specified

## v0.1.6 2025-09-05

### Added

- simplify version bump process
- coverage added
- file relative path updated
- vitest updated
- node version upgraded 20 to 22
- gitignore xml file added
- Add Vitest coverage and update pnpm dependencies
- Migrate CI workflow to use pnpm
- Use rimraf for cross-platform clean script
- Add GitHub Actions workflow for tagging releases
- remove package-lock.json and update examples
- Configure tsup for build process
- support subtitles #14
- Add JSDoc comment to FALLBACK_CSS
- Add mock for document.head and style element in player tests
- Enhance localStorage error handling and update Decision interface
- Add error handling for getDecisionHistory()
- Allow DecisionAdapter to be injected via config
- Add unit tests for decision adapters
- Move InMemoryDecisionAdapter to its own file and add JSDoc
- Add JSDoc comments and type import
- Implement internationalization for player
- implement analytics hook system
- add segmentManager test
- Bump version to 0.1.0 and update changelog
- Improve README and example usage
- Implement Semantic Release with GitHub Actions
- Automate versioning and publishing with semantic-release
- Add GitHub Actions workflow for running tests

### Changed

- Merge pull request #79 from taj54/main
- add version bump workflow
- Merge pull request #78 from taj54/main
- improve CI/CD and code style
- Merge pull request #77 from interactive-video-labs/renovate/actions-setup-node-5.x
- update actions/setup-node action to v5
- Merge pull request #76 from interactive-video-labs/renovate/taj54-universal-version-bump-0.x
- update taj54/universal-version-bump action to v0.14.0
- Merge pull request #75 from interactive-video-labs/renovate/taj54-universal-version-bump-0.x
- Merge pull request #74 from interactive-video-labs/renovate/pnpm-10.x
- update taj54/universal-version-bump action to v0.13.2
- update pnpm to v10.15.1
- Merge pull request #73 from taj54/main
- update version-bump action to v0.12.0
- Merge pull request #72 from interactive-video-labs/renovate/taj54-universal-version-bump-0.x
- update taj54/universal-version-bump action to v0.10.0
- Merge pull request #71 from taj54/main
- new latest version added
- Merge pull request #69 from interactive-video-labs/renovate/pnpm-10.x
- update pnpm to v10.15.0
- Update tag-after-merge.yml
- Merge pull request #68 from taj54/main
- Update .github/workflows/tag-after-merge.yml
- Update .github/workflows/tag-after-merge.yml
- add major/minor release heading in GitHub release notes
- Merge pull request #67 from interactive-video-labs/release/v0.1.5
- bump version to v0.1.5
- Merge pull request #66 from taj54/main
- Merge pull request #65 from taj54/main
- Merge pull request #64 from taj54/main
- checking for ci test
- Merge pull request #63 from interactive-video-labs/renovate/actions-checkout-5.x
- update actions/checkout action to v5
- Merge pull request #62 from taj54/main
- order updated
- //github.com/taj54/interactive-video-core
- codecov test adde inti test
- Merge pull request #59 from interactive-video-labs/renovate/actions-checkout-5.x
- Merge pull request #60 from taj54/main
- //github.com/taj54/interactive-video-core
- update actions/checkout action to v5
- Merge pull request #58 from taj54/main
- Merge pull request #57 from interactive-video-labs/renovate/actions-checkout-5.x
- update actions/checkout action to v5
- Merge pull request #56 from taj54/main
- //github.com/taj54/interactive-video-core
- Merge pull request #55 from taj54/main
- //github.com/taj54/interactive-video-core
- unused types are removed
- Merge pull request #54 from interactive-video-labs/renovate/major-vitest-monorepo
- update dependency vitest to v3
- Merge pull request #53 from interactive-video-labs/renovate/node-22.x
- Merge pull request #52 from interactive-video-labs/renovate/actions-checkout-5.x
- update dependency node to v22
- update actions/checkout action to v5
- Merge pull request #50 from interactive-video-labs/renovate/pnpm-10.x
- Merge pull request #49 from interactive-video-labs/renovate/typescript-5.x-lockfile
- update pnpm to v10.14.0
- update dependency typescript to v5.9.2
- Merge pull request #48 from interactive-video-labs/renovate/configure
- Add renovate.json
- Merge pull request #46 from taj54/main
- Update CHANGELOG.md for v0.1.4
- Merge pull request #45 from interactive-video-labs/release/v0.1.4
- bump version to v0.1.4
- Merge pull request #44 from taj54/main
- Update src/interactionManager.ts
- //github.com/taj54/interactive-video-core
- InteractionManager test failures and improved test robustness.
- Merge pull request #43 from taj54/main
- Improve tsup build configuration
- Merge pull request #42 from taj54/main
- Merge pull request #41 from taj54/main
- update build status link in README
- Merge pull request #40 from Bmongo/main
- Update examples/index.html
- Update src/subtitlesManager.ts
- Merge pull request #38 from interactive-video-labs/release/v0.1.3
- bump version to v0.1.3
- Merge pull request #37 from taj54/main
- Update repository URL in package.json
- Merge pull request #36 from taj54/main
- Update CHANGELOG.md
- Merge pull request #35 from interactive-video-labs/release/v0.1.2
- bump version to v0.1.2
- Merge pull request #33 from taj54/main
- Scope global CSS rules to .ivl-player-container
- Re-embed fallback CSS in player.ts with !important rules
- Update README and DEVELOPER.md for decision tracking and serve command
- Merge pull request #32 from interactive-video-labs/release/v0.1.1
- bump version to v0.1.1
- Merge pull request #31 from taj54/main
- Improve log message rendering in examples/index.html
- //github.com/taj54/core
- implement decision tracking and persistence
- Merge pull request #30 from taj54/main
- Merge pull request #29 from taj54/main
- Merge pull request #28 from taj54/main
- Merge pull request #27 from taj54/main
- //github.com/taj54/core
- changelog minor release version updated
- Merge pull request #26 from taj54/main
- Remove semantic-release json file
- Merge pull request #25 from taj54/main
- Merge branch 'main' into main
- Remove semantic-release dependencies
- Update CHANGELOG.md for v0.0.4
- Merge pull request #24 from interactive-video-labs/release/v0.0.4
- bump version to v0.0.4
- Merge pull request #23 from taj54/main
- //github.com/taj54/core
- Delete logo.svg
- Add files via upload
- Merge pull request #20 from interactive-video-labs/release/v0.0.3
- bump version to v0.0.3
- Merge pull request #19 from taj54/main
- Merge branch 'main' into main
- Update release.yml
- main' into main
- Update release workflow to publish to npm on release creation\"
- Merge pull request #18 from taj54/main
- //github.com/taj54/core
- main' into main
- Add version bump workflow\"
- txt removed
- Update publishing workflow and changelog
- Merge pull request #17 from taj54/main
- //github.com/taj54/core
- Merge pull request #16 from taj54/main
- Ensure VIDEO_ENDED event is tracked 2 3 The `VIDEO_ENDED` event was not being tracked due to a missing event listener in `src/player.ts`. This commit adds the `ended` event listener to the video element to ensure `VIDEO_ENDED` is tracked by analytics. 4 5 Additionally, the `test/player.test.ts` file was updated to correctly identify the `ended` event listener, making the test more robust.

### Fixed

- Standardize pnpm version in GitHub Actions
- Resolve 'Multiple versions of pnpm specified

# Changelog

## v0.1.4 2025 08 11

### Fixes

- InteractionManager test failures and improved test robustness.

### Updates

- Update src/interactionManager.ts

### Features

- Improve tsup build configuration
- Configure tsup for build process

## v0.1.2 2025 07 31

### Refactor

- Scope global CSS rules to .ivl-player-container
- Re-embed fallback CSS in player.ts with !important rules

### Features

- Add JSDoc comment to FALLBACK_CSS
- Add mock for document.head and style element in player tests

## v0.1.1 2025 07 30

### Docs

- Update README and DEVELOPER.md for decision tracking and serve command

## v0.1.0 2025 07 29

Initial stable release candidate

## v0.0.4 2025 07 29

### Features

- Improve README and example usage
- Add files via upload

### Fixes

- Standardize pnpm version in GitHub Actions

### CI

- Update release.yml

## v0.0.2 2025 07 28

### Features

- Automate versioning and publishing with semantic-release
- Add GitHub Actions workflow for running tests
- Implement video segment branching and interaction improvements
- Update pnpm-lock.yaml with jsdom dependency and remove optional flags

### Fixes

- Ensure VIDEO_ENDED event is tracked

### Chore

- Exclude test directory from compilation

### Docs

- Changelog date format standardized

## v0.0.1 2025 07 26

### Features

- **player**: Resume playback after interaction
- Update testing setup and dependencies

### CI

- Configure Node.js setup for NPM registry
- Add --no-git-checks to pnpm publish
- Add NPM publish workflow

### Docs

- Update README example
- Refactor README and Developer Guide
- Improve README and Developer Guide
- **types**: Add docstring to types.ts
- **stateMachine**: Add docstrings to StateMachine methods
- **player**: Add docstrings to IVLabsPlayer methods
- **interactionManager**: Add docstrings to InteractionManager methods
- **analytics**: Add docstrings to Analytics methods
- **cueHandler**: Add docstrings to CueHandler methods
- **cueHandler**: Add docstring to CueHandler class
- **player**: Add docstring to IVLabsPlayer class
- **stateMachine**: Add docstring to StateMachine class
- **analytics**: Add docstring to Analytics class

### Chore

- video target added
