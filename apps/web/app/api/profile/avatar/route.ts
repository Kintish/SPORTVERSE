import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const allowed = ["⚽", "🏀", "🎾", "🏈", "🏏", "🏆", "🏅", "🥇"];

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
    const { data, error } = await supabase.from("profiles").select("avatar").eq("id", user.id).single();
    if (error) throw error;
    return NextResponse.json({ avatar: allowed.includes(data?.avatar) ? data.avatar : "⚽" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load avatar" }, { status: 503 });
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
    if (!allowed.includes(body.avatar)) return NextResponse.json({ error: "Invalid avatar" }, { status: 400 });
    const { data, error } = await supabase.from("profiles").update({ avatar: body.avatar, updated_at: new Date().toISOString() }).eq("id", user.id).select("avatar").single();
    if (error) throw error;
    return NextResponse.json({ avatar: data.avatar });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save avatar" }, { status: 503 });
  }
}
