# Evaluation

Verification history through the approved V6 redesign of checkpoint `25bb550` on 13 December 2026. The screenshots show the production frontend with fictional evidence.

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
- **Efficiency.** Initial HTML makes 112 and the full directory usable before JavaScript. CSS skips offscreen layout. The hero requests one situation image at a time, with a 48 kB mobile WebP for the default flood scene. The Gemini schema and media preparation remain on demand.
- **Testing.** The browser suite exercises all six categories in both languages, English and Hindi audio with a stubbed Gemini response, location redaction, print pagination, sharing and failure recovery. An unanswered microphone request can be abandoned in the UI. Speech fixtures were synthesized locally with eSpeak NG through Spellophone.
- **Accessibility.** The mobile 112 action sits in the sticky header clear of reading and form content. The Dynamic Island expands downward and announces the current operation. Keyboard focus, reduced motion, the exit from the source dialog, fixed click bounds and mobile touch compression have browser checks. Physical-device assistive technology and the OS share sheet remain open.
- **PS alignment.** Report results open the directory in its suggested filter. The rechecked directory cites official pages for 112, the child helpline, the Delhi shelter control room and food supply offices. Local guidance covers the six categories, with district-level shelter listings limited to the curated locations. Credentialed loopback runs passed. Hosted evaluator access and verification remain open.

## Visual review

V6 uses the supplied two-column composition and a single fictional situation image. Gather, Understand and Act change the image annotations. The category strip switches the preview and preselects the report category. Large and small magnetic controls have moving faces and fixed hit areas. The Dynamic Island connects to recording, the photo picker, the verified directory, report navigation and emergency mode. Its status reflects recording, analysis, report readiness, errors and emergency mode.

The six [fictional scene images](../public/) were generated with the built-in ImageGen tool and encoded as WebP. The flood scene reuses the V5 original at 840 px and 640 px widths. The other originals show a low-speed road accident, a clinic ambulance, an empty bus stop, a ration distribution point and a cordoned-off lane. The waveform is sampled from the synthetic English speech fixture.

<details>
<summary>Image generation prompt</summary>

Generate one realistic still photograph for the LIFEBridge emergency evidence website. The incident is invented. Landscape editorial photograph, roughly 4:3 composition. View from a dry elevated walkway looking diagonally down a flooded quiet Indian neighborhood lane after heavy monsoon rain. A modest pale cream school compound wall and simple green metal gate, distinctly Indian utility architecture, ankle-deep muddy olive water with genuinely natural ripples and pavement reflections, an out-of-focus dark branch high in a corner. Strong photographic composition: receding road from the bottom left toward upper right, rich dark teal tint to the gate and foliage balanced against cream and silty water, muted atmospheric gray overcast daylight. Handheld photojournalism realism, professional detail, deep natural shadows, moderate contrast, no excessive cinematic grading. No people, vehicles, lettering, signage text, watermarks, injuries, symbols or interface decorations. Entire frame is the photo, full bleed. It will be shown as a photograph in a small physical print with a website-supplied fictional label.

</details>

## Release verification

### Final attempt candidate

The report page delegates draft and attachment management to `useIncidentDraft`, analysis and consent to `useAnalysis`, and request validation to `requestAnalysis`. Rescue Brief formatting and redaction are covered by a unit-testable formatter. ESLint's classic cyclomatic-complexity metric measured the main analysis workflow at 27 before and 11 after, with the request helper at 8. Attachment handling went from 21 to 11, with the shared media-operation wrapper at 8. The Brief component went from 19 to 11, with the formatter at 9. `App.tsx` went from 353 to 159 lines by moving draft and analysis responsibilities out of the page.

Consent is tied to the specific draft. Cancelling during media preparation stops the pending upload and leaves the evidence in place. Inline cancellation returns keyboard focus to the report heading. Rejected previews release their object URLs, and callbacks from an earlier location request cannot populate a replacement example draft.

The production build, TypeScript checks and ESLint passed. All 42 unit tests and 20 Chromium tests passed, including zero axe violations in the audited views. The two new browser cases cover cancellation during image preparation and a location callback arriving after example replacement. V8 unit coverage on the original gateway, shared logic and resource-data scope was 98.00% lines, 82.62% branches, 94.44% functions and 92.06% statements. The expanded scope that also includes the report client, formatter, media preparation and hooks measured 53.44% lines, 50.46% branches, 43.24% functions and 49.74% statements. These are unit coverage figures. Browser tests exercise the hooks separately.

Live Gemini 3.5 Flash-Lite returned HTTP 200 and passed all fourteen assertions in each language on the candidate production build running locally. The test used fictional text, a photograph, a screenshot and voice evidence. HTML structure and CSS for the approved design were preserved, with a focus target added for keyboard cancellation.

The preceding competition candidate passed TypeScript, ESLint, 35 Vitest tests and 18 Chromium tests. The four new cases verify cancellation of an oversized request without a length header, provider concurrency slot recovery after cancellation, and size checks on real JPEG and WebP fixtures. Unit coverage measured 98.00% lines, 82.62% branches, 94.44% functions and 92.06% statements across `server/`, `shared/` and the curated resource data. Run `npm run test:coverage` to reproduce these figures. Browser UI coverage is reported by the Playwright workflows.

