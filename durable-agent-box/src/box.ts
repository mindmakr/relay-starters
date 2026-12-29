import {
  RelayAgentBox,
  type AgentModelAdapter,
} from "@mindmakr/relay-agent-harness";
import { createOrderOpsExtension } from "./extensions.js";

export function createStarterAgentBox(params: {
  exchangeUrl: string;
  clientId: string;
  clientSecret?: string;
  orgId: string;
  runsDir?: string;
  model: AgentModelAdapter;
  lookupEta?: (orderRef: string) => Promise<{ etaDays: number; carrier: string }>;
}): RelayAgentBox {
  return new RelayAgentBox({
    exchangeUrl: params.exchangeUrl,
    clientId: params.clientId,
    clientSecret: params.clientSecret,
    orgId: params.orgId,
    runsDir: params.runsDir ?? "./.relay-agent-box/runs",
    consultantHandle: "order-analyst",
    consultantAudience: "internal_only",
    systemPrompt:
      "You are a disciplined internal order operations analyst. Always cite order references and pause for human approval before issuing refunds or credits.",
    model: params.model,
    extensions: [createOrderOpsExtension(params.lookupEta)],
  });
}
