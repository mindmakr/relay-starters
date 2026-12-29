import {
  RelayIdempotencyCache,
  verifyRelayWebhookSignature,
  type RelayOrgClient,
} from "@mindmakr/relay-app-sdk";

export interface RelayWebhookEvent {
  event: string;
  deliveryId: string;
  orderId?: string;
  summary?: string;
  parentRoomId?: string;
  marketplaceId?: string;
  serviceId?: string;
  channelId?: string;
  payload?: Record<string, unknown>;
}

export interface BridgeHandleResult {
  accepted: boolean;
  duplicate?: boolean;
  status: number;
  reason?: string;
  dispatched?: boolean;
  correlationId?: string;
}

/**
 * Verifies inbound Relay HMAC-SHA256 webhook signatures, deduplicates redeliveries,
 * and maps external ERP/order events into correlated Relay fan-out requests.
 */
export class ErpWorkflowBridge {
  private readonly webhookSecret: string;
  private readonly orgClient: Pick<RelayOrgClient, "requests">;
  private readonly defaultMarketplaceId: string;
  private readonly dedupe: RelayIdempotencyCache;

  constructor(opts: {
    webhookSecret: string;
    orgClient: Pick<RelayOrgClient, "requests">;
    defaultMarketplaceId: string;
    dedupeTtlMs?: number;
  }) {
    this.webhookSecret = opts.webhookSecret;
    this.orgClient = opts.orgClient;
    this.defaultMarketplaceId = opts.defaultMarketplaceId;
    this.dedupe = new RelayIdempotencyCache({ ttlMs: opts.dedupeTtlMs ?? 15 * 60_000 });
  }

  async handleWebhook(params: {
    rawBody: string;
    signatureHeader: string | null | undefined;
    deliveryIdHeader?: string | null;
  }): Promise<BridgeHandleResult> {
    const valid = await verifyRelayWebhookSignature(
      params.rawBody,
      params.signatureHeader,
      this.webhookSecret
    );
    if (!valid) {
      return { accepted: false, status: 401, reason: "INVALID_SIGNATURE" };
    }

    let body: RelayWebhookEvent;
    try {
      body = JSON.parse(params.rawBody) as RelayWebhookEvent;
    } catch {
      return { accepted: false, status: 400, reason: "INVALID_JSON" };
    }

    const deliveryId = (params.deliveryIdHeader || body.deliveryId || "").trim();
    if (!deliveryId) {
      return { accepted: false, status: 400, reason: "MISSING_DELIVERY_ID" };
    }

    if (!this.dedupe.claim(deliveryId)) {
      return { accepted: true, duplicate: true, status: 200, reason: "DUPLICATE_DELIVERY" };
    }

    if (body.event === "order.approved" || body.event === "task.fanout.requested") {
      const correlationId = body.orderId ? `erp-${body.orderId}` : `delivery-${deliveryId}`;
      await this.orgClient.requests.dispatch({
        marketplaceId: body.marketplaceId ?? this.defaultMarketplaceId,
        serviceId: body.serviceId ?? "svc-fulfillment",
        channelId: body.channelId ?? "ch-ops",
        summary: body.summary ?? `ERP fulfillment fan-out for ${correlationId}`,
        correlationId,
        ...(body.parentRoomId ? { parentRoomId: body.parentRoomId } : {}),
      });
      return { accepted: true, duplicate: false, status: 202, dispatched: true, correlationId };
    }

    return { accepted: true, duplicate: false, status: 200, dispatched: false };
  }
}
