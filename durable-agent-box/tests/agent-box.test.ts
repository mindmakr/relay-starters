import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ScriptedMockModelAdapter } from "@mindmakr/relay-agent-harness";
import { createStarterAgentBox } from "../src/index.js";

describe("durable-agent-box starter", () => {
  it("runs replay-safe reads, deduplicates requestId, and pauses on Maker-Checker approval tools", async () => {
    const runsDir = mkdtempSync(join(tmpdir(), "relay-starter-box-"));
    try {
      let etaCalls = 0;
      const model = new ScriptedMockModelAdapter([
        {
          text: "Checking ERP ETA.",
          toolCalls: [{ id: "tc-1", name: "lookup_order_eta", input: { orderRef: "ORD-900" } }],
        },
        {
          text: "Proposing goodwill credit for human review.",
          toolCalls: [
            { id: "tc-2", name: "issue_refund_credit", input: { orderRef: "ORD-900", amountUsd: 50 } },
          ],
        },
      ]);

      const box = createStarterAgentBox({
        exchangeUrl: "http://127.0.0.1:4800",
        clientId: "rly_cli_box",
        orgId: "org-sbx-box",
        runsDir,
        model,
        lookupEta: async () => {
          etaCalls += 1;
          return { etaDays: 3, carrier: "DHL" };
        },
      });

      const first = await box.execute({
        requestId: "req-ord-900-1",
        roomId: "rm-internal-ops",
        audience: "internal",
        prompt: "@order-analyst check ORD-900 delay and propose $50 credit",
      });

      expect(first.deduplicated).toBe(false);
      expect(etaCalls).toBe(1);
      expect(first.record.status).toBe("awaiting_human_approval");
      expect(first.record.pendingToolCall?.toolName).toBe("issue_refund_credit");

      // Duplicate requestId must NOT re-execute model or side effects
      const replay = await box.execute({
        requestId: "req-ord-900-1",
        roomId: "rm-internal-ops",
        audience: "internal",
        prompt: "@order-analyst check ORD-900 delay and propose $50 credit",
      });
      expect(replay.deduplicated).toBe(true);
      expect(etaCalls).toBe(1);
    } finally {
      rmSync(runsDir, { recursive: true, force: true });
    }
  });
});
