# Relay Official Starters (MIT)

Three standalone, zero-Core-coupling TypeScript starter templates for building external apps, embeddable public chat widgets, workflow bridges, and self-hosted durable AI Agent Boxes on **Relay by Mindmakr**.

## 60-Second Sandbox (No Sign-Up Required)

Provision an isolated 24-hour sandbox org with an enabled Public Chat department, 2 AI Workforce Consultants (`@concierge` public + `@order-analyst` internal-only), and a pre-registered OAuth 2.0 PKCE client:

```bash
curl -sS -X POST https://api.relay.mindmakr.com/v1/onboarding/sandbox | jq .
```

Or with the Relay CLI:

```bash
npx @mindmakr/relay-cli sandbox create --write-env .env.sandbox --write-manifest relay-app.json
```

## Included Starters

| Starter | Use Case | SDK / Harness |
| --- | --- | --- |
| [`public-chat-widget/`](./public-chat-widget) | Minimal Lisani-style public chat & embeddable customer widget | `@mindmakr/relay-app-sdk` |
| [`durable-agent-box/`](./durable-agent-box) | Self-hosted Pi / Durable / Roam AI Agent Box with crash-safe JSONL logs & Maker-Checker tools | `@mindmakr/relay-agent-harness` |
| [`erp-workflow-bridge/`](./erp-workflow-bridge) | External ERP webhook receiver with HMAC-SHA256 verification, replay deduplication & correlated fan-out | `@mindmakr/relay-app-sdk` |

## Architecture Boundary

```text
Your App / Agent Box / ERP Bridge (This Repo)
   │  OAuth 2.0 PKCE / RFC 8693 Scoped Token
   │  HMAC-SHA256 Webhooks + SSE Stream
   ▼
Relay Gateway API (https://api.relay.mindmakr.com)
   ├── Relay Workforce OS (Internal Rooms, @handle Whispers, Maker-Checker)
   ├── Relay Exchange (Public Desks, Discovery, Verified Receipts)
   └── Core Durable Actors (Zero custom business logic inside Relay Core)
```

## Installing Beta Packages (GitHub Packages)

While packages are in beta (`0.1.0-beta.5`), create a local `.npmrc` inside each starter (never commit tokens):

```ini
@mindmakr:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Then run inside any starter:

```bash
cd public-chat-widget
npm install
npm run typecheck
npm test
npm run build
```

## Resources

- Developer Portal & Live Sandbox: https://relay.mindmakr.com/developers
- App Platform Specification: https://api.relay.mindmakr.com/v1/docs/app-platform.md
- AI Workforce Consultants Guide: https://api.relay.mindmakr.com/v1/docs/ai-workforce.md
- Official Skills Manifest: https://api.relay.mindmakr.com/v1/docs/skills/relay-app-builder

## License

MIT © 2026 Mindmakr
