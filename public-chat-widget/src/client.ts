import {
  createRelayAppClient,
  type RelayAppClient,
  type RelayPublicChatSession,
  type RelayPublicDepartment,
} from "@mindmakr/relay-app-sdk";

export interface PublicWidgetConfig {
  exchangeUrl: string;
  clientId: string;
  redirectUri?: string;
  fetchFn?: typeof fetch;
}

export interface StartedWidgetInquiry {
  inquiryId: string;
  roomIds: string[];
  sessions: RelayPublicChatSession[];
  guestToken?: string;
}

/**
 * Thin wrapper around @mindmakr/relay-app-sdk for outside-in customer chat widgets.
 * Internal organisation rooms stay strictly invisible and unreachable from this client.
 */
export class RelayPublicWidgetClient {
  readonly sdk: RelayAppClient;

  constructor(config: PublicWidgetConfig) {
    this.sdk = createRelayAppClient({
      exchangeUrl: config.exchangeUrl,
      clientId: config.clientId,
      redirectUri: config.redirectUri ?? "http://127.0.0.1:5180/oauth/callback",
      fetchFn: config.fetchFn,
    });
  }

  async discoverDepartments(filters?: {
    orgId?: string;
    category?: string;
    q?: string;
  }): Promise<RelayPublicDepartment[]> {
    const res = await this.sdk.publicChat.listDepartments(filters);
    return res.items;
  }

  async startInquiry(input: {
    departmentIds: string[];
    message: string;
    guestName?: string;
    guestEmail?: string;
    correlationId?: string;
  }): Promise<StartedWidgetInquiry> {
    if (input.departmentIds.length === 0) {
      throw new Error("Select at least one public department before starting an inquiry.");
    }
    return this.sdk.publicChat.createInquiry(input);
  }

  async loadSession(roomId: string, guestToken: string, orgId?: string) {
    return this.sdk.publicChat.getSession(roomId, guestToken, orgId);
  }
}
