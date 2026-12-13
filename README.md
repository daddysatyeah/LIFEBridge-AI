# LIFEBridge AI

**Turning real-world crises into action** · PromptWars × NEXORA

LIFEBridge organizes incident evidence in English and Hindi. Add text, photos, screenshots or voice. Review uncertainties and source references, find official assistance in India, and prepare an editable Rescue Brief.

**Challenge vertical — crisis response.** Bystanders, family members and community volunteers often receive fragments of an incident through calls, messages and images. LIFEBridge turns those fragments into a structured, shareable report across six scenarios: road accidents, floods, medical emergencies, missing persons, food shortages and public safety incidents.

![LIFEBridge AI desktop homepage](docs/screenshots/desktop.jpg)

[Mobile homepage](docs/screenshots/mobile.jpg) · [Dynamic Island](docs/screenshots/island.jpg) · [Mobile Dynamic Island](docs/screenshots/mobile-island.jpg) · [Emergency mode](docs/screenshots/emergency.jpg) · [Mobile emergency mode](docs/screenshots/mobile-emergency.jpg) · [Evidence Studio](docs/screenshots/evidence.jpg) · [Fictional action plan](docs/screenshots/action-plan.jpg) · [Hindi action plan](docs/screenshots/hindi-plan.jpg) · [Rescue Brief](docs/screenshots/brief.jpg)

## Run locally

Use Node 26 and npm for the release build. The project also supports Node 24 and Node 22.19 or later on the Node 22 line.

```sh
npm ci
npm run dev
```

Open the loopback URL printed by Vite. Choose **Try an example** for a fictional flood scenario or **Start a report** to create a draft. Local guidance and the official directory work as soon as the page loads. Microphone and location require permission and HTTPS or loopback.

## How it works

- **Evidence Studio.** Draft text and up to four attachments. Review, replace or remove sources. An optional device position becomes incident evidence only after confirmation. Media stays in tab memory until cleared or the tab closes.
- **Action plan.** Local mode uses reporter-selected categories and bilingual safety guidance for road accidents, floods, medical emergencies, missing people, food shortages and public safety. Gemini mode links claims to source IDs and separates observations, reported details, inferences, disagreements and unknowns. Action and resource selections resolve against vetted catalogs.
- **Official directory.** Filter selected services and organizations by type and jurisdiction. Each listing links to the source checked on 13 December 2026. Confirm local access with the provider. [Emergency Response Support System](https://112.gov.in/) · [Ministry of Home Affairs](https://www.mha.gov.in/emergency-response-support-system-erss)
- **Emergency mode.** Open **Emergency help** to highlight the official India emergency link and reveal Call 112 next to the emergency guidance. Close the panel to continue the same draft.
- **Quick actions.** The Dynamic Island opens the live microphone and photo picker, the directory’s jurisdiction filter, the current report and emergency mode.
- **Rescue Brief.** Source details and precise location start excluded. Edit and review the text before copying, downloading, printing or opening the device share sheet.

The site helps organize reports and provides general guidance. Treat observations and AI-generated details as unverified. In an immediate emergency in India, call **112** directly.

The directory covers India and includes selected local listings. Location and contact availability need confirmation. The web app supports an individual reporter in a single browser tab. Report sharing requires the reporter’s review and action.

## Gemini and hosting

The public site can be hosted as static files from `dist/`. The build renders the homepage and emergency directory to HTML, including the 112 link. JavaScript enables reporting and filters. Keep Gemini disabled for general access. Use `npm run build` to generate the files and `npm run preview` to inspect them.

The optional `/api/analyze` handler uses the official GenAI SDK with structured multimodal output. For adult-only synthetic evaluation, use a Google AI Studio key from a project with Generative Language API access and quota for `gemini-3.5-flash-lite`. Set `ENABLE_GEMINI_DEMO=true`, `GEMINI_MODEL=gemini-3.5-flash-lite` and the server-only `GEMINI_API_KEY`. The explicit model setting selects the configuration used for the live verification. For local evaluation add the variables to the ignored `.env.local` and restart Vite. Use the evaluator environment’s secret settings for hosted evaluation. Keep credentials out of client environment variables, Git and chat. [.env.example](.env.example) · [Google AI Studio keys](https://aistudio.google.com/docs/api-key) · [Gemini terms](https://ai.google.dev/gemini-api/terms)

Evaluation requires explicit adult/synthetic consent. Send fictional, non-sensitive text and media only. Google processes Gemini inputs under its terms. Images are re-encoded to remove embedded metadata and audio is converted to bounded PCM. Any identifiers visible in images or spoken in audio remain in the input. The gateway checks request origin, consent, source IDs, media dimensions, byte limits and timeouts. Its memory-based limits apply per running instance. A protected hosted evaluation should also enforce limits at the host and restrict evaluator access.

If the portal accepts a Vercel URL, use the Vite preset, Node 26, `npm ci`, `npm run build`, `dist`, and a same-origin HTTPS Node function at `/api/analyze`. The configured function duration is 30 seconds, the app has a 26-second deadline, and its 4 MB JSON cap fits the platform’s 4.5 MB cap. The [release checklist](docs/submission.md#release-checklist) covers public local mode, the protected adult-only Gemini preview, and HTTPS smoke checks. [Vercel Vite](https://vercel.com/docs/frameworks/frontend/vite) · [Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Function limits](https://vercel.com/docs/functions/limitations)

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
npm audit
```

The coverage command measures the gateway, shared validation and guidance, and resource data under the unit suite. The browser suite verifies interactive workflows separately. Use the [evaluation notes](docs/evaluation.md) for feature-to-test traceability, measured results and live-integration status. [Submission materials and LinkedIn draft](docs/submission.md) are ready for the entrant to review.
