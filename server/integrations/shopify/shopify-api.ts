// Thin wrapper around the Shopify Admin REST API. Uses native fetch.
// Only covers what Phase 11a needs: token exchange, webhook registration,
// orders pagination for the backup poll.

const API_VERSION = "2024-10";

export interface ShopCredentials {
  shopDomain: string;
  accessToken: string;
}

export async function exchangeCodeForToken(
  shopDomain: string,
  code: string,
  clientId: string,
  clientSecret: string,
): Promise<{ access_token: string; scope: string }> {
  const res = await fetch(`https://${shopDomain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
  });
  if (!res.ok) {
    throw new Error(`Shopify token exchange failed: ${res.status} ${await res.text()}`);
  }
  return (await res.json()) as { access_token: string; scope: string };
}

export async function registerWebhook(
  creds: ShopCredentials,
  topic: string,
  address: string,
): Promise<void> {
  const res = await fetch(
    `https://${creds.shopDomain}/admin/api/${API_VERSION}/webhooks.json`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-shopify-access-token": creds.accessToken,
      },
      body: JSON.stringify({
        webhook: { topic, address, format: "json" },
      }),
    },
  );
  if (!res.ok && res.status !== 422) {
    // 422 = already registered. Everything else is a real failure.
    throw new Error(
      `Failed to register webhook ${topic}: ${res.status} ${await res.text()}`,
    );
  }
}

export async function fetchRecentOrders(
  creds: ShopCredentials,
  updatedAtMin: Date,
): Promise<unknown[]> {
  const url = new URL(
    `https://${creds.shopDomain}/admin/api/${API_VERSION}/orders.json`,
  );
  url.searchParams.set("status", "any");
  url.searchParams.set("updated_at_min", updatedAtMin.toISOString());
  url.searchParams.set("limit", "100");

  const res = await fetch(url, {
    headers: { "x-shopify-access-token": creds.accessToken },
  });
  if (!res.ok) {
    throw new Error(
      `Failed to poll orders for ${creds.shopDomain}: ${res.status}`,
    );
  }
  const body = (await res.json()) as { orders: unknown[] };
  return body.orders ?? [];
}
