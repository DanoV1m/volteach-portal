# Security Policy

## Credential & Key Architecture
- **AI Requests (`/api/gemini`)**: Gemini API keys (`GEMINI_API_KEY`) must be configured strictly as server-side environment variables in `server.ts`. Client bundles never embed `VITE_GEMINI_API_KEY` and `firestore.rules` blocks all client reads/writes to `/config/{docId}`.
- **Firebase Web Config**: The Firebase config in `volteach-app/src/firebase.ts` contains public client identifiers (`projectId`, `authDomain`, web `apiKey`). Restrict the Firebase web API key by HTTP referrer (`https://volteach-portal.web.app/*`) in Google Cloud Console.
- **Firestore Security Rules**: User profiles and saved formulas enforce strict `request.auth.uid == userId` ownership, schema validation, and immutable `xp`/`level` fields on client updates.
- **HTTP Security Headers**: `firebase.json` and `server.ts` enforce `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.

## Reporting a Vulnerability
Please report security issues privately via GitHub Security Advisories or by contacting the repository owner rather than opening a public issue.
