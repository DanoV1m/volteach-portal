<div align="center">

<img src="docs/assets/banner.svg" width="100%" alt="VOLTEACH — Electrical &amp; Electronics Engineering Student Portal"/>

<p>
  <a href="https://volteach-portal.web.app"><img src="https://img.shields.io/badge/Live_Demo-volteach--portal.web.app-0891B2?style=for-the-badge&logo=firebase&logoColor=white" alt="Live Demo"/></a>
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19"/>
  <img src="https://img.shields.io/badge/TypeScript-5.8-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=FFD627" alt="Vite"/>
  <img src="https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge" alt="MIT License"/>
</p>

<p>
  <a href="#interface-showcase">Showcase</a> ·
  <a href="#system--security-architecture">Architecture</a> ·
  <a href="#core-features">Features</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#security-hardening">Security</a>
</p>

</div>

**VOLTEACH** is an interactive, RTL-native learning portal for Electrical & Electronics Engineering students in Israel. It unifies curated academic syllabi across 13+ universities and colleges, engineering calculators, a cloud-synced LaTeX formula notebook, exam flashcards, physics simulations, and an AI formula explainer into one dark-mode workspace.

**Live Portal:** [volteach-portal.web.app](https://volteach-portal.web.app)

## Interface Showcase

<p align="center">
  <img src="volteach-app/assets/screenshot.png" width="92%" alt="VOLTEACH Portal Interface"/>
</p>

## System & Security Architecture

<p align="center">
  <img src="docs/assets/architecture.svg" width="100%" alt="VOLTEACH System and Security Architecture"/>
</p>

<p align="center">
  <img src="docs/assets/calculators-flow.svg" width="100%" alt="VOLTEACH Engineering Workspace Modules"/>
</p>

## Core Features

| Module | Capabilities | Key Stack |
| --- | --- | --- |
| **Dynamic Syllabi Engine** | Curated schedules (Years 1–4/5) for Technion, TAU, BGU, BIU, HUJI, Ariel, Afeka, HIT, SCE, Braude, Azrieli, Kinneret, Lev, and Ruppin (4Y/5Y toggle) | `React`, `TypeScript` |
| **EE Calculators Suite** | Ohm's Law (`V, I, R, P`), Parallel `Req`, Voltage Divider, RC Time Constant (`τ, fc`), `dB` Converter, Frequency ↔ Period, Unit Prefixes, Base Converter (`DEC/BIN/HEX/OCT`) | `React`, `Tailwind CSS` |
| **LaTeX Formula Notebook** | Custom KaTeX formulas synced to Cloud Firestore (signed-in) or `LocalStorage` (guest), with PDF-ready print export and XSS input sanitization | `KaTeX`, `Firestore` |
| **AI Formula Explainer** | Concise Hebrew intuition, variable breakdown, usage, and numeric example served through the `/api/gemini` Express proxy | `Express`, `@google/genai` |
| **Marathon & Drive Hub** | Interactive exam flashcards, trigonometric identities reference, Matter.js physics simulation, and embedded Google Drive study folders | `Matter.js`, `Google Picker` |

## Quick Start

```bash
git clone https://github.com/DanoV1m/volteach-portal.git
cd volteach-portal/volteach-app
npm ci
cp .env.example .env
```

Set `GEMINI_API_KEY` in `.env` for the server-side `/api/gemini` proxy, then run:

```bash
npm run dev       # Express + Vite dev server on http://localhost:3000
npm run lint      # TypeScript type check (tsc --noEmit)
npm test          # Vitest unit & component suite
npm run build     # Production client + server bundle
```

## Security Hardening

- **Server-Side AI Proxy**: `GEMINI_API_KEY` lives strictly on the Express server (`server.ts` `/api/gemini`) with prompt length validation (`<= 2000` chars) and `32kb` JSON body limits; client bundles never embed `VITE_GEMINI_API_KEY`.
- **Locked Firestore Config**: `firestore.rules` blocks all client reads/writes to `/config/{docId}` (`allow read, write: if false;`) and enforces strict `request.auth.uid == userId` ownership plus immutable `xp`/`level` fields.
- **HTTP Hardening**: `firebase.json` and `server.ts` enforce `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`. See [SECURITY.md](SECURITY.md).

## License

Licensed under the [MIT License](LICENSE). Built by **Idan Vimenetz** — Electrical & Electronics Engineering Student.
