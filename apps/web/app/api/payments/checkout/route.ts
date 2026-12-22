import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });

  const body = await request.json().catch(() => null);
  const tier = body?.tier;
  if (!["pro", "elite"].includes(tier)) return NextResponse.json({ error: "Invalid subscription tier" }, { status: 400 });

  const base = process.env.PUBLIC_APP_URL || "http://localhost:3000";
  const prices: Record<string, string | undefined> = {
    pro: process.env.STRIPE_PRO_PRICE_ID,
    elite: process.env.STRIPE_ELITE_PRICE_ID
  };
  if (!prices[tier]) return NextResponse.json({ error: `${tier} Stripe price ID is not configured` }, { status: 503 });

  const params = new URLSearchParams({
    mode: "subscription",
    "line_items[0][price]": prices[tier]!,
    "line_items[0][quantity]": "1",
    success_url: `${base}/profile?checkout=success`,
    cancel_url: `${base}/profile?checkout=cancel`
  });

  const response = await fetch("https://api.stripe.com/v1/checkouts/sessions", {
    method: "POST",
    headers: { authorization: `Bearer ${secret}`, "content-type": "application/x-www-form-urlencoded" },
    body: params
  });
  const data = await response.json();
  if (!response.ok) return NextResponse.json({ error: data.error?.message || "Unable to create checkout" }, { status: 502 });
  return NextResponse.json({ url: data.url });
}