The V6 production build, TypeScript and ESLint passed. All 31 Vitest and 18 Chromium tests passed. Axe reported zero A/AA violations in the audited views. At seven widths from 320 to 1920 px in English and Hindi, the responsive tests verified reflow and checked that the collapsed and expanded Island leave the header controls clear. A production tablet screenshot confirmed that 112 remains visible above the expanded menu. A clean staged install and build reproduced all 20 output files after normalizing text line endings. npm audit reported zero vulnerabilities. The configured Gemini key was absent from the browser output and Git objects. The tracked tree is 2.57 MB.

Earlier verified checkpoints:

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
| V6 before tablet fix, mobile | 99 | 100 | 100 | 100 | 1.29 s | 118 ms | 0.000 |
| V6 final mobile | 98 | 100 | 100 | 100 | 1.22 s | 165 ms | 0.000 |
| V6 final desktop | 100 | 100 | 100 | 100 | 0.36 s | 0 ms | 0.000 |

The V6 runs met the LCP and CLS targets. Asset improvements include system English fonts, a preloaded responsive flood image and lazy rendering of the Island menu. Mobile traces showed style and layout as the largest main-thread cost. CPU and blocking times varied across local runs. The final reports and traces are in the ignored `.lighthouse/` directory under `v6-post-tablet-*`. Lighthouse’s separate Agentic Browsing category scored 50 on both form factors. It passed the agent accessibility tree and layout stability checks and flagged missing `llms.txt` and agent-readiness metadata.

## Live status

The entrant confirmed organizer permission for the Gemini gateway. The first project was denied free-tier generation with HTTP 403. On the replacement project, the `gemini-3.8-flash` diagnostic returned upstream HTTP 503, so live verification used `gemini-3.5-flash-lite`. Initial responses showed that an unspecified category could override the evidence and that text could be cited as a visual observation. The server now omits an unspecified hint and constrains visual observations to the request’s actual visual sources. [Google’s project eligibility guidance](https://aistudio.google.com/docs/troubleshooting#free-tier-unavailable) · [Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)

The final server revision returned HTTP 200 with validated output for seven fictional browser cases. Road accident, missing person and public safety were exercised in English. Medical emergency and food shortage were exercised in Hindi. The flood case passed in both languages with text, a synthetic photo, a screenshot and a voice recording. Both flood results classified potential urgency as immediate, cited the road-access conflict to the text and audio, recorded unknowns, opened the original source, showed official help and downloaded a Rescue Brief after review. The earlier transport and failure checks used fixtures. These live results cover the scenarios tested on loopback.

V6 live regression exercised the same bilingual flood case through the rebuilt frontend. English passed on the first run. The first Hindi response classified the risk correctly and produced a brief, but mistranscribed the voice note and missed the expected conflict. A Hindi retry passed every case assertion, including the conflicting sources. These results show that transcription and conflict detection can vary across runs.

The release pins Flash-Lite as the gateway default and instructs the model to preserve negatives and qualifiers in speech and record uncertainty when phrasing is unclear. On the release candidate, the real Hindi flood run passed, including the conflict. Several English POSTs returned gateway HTTP 502. A later production-preview run returned HTTP 200 and passed all case assertions, with the provider response measured at 4.06 seconds. These checks establish successful runs in both languages and leave provider reliability and transcription accuracy as known limitations.

The public organizer listing points to Hack2Skill, where the submission area requires sign-in. At that checkpoint, portal acceptance of a Vercel URL, reuse rules, and hosted HTTPS verification remained open; see the final hosted release update below. [Organizer listing](https://unstop.com/hackathons/promptwars-x-nexora-promptwars-x-nexora-nexora-navyug-1817824)

## Final hosted release — 13 December 2026

The application revision `abab4dd` fixed the Vercel Node startup failure by rewriting relative TypeScript import extensions in emitted JavaScript. The release adds a regression test for the emitted function. The final production build, lint and 36 unit tests passed according to the release verification; the previous 18 browser tests and coverage measurements above apply to the earlier candidate.

- [Public production deployment](https://life-bridge-ai-two.vercel.app/): Vercel deployment succeeded and `GET /api/analyze` returned HTTP 200 with `{"enabled":false}`. Public local guidance, the directory and report workflows remain available without Gemini credentials.
- [Protected Gemini evaluation Preview](https://life-bridge-1s2g4kb14-iamsatyeah-2582s-projects.vercel.app/): authenticated tests of Gemini 3.5 Flash-Lite returned HTTP 200 for fictional English and Hindi mixed-media flood reports (text, photo, screenshot and audio). Both languages passed all 14 case checks, including conflict detection, source inspection and Rescue Brief download; one Hindi run missed the source-inspection check and passed on retry. Anonymous requests redirect to Vercel sign-in. The temporary test credential was revoked. These are release-team reported results, not an independent external evaluation.
- Evaluator access remains unconfirmed: Hack2Skill has not provided an evaluator account or an approved authentication method. The protected Preview requires authorized access and adult synthetic-only consent. No credentials are included here. Portal acceptance of the Vercel URL remains unconfirmed.
- Repository compliance: public repository, one branch (`main`), 73 tracked files totaling 2,581,960 bytes at application revision `abab4dd`. The preceding fresh clone measured 3.93 MB of packed Git history. Both measurements were below the competition's 10 MB limit.

The six evaluation areas are supported by the implementation and evidence above. Remaining limitations include per-instance rate limiting, unverified live prompt-injection resistance, variable model outputs, unmeasured hosted Lighthouse performance and pending physical-device assistive-technology checks. The first Hack2Skill attempt scored 96.66/100 according to the supplied result. The final attempt score is pending.
