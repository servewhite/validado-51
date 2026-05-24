import type { Handler } from "@netlify/functions";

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

  const AMPLO_PUBLIC_KEY = process.env.AMPLO_PUBLIC_KEY;
  const AMPLO_SECRET_KEY = process.env.AMPLO_SECRET_KEY;
  if (!AMPLO_PUBLIC_KEY || !AMPLO_SECRET_KEY) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: "AMPLO_PUBLIC_KEY/AMPLO_SECRET_KEY not configured" }),
    };
  }

  try {
    const data = JSON.parse(event.body || "{}");

    if (!data.amount || typeof data.amount !== "number" || data.amount <= 0) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ error: "amount (em reais) é obrigatório" }),
      };
    }

    const trackProps: Record<string, unknown> = {};
    ["utm_source", "utm_campaign", "utm_medium", "utm_content", "utm_term", "src", "sck", "xcod"].forEach((key) => {
      if (data[key]) trackProps[key] = data[key];
    });

    const payload = {
      amount: data.amount,
      paymentMethod: "PIX",
      client: {
        name: data.client?.name,
        email: data.client?.email,
        cpf: (data.client?.cpf || "").replace(/\D/g, ""),
        phone: (data.client?.phone || "").replace(/\D/g, ""),
      },
      orderItems: data.orderItems || [],
      trackProps,
    };

    const basicAuth = Buffer.from(`${AMPLO_PUBLIC_KEY}:${AMPLO_SECRET_KEY}`).toString("base64");

    const response = await fetch("https://api.amplopay.com/v1/transactions", {
      method: "POST",
      headers: {
        "x-public-key": AMPLO_PUBLIC_KEY,
        "x-secret-key": AMPLO_SECRET_KEY,
        "Authorization": `Basic ${basicAuth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const rawText = await response.text();
    let result: unknown;
    try {
      result = JSON.parse(rawText);
    } catch {
      result = { raw: rawText };
    }

    if (!response.ok) {
      console.error("AmploPay error", response.status, rawText);
      return {
        statusCode: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({
          error: "AmploPay request failed",
          status: response.status,
          details: result,
        }),
      };
    }

    return {
      statusCode: 201,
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
