import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    ai: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY),
    sports: true,
    licensedSports: Boolean(process.env.SPORTS_DATA_API_KEY),
    payments: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRO_PRICE_ID && process.env.STRIPE_ELITE_PRICE_ID),
    licensedVideo: Boolean(process.env.LICENSED_VIDEO_PROVIDER_KEY),
    updatedAt: new Date().toISOString()
  });
}
