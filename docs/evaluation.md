# Evaluation

Local verification on 13 December 2026. The screenshots show the production frontend with fictional evidence.

## Problem statement coverage

| Requirement | Implementation | Exercise |
| --- | --- | --- |
| Text, photo, screenshot and voice input | [Studio](../src/components/Studio.tsx), [media validation](../src/evidence.ts), [recording](../src/useRecorder.ts) | Input, playback, waveform, replace/remove, file bounds and permission scenarios in [browser tests](../tests/browser/workflow.spec.ts) |
| Gemini categorization and potential urgency | [SDK call](../server/gemini.ts), [gateway](../server/handler.ts), [schema](../shared/schema.ts), [inspector](../src/components/Results.tsx) | Mock SDK transport and gateway tests. English and Hindi mixed-media browser tests use real synthetic audio files and stubbed output |
| Prioritized, practical actions for six crisis categories | [Bilingual guidance](../shared/guidance.ts), [action plan](../src/components/Results.tsx) | All six categories, escalation language, evidence tracing, conflicts and follow-up questions |
| Verified services and organizations | [Curated directory](../src/resources.ts), [filters](../src/components/Resources.tsx) | Jurisdiction, shelter filter and emergency link with Gemini unavailable |
| Organized, shareable report | [Rescue Brief](../src/components/Results.tsx) | Redaction, review reset, copy, download, one-page and multi-page print output, and share fallback |
| English and Hindi input and output | [Locale controls](../src/App.tsx), [localized text](../src/i18n.ts) | English and Hindi text, synthetic speech and screenshots through the test boundary, plus a Hindi production screenshot |

## Six gates

- **Code quality.** Strict TypeScript, ESLint and the production build passed. A clean clone installed with `npm ci` and rebuilt all 13 production files. JavaScript and CSS matched byte for byte. Text files matched after Windows line-ending normalization. The single `main` branch contains about 1.28 MB of tracked files.
- **Security.** npm audit returned zero known dependency vulnerabilities. Tests covered cross-origin requests, consent, invalid or oversized media, fabricated source references, fabricated contacts and injected instructions in source evidence. The provider call was intercepted locally, so injection resistance by the live model remains unverified.
- **Efficiency.** The English entry loads locally hosted fonts and roughly 97 kB of gzip JavaScript. The Gemini schema and media preparation load on demand. Local plans and the 112 link remain usable after the page loads if connectivity drops.
- **Testing.** 26 Vitest and 12 Playwright checks passed. The browser suite includes quota, timeout, cancellation, offline fallback, microphone denial, reviewer confirmation, horizontal reflow from 320 to 1920 px and unexpected console errors. Speech fixtures were synthesized locally with eSpeak NG through Spellophone.
- **Accessibility.** Axe reported zero A/AA violations in the tested home and mobile results views. Checked keyboard skip and focus recovery, modal dismissal, reduced motion, desktop fixed hit areas, and responsive layout in Chromium. Manual assistive-technology testing on physical devices remains open.
- **PS alignment.** All six capabilities map to code and test coverage above. A credentialed multimodal run remains open.

## Local Lighthouse

Lighthouse 13.8.0, Chrome and the production build on loopback. The shipped build preloads its heading and body fonts.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 86 | 100 | 100 | 100 | 0.79 s | 0.000 |
| Desktop | 100 | 100 | 100 | 100 | 0.40 s | 0.000 |

Both profiles met the 2.5 s LCP and 0.1 CLS targets. Mobile total blocking time measured 543 ms, and Lighthouse reported that the test CPU was slower than expected. Mobile performance scored 88 in the preceding screen audit. Raw reports are local in the ignored `.lighthouse/` directory.

## Live status

Gemini is disabled by default and no key was available. The SDK transport, mixed-media responses and failures were tested with stubs. Establish organizer permission and configure credentials before an adult synthetic evaluation. The public organizer listing was available, and the Hack2Skill submission area required sign-in. Deployment, production revision verification and publication are pending. [Organizer listing](https://unstop.com/hackathons/promptwars-x-nexora-promptwars-x-nexora-nexora-navyug-1817824)
