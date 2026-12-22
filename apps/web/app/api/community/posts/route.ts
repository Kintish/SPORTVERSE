import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function configuredClient(accessToken?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase environment variables are not configured");
  return createClient(url, key, accessToken ? { global: { headers: { Authorization: `Bearer ${accessToken}` } } } : undefined);
}

export async function GET() {
  try {
    const supabase = configuredClient();
    const { data, error } = await supabase.from("community_posts").select("id,body,created_at,author_id").order("created_at", { ascending: false }).limit(50);
    if (error) throw error;
    return NextResponse.json({ posts: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Community unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace(/^Bearer /i, "");
    if (!token) return NextResponse.json({ error: "Authorization required" }, { status: 401 });
    const supabase = configuredClient(token);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    const body = await request.json();
    const text = typeof body.body === "string" ? body.body.trim() : "";
    if (!text || text.length > 5000) return NextResponse.json({ error: "Post body must be between 1 and 5000 characters" }, { status: 400 });
    const { data, error } = await supabase.from("community_posts").insert({ author_id: user.id, body: text, community_id: body.community_id || null }).select().single();
    if (error) throw error;
    return NextResponse.json({ post: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to publish post" }, { status: 503 });
  }
}
