# PromptWars × NEXORA submission materials

The supplied LIFEBridge portal screenshot shows **17:00 IST on 13 December 2026** as the submission cutoff and **0 of 2** attempts used at capture time. The entrant confirmed organizer permission for the gateway. Acceptance of a Vercel URL in the Cloud Run field, evaluator access to a protected URL, and code reuse rules remain open. The app is an original implementation. [Organizer listing](https://unstop.com/hackathons/promptwars-x-nexora-promptwars-x-nexora-nexora-navyug-1817824)

| Portal item | Material |
| --- | --- |
| Project name | LIFEBridge AI — Turning Real-World Crises into Action |
| Problem | Crisis details arrive across text, photos, screenshots and voice notes. LIFEBridge organizes evidence, surfaces uncertainties, and points people toward safe next steps and official help. |
| Proof | [Desktop](screenshots/desktop.jpg), [mobile](screenshots/mobile.jpg), [evidence board](screenshots/evidence.jpg), [action plan](screenshots/action-plan.jpg), [Hindi plan](screenshots/hindi-plan.jpg), [Rescue Brief](screenshots/brief.jpg) and [evaluation](evaluation.md). The screenshots use fictional evidence. |
| Public source | [LIFEBridge AI on GitHub](https://github.com/daddysatyeah/LIFEBridge-AI), with one branch, `main`. |
| Deployed URL | Pending confirmation of the accepted host and deployment authorization. |
| Gemini proof | Gemini 3.5 Flash-Lite validated seven fictional crisis cases locally, including English and Hindi mixed-media flood reports. The V6 regression passed both languages after a Hindi retry. Hosted verification remains pending. [Live evidence](evaluation.md#live-status) |
| LinkedIn post URL | Pending publication by the entrant. Draft below. |

## Release checklist

1. Use the public [LIFEBridge AI repository](https://github.com/daddysatyeah/LIFEBridge-AI). Confirm that `main` is the only branch and the default.
2. Confirm whether the portal accepts a Vercel URL. If accepted, import the repository on Vercel Hobby for non-commercial use. Use production branch `main`, root `.`, framework Vite, Node 26, install command `npm ci`, build command `npm run build` and output `dist`. Leave the Gemini key unset and set `ENABLE_GEMINI_DEMO=false` in Production. [Vercel GitHub import](https://vercel.com/docs/git/vercel-for-github) · [Hobby terms](https://vercel.com/legal/terms)
3. For evaluator access, enable Vercel Authentication with Standard Protection before creating a Preview. In Settings → Environment Variables, scope `ENABLE_GEMINI_DEMO=true`, `GEMINI_MODEL=gemini-3.5-flash-lite` and the existing `GEMINI_API_KEY` to **Preview**. Mark the key Sensitive. Deploy from a clean checkout using `vercel deploy` without the production flag. This preserves the one-branch rule. Grant the authorized adult evaluator access to the protected URL. Hobby supports one external viewer. Keep Google billing disabled and use only fictional, non-sensitive inputs with an eligible account in a region where Google permits unpaid API use. [Preview deployments](https://vercel.com/docs/deployments/environments) · [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication) · [Sensitive variables](https://vercel.com/docs/environment-variables/sensitive-environment-variables) · [Google terms](https://ai.google.dev/gemini-api/terms)
4. Verify the deployed source revision, HTTPS and security headers. In a private browser window, confirm the public app loads, 112 is available and `GET /api/analyze` reports `enabled: false`. Confirm the protected preview prompts for authentication, then sign in and verify `enabled: true`. Run the English and Hindi fictional flood examples with mixed media, check citations and conflicting details, and download the Rescue Brief. Record actual results before using the URLs for submission.

## LinkedIn draft

I built **LIFEBridge AI** for PromptWars × NEXORA to explore a practical question. When reports of an emergency are spread across messages, photos and voice notes, how do you decide what to do next?

You can add sources in English or Hindi, review where a claim came from, find official contacts in India, and edit a brief before sharing it. The fictional flood walkthrough shows how a blocked road and incomplete information affect the next steps. The project includes a Gemini gateway for adult synthetic evaluation and local guidance that works independently.

Demo — [insert verified deployment URL]

Source — [insert public repository URL]

#PromptWars #NEXORA #BuildWithAI
