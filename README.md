# LIFEBridge AI

**Turning real-world crises into action** · PromptWars × NEXORA

LIFEBridge organizes incident evidence in English and Hindi. Add text, photos, screenshots or voice. Review uncertainties and source references, find official assistance in India, and prepare an editable Rescue Brief.

![LIFEBridge AI desktop homepage](docs/screenshots/desktop.jpg)

[Mobile homepage](docs/screenshots/mobile.jpg) · [Evidence Studio](docs/screenshots/evidence.jpg) · [Fictional action plan](docs/screenshots/action-plan.jpg) · [Hindi action plan](docs/screenshots/hindi-plan.jpg) · [Rescue Brief](docs/screenshots/brief.jpg)

## Run locally

Use Node 22.13+ and npm.

```sh
npm ci
npm run dev
```

Open the loopback URL printed by Vite. Choose **Try an example** for a fictional flood scenario or **Start a report** to create a draft. Local guidance and the official directory work as soon as the page loads. Microphone and location require permission and HTTPS or loopback.

## How it works

- **Evidence Studio.** Draft text and up to four attachments. Review, replace or remove sources. An optional device position becomes incident evidence only after confirmation. Media stays in tab memory until cleared or the tab closes.
- **Action plan.** Local mode uses reporter-selected categories and bilingual safety guidance for road accidents, floods, medical emergencies, missing people, food shortages and public safety. Gemini mode links claims to source IDs and separates observations, reported details, inferences, disagreements and unknowns. Action and resource selections resolve against vetted catalogs.
- **Official directory.** Filter selected services and organizations by type and jurisdiction. Each listing links to the source checked on 13 December 2026. Confirm local access with the provider. [Emergency Response Support System](https://112.gov.in/) · [Ministry of Home Affairs](https://www.mha.gov.in/emergency-response-support-system-erss)
- **Rescue Brief.** Source details and precise location start excluded. Edit and review the text before copying, downloading, printing or opening the device share sheet.

The site helps organize reports and provides general guidance. Treat observations and AI-generated details as unverified. In an immediate emergency in India, call **112** directly.

## Gemini and hosting

The public-facing build can be hosted as static files from `dist/`. Keep Gemini disabled for general access. Local guidance requires no service, key, database or account. Use `npm run build` to generate the static files and `npm run preview` to inspect them.

The optional `/api/analyze` handler uses the official GenAI SDK with structured multimodal output. It defaults to the documented stable `gemini-3.8-flash` model. For an organizer-approved, adult-only synthetic evaluation, set `ENABLE_GEMINI_DEMO=true` and `GEMINI_API_KEY` in the server environment. Optional `GEMINI_MODEL` overrides the default. For local evaluation, use the ignored `.env.local` file and restart Vite. Use the host’s secret settings on an approved serverless deployment. See [.env.example](.env.example) and the [Gemini terms](https://ai.google.dev/gemini-api/terms) and [model documentation](https://aistudio.google.com/docs/models/gemini-3.8-flash).

Evaluation requires explicit adult/synthetic consent. Send fictional, non-sensitive text and media only. Google processes Gemini inputs under its terms. Images are re-encoded to remove embedded metadata and audio is converted to bounded PCM. Any identifiers visible in images or spoken in audio remain in the input. The gateway checks request origin, consent, source IDs, media dimensions, byte limits and timeouts. Its memory-based limits apply per running instance. A protected hosted evaluation should also enforce limits at the host and restrict evaluator access.

Vercel configuration is prepared locally for review. It includes the Vite output, optional Node function, and security headers. The portal’s Cloud Run field and gateway permission are pending organizer confirmation. [Vercel Vite documentation](https://vercel.com/docs/frameworks/frontend/vite)

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm audit
```

Use the [evaluation notes](docs/evaluation.md) for coverage, measured results and the live-integration status. [Submission materials and LinkedIn draft](docs/submission.md) are ready for the entrant to review.
