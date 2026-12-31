# AI Council

AI Council is an early-stage multi-model deliberation workspace. It collects independent model responses, optionally runs a peer-review round, and presents agreement and disagreement signals with explicit limitations.

## Features in this MVP

- OpenAI, Anthropic, and Gemini provider adapters using server-side API keys.
- Parallel independent consultations.
- Optional cross-provider peer-review round.
- Browser-based interface and JSON API.
- Mock mode when no provider keys are configured.
- Basic tests and GitHub Actions CI.

The comparison layer currently uses simple lexical signals. It does **not** prove factual agreement, verify citations, or replace human review.

## Requirements

- Node.js 20+
- npm
- At least one provider API key for live model responses (optional for demo mode)

## Run locally

```bash
npm install
cp .env.example .env
# Add your provider key(s) to .env
npm run dev
```

Open http://127.0.0.1:3000.

For a one-shot CLI run:

```bash
npm start -- "Compare two approaches to the problem."
```

## API

- `GET /api/health` — reports configured provider names and models (never returns keys).
- `POST /api/council` — JSON body: `{"question":"...","context":"..."}`.

## Security

API keys are read from server environment variables and are never sent to the browser. Do not expose this development server directly to the public internet without adding authentication, rate limiting, HTTPS, and operational hardening.

See [SECURITY.md](SECURITY.md) and [ROADMAP.md](ROADMAP.md).
