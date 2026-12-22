import { NextRequest, NextResponse } from "next/server";

const leagues: Record<string, { name: string; slug: string }> = {
  football: { name: "Premier League", slug: "eng.1" },
  laliga: { name: "La Liga", slug: "esp.1" },
  bundesliga: { name: "Bundesliga", slug: "ger.1" },
  seriea: { name: "Serie A", slug: "ita.1" },
  ligue1: { name: "Ligue 1", slug: "fra.1" },
  eredivisie: { name: "Eredivisie", slug: "ned.1" },
  ligaportugal: { name: "Primeira Liga", slug: "por.1" },
  ligue2: { name: "Ligue 2", slug: "fra.2" },
  championship: { name: "Championship", slug: "eng.2" },
  leagueone: { name: "League One", slug: "eng.3" },
  scotland: { name: "Scottish Premiership", slug: "sco.1" },
  mls: { name: "MLS", slug: "usa.1" },
  ligamx: { name: "Liga MX", slug: "mex.1" },
  brasileirao: { name: "Brasileirao", slug: "bra.1" },
  champions: { name: "UEFA Champions League", slug: "uefa.champions" },
  europa: { name: "UEFA Europa League", slug: "uefa.europa" },
  conference: { name: "UEFA Conference League", slug: "uefa.europa.conf" }
};

export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("league") || "football";
  const league = leagues[key];
  if (!league) return NextResponse.json({ error: "Unknown competition" }, { status: 400 });
  try {
    const upstream = await fetch(`https://site.api.espn.com/apis/v2/sports/soccer/${league.slug}/standings`, { next: { revalidate: 300 } });
    if (!upstream.ok) throw new Error(`Standings provider returned ${upstream.status}`);
    const data = await upstream.json();
    const groups = data.children?.length ? data.children : [data];
    const entries = groups.flatMap((group: any) => group.standings?.entries || []);
    const table = entries.map((entry: any) => {
      const team = entry.team || {};
      const stats = Object.fromEntries((entry.stats || []).map((stat: any) => [stat.name || stat.abbreviation, stat]));
      const stat = (name: string) => stats[name]?.value ?? stats[name]?.displayValue ?? "—";
      return {
        id: team.id,
        position: stat("rank") === "—" ? entry.note?.rank || "—" : stat("rank"),
        name: team.displayName || team.name,
        shortName: team.shortDisplayName || team.shortName || team.abbreviation,
        badge: team.logos?.[0]?.href || null,
        played: stat("gamesPlayed"),
        won: stat("wins"),
        drawn: stat("ties"),
        lost: stat("losses"),
        gd: stat("pointDifferential") === "—" ? stat("goalDifference") : stat("pointDifferential"),
        points: stat("points")
      };
    }).sort((a: any, b: any) => Number(a.position) - Number(b.position));
    return NextResponse.json({ league: league.name, table, updatedAt: new Date().toISOString(), source: "ESPN public standings" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Standings unavailable" }, { status: 502 });
  }
}
