import { createServer, type Server } from "node:http";
import type { ErpWorkflowBridge } from "./bridge.js";

export function createWebhookServer(bridge: ErpWorkflowBridge): Server {
  return createServer((req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.method !== "POST" || req.url !== "/webhooks/relay") {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Not found" }));
      return;
    }

    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      const rawBody = Buffer.concat(chunks).toString("utf8");
      const signatureHeader = String(req.headers["x-relay-signature"] ?? "");
      const deliveryIdHeader = String(req.headers["x-relay-delivery-id"] ?? "");
      bridge
        .handleWebhook({ rawBody, signatureHeader, deliveryIdHeader })
        .then((result) => {
          res.writeHead(result.status, { "Content-Type": "application/json" });
          res.end(JSON.stringify(result));
        })
        .catch(() => {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ accepted: false, reason: "INTERNAL_ERROR" }));
        });
    });
  });
}
