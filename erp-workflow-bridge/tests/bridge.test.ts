import { describe, expect, it } from "vitest";
import { computeRelayWebhookSignature } from "@mindmakr/relay-app-sdk";
import { ErpWorkflowBridge } from "../src/index.js";

describe("erp-workflow-bridge starter", () => {
  it("verifies HMAC-SHA256 signatures, deduplicates redeliveries, and dispatches correlated fan-out", async () => {
    const dispatched: Array<Record<string, unknown>> = [];
    const bridge = new ErpWorkflowBridge({
      webhookSecret: "whsec_test_12345",
      defaultMarketplaceId: "sandbox-ops",
      orgClient: {
        requests: {
          dispatch: async (input) => {
            dispatched.push(input as unknown as Record<string, unknown>);
            return { id: "req-1" };
          },
          list: async () => [],
          get: async () => ({}),
        },
      },
    });

    const rawBody = JSON.stringify({
      event: "order.approved",
      deliveryId: "dlv-001",
      orderId: "ORD-420",
      parentRoomId: "rm-pub-420",
      summary: "Dispatch warehouse pick & courier handover",
    });

    // Rejects invalid signature
    const bad = await bridge.handleWebhook({
      rawBody,
      signatureHeader: "sha256=" + "0".repeat(64),
      deliveryIdHeader: "dlv-001",
    });
    expect(bad.accepted).toBe(false);
    expect(bad.status).toBe(401);
    expect(dispatched).toHaveLength(0);

    // Accepts valid HMAC-SHA256 signature and fans out with correlationId
    const sig = await computeRelayWebhookSignature(rawBody, "whsec_test_12345");
    const ok = await bridge.handleWebhook({
      rawBody,
      signatureHeader: sig,
      deliveryIdHeader: "dlv-001",
    });
    expect(ok.accepted).toBe(true);
    expect(ok.dispatched).toBe(true);
    expect(ok.correlationId).toBe("erp-ORD-420");
    expect(dispatched).toHaveLength(1);
    expect(dispatched[0]!.parentRoomId).toBe("rm-pub-420");

    // Deduplicates exact retry
    const retry = await bridge.handleWebhook({
      rawBody,
      signatureHeader: sig,
      deliveryIdHeader: "dlv-001",
    });
    expect(retry.accepted).toBe(true);
    expect(retry.duplicate).toBe(true);
    expect(dispatched).toHaveLength(1);
  });
});
