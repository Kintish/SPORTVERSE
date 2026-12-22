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
    const { data, error } = await supabase.from("fantasy_squads").select("*").eq("user_id", user.id).limit(20);
    if (error) throw error;
    return NextResponse.json({ squads: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Fantasy unavailable" }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!token) return NextResponse.json({ error: "Authorization required" }, { status: 401 });
  try {
    const supabase = client(token);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    const body = await request.json();
    const captain = typeof body.captain === "string" ? body.captain : "";
    if (!captain) return NextResponse.json({ error: "Captain is required" }, { status: 400 });
    const { data, error } = await supabase.from("fantasy_squads").upsert({
      user_id: user.id, name: "My SPORTVERSE XI", sport: "football", captain_player_id: captain
    }, { onConflict: "user_id,sport" }).select().single();
    if (error) throw error;
    return NextResponse.json({ squad: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save squad" }, { status: 503 });
  }
}
