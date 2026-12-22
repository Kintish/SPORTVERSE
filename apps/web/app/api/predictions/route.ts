import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function client(token: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  return createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` } } });
}

export async function GET(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!token) return NextResponse.json({ error: "Authorization required" }, { status: 401 });
  try {
    const supabase = client(token);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    const { data, error } = await supabase.from("predictions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
    if (error) throw error;
    return NextResponse.json({ predictions: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Predictions unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!token) return NextResponse.json({ error: "Authorization required" }, { status: 401 });
  try {
    const supabase = client(token);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    const body = await request.json();
    if (!body.eventId || !body.selection) return NextResponse.json({ error: "Event and selection are required" }, { status: 400 });
    const { data, error } = await supabase.from("predictions").upsert({
      user_id: user.id, provider_event_id: String(body.eventId), selection: String(body.selection)
    }, { onConflict: "user_id,provider_event_id" }).select().single();
    if (error) throw error;
    return NextResponse.json({ prediction: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save prediction" }, { status: 503 });
  }
}
