import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get("event");
  try {
    const bootstrap = await fetch("https://fantasy.premierleague.com/api/bootstrap-static/", { next: { revalidate: 60 } });
    if (!bootstrap.ok) throw new Error(`FPL bootstrap returned ${bootstrap.status}`);
    const data = await bootstrap.json();
    const current = (data.events || []).find((event: any) => event.is_current) ||
      (data.events || []).find((event: any) => event.is_next);
    const event = requested || current?.id;
    if (!event) return NextResponse.json({ error: "No active gameweek" }, { status: 404 });
    const upstream = await fetch(`https://fantasy.premierleague.com/api/event/${event}/live/`, { next: { revalidate: 60 } });
    if (!upstream.ok) throw new Error(`FPL live returned ${upstream.status}`);
    const live = await upstream.json();
    const points: Record<string, number> = {};
    for (const [id, player] of Object.entries(live.elements || {}) as [string, any][]) {
      points[id] = player.stats?.total_points || 0;
    }
    return NextResponse.json({ event, points, updatedAt: new Date().toISOString(), source: "Fantasy Premier League public live API" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "FPL live unavailable" }, { status: 502 });
  }
}
