import { NextRequest, NextResponse } from "next/server";

const leagues: Record<string, string> = {
  epl: "eng.1",
  laliga: "esp.1",
  seriea: "ita.1",
  bundesliga: "ger.1",
  ligue1: "fra.1",
  uefa: "uefa.champions"
};

export async function GET(request: NextRequest) {
  const competition = request.nextUrl.searchParams.get("league") || "epl";
  const slug = leagues[competition];
  if (!slug) return NextResponse.json({ error: "Unknown competition" }, { status: 400 });

  try {
    const response = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/teams`, { next: { revalidate: 86400 } });
    if (!response.ok) throw new Error(`Team provider returned ${response.status}`);
    const data = await response.json();
    const teams = (data.sports?.[0]?.leagues?.[0]?.teams || []).map((entry: any) => {
      const team = entry.team || entry;
      return {
        id: team.id,
        name: team.displayName || team.name,
        shortName: team.shortDisplayName || team.shortName || team.displayName,
        abbreviation: team.abbreviation,
        badge: team.logos?.find((logo: any) => logo.rel?.includes("default"))?.href || team.logos?.[0]?.href || null,
        color: team.color ? `#${team.color}` : null,
        altColor: team.alternateColor ? `#${team.alternateColor}` : null
      };
    });
    return NextResponse.json({ competition, teams, updatedAt: new Date().toISOString(), source: "ESPN team directory" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Team provider unavailable" }, { status: 502 });
  }
}
