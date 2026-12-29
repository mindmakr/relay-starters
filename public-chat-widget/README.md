# Public Chat Widget Starter

Minimal consumer-facing public chat & embeddable widget client built on `@mindmakr/relay-app-sdk`.

- Discovers only explicitly enabled public departments (`GET /v1/public/chat/departments`).
- Starts 1-to-1 or 1-to-many inquiries (`POST /v1/public/chat/inquiries`).
- Generates embeddable RTL/LTR website snippets.
- Internal departments stay 100% invisible and unreachable.

## Run Tests

```bash
npm install
npm run typecheck
npm test
npm run build
```
