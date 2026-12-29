# Durable Agent Box Starter

Self-hosted Pi / Pi Durable / Pi Roam inspired external AI Agent Box built on `@mindmakr/relay-agent-harness`.

- Keeps model API keys, ERP credentials, and append-only JSONL run checkpoints on your own hardware.
- Marks read-only tools as `replaySafe: true`.
- Gates mutating actions (`issue_refund_credit`) with `requiresHumanApproval: true` (Maker-Checker).
- Ships with `Dockerfile` and `docker-compose.yml`.

## Run Tests

```bash
npm install
npm run typecheck
npm test
npm run build
```
