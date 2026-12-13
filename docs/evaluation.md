# Evaluation

Verification history through the V5 redesign of checkpoint `9e1b469` on 13 December 2026. The screenshots show the production frontend with fictional evidence.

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

- **Code quality.** Replaced a TypeScript parameter property that prevented the function from loading under native Node. Fixed a duplicated results section caused by sibling key collisions on re-analysis. Unit tests invoke the real function entry point without a transpiler. The production build prerenders the initial React tree and hydrates it in the browser.
- **Security.** The brief omits location-linked claims and masks the entered location in included source text while the exact-location option is off. Review still matters for alternate spellings and other identifiers. Generated short dial codes, invalid sources, and oversized or malformed evidence are rejected. The provider tests intercept the outbound SDK call. Live model resistance to prompt injection remains unverified.
- **Efficiency.** Initial HTML makes 112 and the full directory usable before JavaScript. CSS skips offscreen layout. The hero uses one 74 kB WebP and a single SVG path for the waveform. Initial JavaScript is about 97 kB gzip. The Gemini schema and media preparation remain on demand.
- **Testing.** The browser suite exercises all six categories in both languages, English and Hindi audio with a stubbed Gemini response, location redaction, print pagination, sharing and failure recovery. An unanswered microphone request can be abandoned in the UI. Speech fixtures were synthesized locally with eSpeak NG through Spellophone.
- **Accessibility.** The mobile 112 action sits in the sticky header clear of reading and form content. The Dynamic Island expands downward and announces the current operation. Keyboard focus, reduced motion, the exit from the source dialog, fixed click bounds and mobile touch compression have browser checks. Physical-device assistive technology and the OS share sheet remain open.
- **PS alignment.** Report results open the directory in its suggested filter. The rechecked directory cites official pages for 112, the child helpline, the Delhi shelter control room and food supply offices. Local guidance covers the six categories, with district-level shelter listings limited to the curated locations. A credentialed Gemini run remains open.

## Visual review

The V5 redesign uses the approved centered hero and original evidence objects. The three preview stages highlight how fictional evidence becomes an incident report and checklist. The art stays separate from the working draft. Large and small magnetic controls have independently moving faces and fixed hit areas. Emergency mode reveals a direct 112 link before the background transition completes, and the Dynamic Island shows real recording, analysis and plan status.

The [fictional flood image](../public/flood-example.webp) was generated with the built-in ImageGen tool and encoded as a 640 × 480 WebP. The waveform is sampled from the synthetic English speech fixture.

<details>
<summary>Image generation prompt</summary>

Generate one realistic still photograph for the LIFEBridge emergency evidence website. The incident is invented. Landscape editorial photograph, roughly 4:3 composition. View from a dry elevated walkway looking diagonally down a flooded quiet Indian neighborhood lane after heavy monsoon rain. A modest pale cream school compound wall and simple green metal gate, distinctly Indian utility architecture, ankle-deep muddy olive water with genuinely natural ripples and pavement reflections, an out-of-focus dark branch high in a corner. Strong photographic composition: receding road from the bottom left toward upper right, rich dark teal tint to the gate and foliage balanced against cream and silty water, muted atmospheric gray overcast daylight. Handheld photojournalism realism, professional detail, deep natural shadows, moderate contrast, no excessive cinematic grading. No people, vehicles, lettering, signage text, watermarks, injuries, symbols or interface decorations. Entire frame is the photo, full bleed. It will be shown as a photograph in a small physical print with a website-supplied fictional label.

</details>

## Release verification

The V5 production build and TypeScript passed. All 31 Vitest and 16 Chromium browser tests passed. After changing the hero motion to start on interaction, four targeted browser tests passed again, covering liquid hover, emergency mode, axe and reflow. Axe found zero A/AA violations in the audited views. The responsive review checked both languages at 320, 390, 430, 768, 1024, 1440 and 1920 px for overflow and overlapping header controls. WebKit at 390 px passed photo decoding, emergency mode and the Hindi flood walkthrough.

The prior checkpoint passed ESLint and npm audit. Its gateway started under native Node 24.24.0 in disabled mode. A clean lockfile install and production rebuild matched all 18 files after line-ending normalization of eight text files.

## Local Lighthouse

Lighthouse 13.8.0 and local Chrome used the production build on loopback. Scores below are local lab measurements.

| Run | Performance | Accessibility | Best practices | SEO | LCP | Blocking time | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Previously recorded mobile | 86 | 100 | 100 | 100 | 0.79 s | 543 ms | 0.000 |
| Fresh mobile baseline at `49bd16c` | 79 | 100 | 100 | 100 | 0.79 s | 919 ms | 0.000 |
| Release mobile, both runs | 93 | 100 | 100 | 100 | 0.91–0.97 s | 319–336 ms | 0.000 |
| Release desktop, both runs | 98–100 | 100 | 100 | 100 | 0.27–0.28 s | 48–121 ms | 0.000 |
| V5 initial mobile | 92 | 100 | 100 | 100 | 0.77 s | 328 ms | 0.000 |
| V5 initial desktop | 90 | 100 | 100 | 100 | 0.59 s | 231 ms | 0.000 |
| V5 final mobile | 98 | 100 | 100 | 100 | 0.78 s | 176 ms | 0.000 |
| V5 final desktop | 100 | 100 | 100 | 100 | 0.52 s | 24 ms | 0.000 |

V5 moves floating artwork motion from startup to pointer interaction and retains the evidence-stage transitions. Both final runs met the LCP and CLS targets. Lighthouse CPU benchmark values varied across runs. The reports and traces are in the ignored `.lighthouse/` directory under `v5-*`.

## Live status

The entrant confirmed organizer permission for the Gemini gateway. The first project was denied free-tier generation with HTTP 403. On the replacement project, the `gemini-3.8-flash` diagnostic returned upstream HTTP 503, so live verification used `gemini-3.5-flash-lite`. Initial responses showed that an unspecified category could override the evidence and that text could be cited as a visual observation. The server now omits an unspecified hint and constrains visual observations to the request’s actual visual sources. [Google’s project eligibility guidance](https://aistudio.google.com/docs/troubleshooting#free-tier-unavailable) · [Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)

The final server revision returned HTTP 200 with validated output for seven fictional browser cases. Road accident, missing person and public safety were exercised in English. Medical emergency and food shortage were exercised in Hindi. The flood case passed in both languages with text, a synthetic photo, a screenshot and a voice recording. Both flood results classified potential urgency as immediate, cited the road-access conflict to the text and audio, recorded unknowns, opened the original source, showed official help and downloaded a Rescue Brief after review. The earlier transport and failure checks used fixtures. These live results cover the scenarios tested on loopback.

The public organizer listing points to Hack2Skill, where the submission area requires sign-in. Portal acceptance of a Vercel URL, reuse rules, and hosted HTTPS verification remain open. [Organizer listing](https://unstop.com/hackathons/promptwars-x-nexora-promptwars-x-nexora-nexora-navyug-1817824)
