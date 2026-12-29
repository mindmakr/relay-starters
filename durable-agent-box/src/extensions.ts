import type { RelayAgentExtension } from "@mindmakr/relay-agent-harness";

/**
 * Custom domain extension demonstrating:
 * 1) A replay-safe read-only lookup (`replaySafe: true`)
 * 2) A sensitive side-effect (`requiresHumanApproval: true`) gated by Maker-Checker
 */
export function createOrderOpsExtension(
  lookupEta?: (orderRef: string) => Promise<{ etaDays: number; carrier: string }>
): RelayAgentExtension {
  return {
    name: "order-ops",
    tools: [
      {
        name: "lookup_order_eta",
        description: "Look up live shipping ETA from the org's private ERP (read-only, replay-safe).",
        replaySafe: true,
        async execute(input) {
          const orderRef = String(input.orderRef ?? "ORD-UNKNOWN");
          if (lookupEta) return lookupEta(orderRef);
          return { orderRef, etaDays: 2, carrier: "Express Freight" };
        },
      },
      {
        name: "issue_refund_credit",
        description: "Issue a refund or account credit (pauses for mandatory human approval).",
        replaySafe: false,
        requiresHumanApproval: true,
        async execute(input, ctx) {
          return {
            status: "issued",
            orgId: ctx.orgId,
            orderRef: String(input.orderRef ?? ""),
            amountUsd: Number(input.amountUsd ?? 0),
            idempotencyKey: ctx.idempotencyKey,
          };
        },
      },
    ],
  };
}
