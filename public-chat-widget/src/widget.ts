export interface WidgetEmbedOptions {
  apiUrl: string;
  departmentId: string;
  brandTitle?: string;
  primaryColor?: string;
  locale?: "en" | "ar";
}

/**
 * Generates a lightweight, zero-dependency script tag snippet for embedding
 * a Relay-backed public chat launcher inside any marketing or storefront site.
 */
export function buildEmbedSnippet(opts: WidgetEmbedOptions): string {
  const dir = opts.locale === "ar" ? "rtl" : "ltr";
  const color = opts.primaryColor ?? "#0f766e";
  const title = (opts.brandTitle ?? "Chat with us").replace(/"/g, "&quot;");
  const safeApi = opts.apiUrl.replace(/\/+$/, "");
  return [
    `<div id="relay-chat-widget" data-api="${safeApi}" data-department="${opts.departmentId}" data-color="${color}" data-title="${title}" dir="${dir}"></div>`,
    `<script async src="https://lisani.app/embed.js" data-department="${opts.departmentId}"></script>`,
  ].join("\n");
}
