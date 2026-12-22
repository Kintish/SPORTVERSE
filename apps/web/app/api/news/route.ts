import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const limit = Math.min(Number(request.nextUrl.searchParams.get("limit") || 12), 30);
  const league = request.nextUrl.searchParams.get("league") || "epl";
  const feed = league === "champions"
    ? "https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/news"
    : "https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/news";
  try {
    const upstream = await fetch(feed, { next: { revalidate: 300 } });
    if (!upstream.ok) throw new Error(`News provider returned ${upstream.status}`);
    const data = await upstream.json();
    const articles = (data.articles || []).slice(0, limit).map((article: any) => ({
      id: article.id,
      headline: article.headline,
      description: article.description || article.summary || "",
      published: article.published,
      category: article.category || "Football",
      source: "ESPN",
      url: article.links?.web?.href || article.links?.self?.href || null,
      image: article.images?.[0]?.url || null
    }));
    return NextResponse.json({ articles, updatedAt: new Date().toISOString(), source: league === "champions" ? "ESPN public Champions League news" : "ESPN public football news" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Football news unavailable" }, { status: 502 });
  }
}
