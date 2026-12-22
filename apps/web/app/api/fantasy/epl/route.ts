import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const upstream = await fetch("https://fantasy.premierleague.com/api/bootstrap-static/", {
      next: { revalidate: 300 }
    });
    if (!upstream.ok) throw new Error(`Fantasy Premier League returned ${upstream.status}`);
    const data = await upstream.json();
    const teams = (data.teams || []).map((team: any) => ({
      id: team.id,
      name: team.name,
      shortName: team.short_name
    }));
    const teamNames = Object.fromEntries(teams.map((team: any) => [team.id, team.name]));
    const players = (data.elements || [])
      .filter((player: any) => player.status !== "u")
      .map((player: any) => ({
        id: player.id,
        name: player.web_name,
        fullName: `${player.first_name} ${player.second_name}`,
        teamId: player.team,
        team: teamNames[player.team] || "Unknown",
        position: ({ 1: "GK", 2: "DEF", 3: "MID", 4: "FWD" } as Record<number, string>)[player.element_type],
        elementType: player.element_type,
        cost: (player.now_cost || 0) / 10,
        points: player.total_points || 0,
        form: Number(player.form || 0),
        selectedBy: player.selected_by_percent,
        photoCode: player.code,
        image: `https://resources.premierleague.com/premierleague/photos/players/110x140/p${player.code}.png`,
        imageFallback: `https://resources.premierleague.com/premierleague/photos/players/250x250/p${player.code}.png`,
        photo: player.photo,
        chanceOfPlaying: player.chance_of_playing_next_round,
        status: player.status
      }));
    const events = (data.events || []).map((event: any) => ({
      id: event.id,
      name: event.name,
      deadline: event.deadline_time,
      finished: event.finished,
      isCurrent: event.is_current,
      isNext: event.is_next
    }));
    const gameweek = events.find((event: any) => event.isCurrent) || events.find((event: any) => event.isNext) || null;
    return NextResponse.json({
      teams,
      players,
      events,
      gameweek,
      updatedAt: new Date().toISOString(),
      source: "Fantasy Premier League public API"
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Fantasy Premier League unavailable" }, { status: 502 });
  }
}
