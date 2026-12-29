import { describe, expect, it } from "vitest";
import { RelayPublicWidgetClient, buildEmbedSnippet } from "../src/index.js";

describe("public-chat-widget starter", () => {
  it("discovers only public departments and starts a guest inquiry via @mindmakr/relay-app-sdk", async () => {
    const calls: string[] = [];
    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      calls.push(`${init?.method ?? "GET"} ${url}`);
      if (url.includes("/v1/public/chat/departments")) {
        return new Response(
          JSON.stringify({
            ok: {
              items: [
                {
                  id: "dept-sbx-1",
                  orgId: "org-sbx-demo",
                  slug: "sandbox-concierge",
                  name: "Sandbox Concierge",
                  enabled: true,
                  intakeMode: "hybrid",
                },
              ],
              total: 1,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.includes("/v1/public/chat/inquiries")) {
        return new Response(
          JSON.stringify({
            ok: {
              inquiryId: "inq-1",
              roomIds: ["rm-pub-1"],
              sessions: [],
              guestToken: "rly_guest.demo.sig",
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("not found", { status: 404 });
    };

    const widget = new RelayPublicWidgetClient({
      exchangeUrl: "http://127.0.0.1:4800",
      clientId: "rly_cli_demo",
      fetchFn: mockFetch,
    });

    const depts = await widget.discoverDepartments({ orgId: "org-sbx-demo" });
    expect(depts).toHaveLength(1);
    expect(depts[0]!.slug).toBe("sandbox-concierge");

    const started = await widget.startInquiry({
      departmentIds: [depts[0]!.id],
      message: "Hello! Need pricing for 25 seats.",
      guestName: "Maya",
    });
    expect(started.inquiryId).toBe("inq-1");
    expect(started.guestToken).toBe("rly_guest.demo.sig");
    expect(calls[0]).toContain("/v1/public/chat/departments?orgId=org-sbx-demo");
    expect(calls[1]).toContain("POST http://127.0.0.1:4800/v1/public/chat/inquiries");
  });

  it("generates RTL/LTR embed snippets", () => {
    const snippet = buildEmbedSnippet({
      apiUrl: "https://api.relay.mindmakr.com/",
      departmentId: "dept-123",
      brandTitle: "Support Desk",
      locale: "ar",
    });
    expect(snippet).toContain('dir="rtl"');
    expect(snippet).toContain('data-department="dept-123"');
    expect(snippet).toContain("https://api.relay.mindmakr.com");
  });
});
