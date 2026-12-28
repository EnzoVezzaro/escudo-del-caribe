# Development Lifecycle

## Release objective
Ship a complete, independently playable first campaign before expanding the country catalogue. A campaign is complete only when it has a beginning, middle, ending, save/load, onboarding, accessible controls, credits/source archive, and verified no-blocker playthrough.

## Stages and gates
| Stage | Deliverable | Exit gate |
|---|---|---|
| 0 Product definition | Vision, audience, pillars, scope | Scope and success criteria documented |
| 1 Research | Timeline, source ledger, uncertainty notes | Every historical claim traceable |
| 2 Design | GDD, systems, campaign outline | Core loop and endings specified |
| 3 Architecture | State model, content schema, persistence | Data validation and save contract defined |
| 4 Vertical slice | One complete campaign | Start-to-ending playable |
| 5 Content production | Additional campaigns | Each campaign independently sourced and tested |
| 6 QA | Smoke, logic, save/load, accessibility | No blocker/critical defects |
| 7 Playtest | First-run and replay reports | Dominant exploits and confusion addressed |
| 8 Release | Build, docs, license, release notes | Clean launch and full playthrough verified |

## Current build 0.1.0
Implemented: title screen; Dominican Republic campaign; seven decision nodes; six state variables; five conditional endings; local save/load; archive panel; source references; responsive layout; keyboard focus styles.

Known limitations: single campaign; no audio; no localization; no settings panel; save data is browser-local; archive is a compact starter bibliography rather than a complete primary-source database; not yet tested across a broad device/browser matrix.

## Acceptance checklist
- [x] Start new campaign.
- [x] Complete all seven narrative nodes.
- [x] Decisions alter multiple state variables.
- [x] Five endings are reachable by state combinations.
- [x] Save and load current state.
- [x] Archive opens and links to historical references.
- [x] Restart campaign.
- [x] Responsive narrow layout.
- [ ] Automated browser end-to-end test in CI.
- [ ] Full accessibility audit.
- [ ] Multiple campaigns.
- [ ] Audio, settings, localization and credits screen.
- [ ] License decision and release packaging.
