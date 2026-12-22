import { NextRequest, NextResponse } from "next/server";

const feeds: Record<string, string> = {
  football: "https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard",
  laliga: "https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard",
  champions: "https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/scoreboard",
  europa: "https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.europa/scoreboard",
  bundesliga: "https://site.api.espn.com/apis/site/v2/sports/soccer/ger.1/scoreboard",
  seriea: "https://site.api.espn.com/apis/site/v2/sports/soccer/ita.1/scoreboard",
  ligue1: "https://site.api.espn.com/apis/site/v2/sports/soccer/fra.1/scoreboard",
  nba: "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard",
  nfl: "https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard",
  mlb: "https://site.api.espn.com/apis/site/v2/sports/baseball/mlb/scoreboard",
  nhl: "https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard"
};

export async function GET(request: NextRequest) {
  const league = request.nextUrl.searchParams.get("league") || "football";
  const dates = request.nextUrl.searchParams.get("dates");
  const url = feeds[league];
  if (!url) return NextResponse.json({ error: "Unknown league" }, { status: 400 });

  try {
    const upstreamUrl = dates ? `${url}?dates=${encodeURIComponent(dates)}` : url;
    const upstream = await fetch(upstreamUrl, { next: { revalidate: 30 } });
    if (!upstream.ok) throw new Error(`Sports provider returned ${upstream.status}`);
    const data = await upstream.json();
    const competitions = data.events || [];
    const events = competitions.map((event: any) => {
      const competition = event.competitions?.[0];
      const competitors = competition?.competitors || [];
      const home = competitors.find((team: any) => team.homeAway === "home");
      const away = competitors.find((team: any) => team.homeAway === "away");
      const eventImage = event.images?.[0]?.url || competition?.images?.[0]?.url || null;
      return {
        id: event.id,
        league: event.league?.name || data.leagues?.[0]?.name || league,
        date: event.date || null,
        time: event.date ? new Date(event.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "TBD",
        home: home?.team?.displayName || "TBD",
        away: away?.team?.displayName || "TBD",
        homeBadge: home?.team?.logos?.[0]?.href || null,
        awayBadge: away?.team?.logos?.[0]?.href || null,
        hs: home?.score ?? "-",
        as: away?.score ?? "-",
        status: event.status?.type?.detail || event.status?.type?.description || "Scheduled",
        live: Boolean(event.status?.type?.state === "in"),
        completed: event.status?.type?.state === "post",
        image: eventImage,
        source: "ESPN public scoreboard",
        sourceUrl: event.links?.[0]?.href || null
      };
    });
    return NextResponse.json({ events, updatedAt: new Date().toISOString(), source: "ESPN public scoreboard" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Sports provider unavailable" }, { status: 502 });
  }
}
