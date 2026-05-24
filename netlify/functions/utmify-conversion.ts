import type { Handler } from "@netlify/functions";

const PIXEL_ID = "69f00d172b696b1ec11fdb78";

const handler: Handler = async (event) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers: corsHeaders, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  const UTMIFY_API_TOKEN = process.env.UTMIFY_API_TOKEN;
  if (!UTMIFY_API_TOKEN) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: "UTMIFY_API_TOKEN not configured" }),
    };
  }

  try {
    const data = JSON.parse(event.body || "{}");

    // Compute amount in cents (fallback to commission.totalPriceInCents or sum of products)
    let amount: number = typeof data.amount === "number" ? data.amount : 0;
    if (!amount && data.commission?.totalPriceInCents) {
      amount = Number(data.commission.totalPriceInCents) || 0;
    }
    if (!amount && Array.isArray(data.products)) {
      amount = data.products.reduce(
        (sum: number, p: { priceInCents?: number; quantity?: number }) =>
          sum + (Number(p.priceInCents) || 0) * (Number(p.quantity) || 1),
        0
      );
    }

    const payload: Record<string, unknown> = {
      pixelId: PIXEL_ID,
      xcod: data.xcod || null,
      orderId: data.orderId,
      status: data.status || "waiting_payment",
      amount,
      customer: {
        name: data.customer?.name || "",
        email: data.customer?.email || "",
        phone: data.customer?.phone || null,
        document: data.customer?.document || null,
      },
    };

    const response = await fetch("https://api.utmify.com.br/v1/conversions", {
      method: "POST",
      headers: {
        "x-api-token": UTMIFY_API_TOKEN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    let result: unknown;
    try {
      result = JSON.parse(text);
    } catch {
      result = { raw: text };
    }

    return {
      statusCode: response.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify(result),
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: message }),
    };
  }
};

export { handler };
