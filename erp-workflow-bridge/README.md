# ERP Workflow Bridge Starter

External ERP / commerce webhook receiver and correlated fan-out bridge built on `@mindmakr/relay-app-sdk`.

- Verifies `X-Relay-Signature` using zero-dependency Web Crypto HMAC-SHA256 (`verifyRelayWebhookSignature`).
- Deduplicates webhook retries via `RelayIdempotencyCache.claim`.
- Dispatches correlated Relay fan-out tasks back into the originating `parentRoomId`.

## Run Tests

```bash
npm install
npm run typecheck
npm test
npm run build
```
