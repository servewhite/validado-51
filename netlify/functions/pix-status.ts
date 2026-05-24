import type { Handler } from "@netlify/functions";

const handler: Handler = async (event) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers: corsHeaders, body: "" };
  }

  if (event.httpMethod !== "GET") {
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
      body: JSON.stringify({ error: "AMPLO keys not configured" }),
    };
  }

  const id = event.queryStringParameters?.id;
  if (!id) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Missing id parameter" }),
    };
  }

  try {
    const response = await fetch(`https://api.amplopay.com/v1/transactions/${id}`, {
      headers: {
        "x-public-key": AMPLO_PUBLIC_KEY,
        "x-secret-key": AMPLO_SECRET_KEY,
      },
    });

    const result = await response.json();
    const rawStatus = (result?.status || result?.transaction?.status || "").toString().toUpperCase();
    const statusMap: Record<string, string> = {
      COMPLETED: "paid",
      PENDING: "pending",
      FAILED: "expired",
      REFUNDED: "cancelled",
      CHARGED_BACK: "cancelled",
    };
    const status = statusMap[rawStatus] || rawStatus.toLowerCase();

    return {
      statusCode: response.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ ...result, status }),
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
