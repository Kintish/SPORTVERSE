"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

type Section = "Home" | "Live" | "Scores" | "Teams" | "News" | "Fanverse" | "Sportverse AI" | "Fantasy Arena" | "Prediction Zone" | "Fan Battles" | "Sport Market" | "Profile";

const nav: [Section, string][] = [
  ["Home", "⌂"], ["Live", "◉"], ["Scores", "▥"], ["Teams", "◈"], ["News", "◫"],
  ["Fanverse", "◎"], ["Sportverse AI", "✦"], ["Fantasy Arena", "♜"], ["Prediction Zone", "◆"], ["Fan Battles", "⚔"], ["Sport Market", "▣"], ["Profile", "○"]
];

type Match = { id?: string; league: string; time: string; home: string; away: string; hs: string | number; as: string | number; status: string; live?: boolean; source?: string; date?: string; homeBadge?: string | null; awayBadge?: string | null; image?: string | null; completed?: boolean };
type Standing = { id: string; position: string | number; name: string; shortName: string; badge: string | null; played: string | number; won: string | number; drawn: string | number; lost: string | number; gd: string | number; points: string | number };
type Team = { id: string; name: string; shortName: string; abbreviation: string; badge: string | null; color: string | null };
type NewsArticle = { id: string; headline: string; description: string; published: string; category: string; source: string; url: string | null; image: string | null };

function SectionHeader({ eyebrow, title, copy }: { eyebrow: string; title: React.ReactNode; copy?: string }) {
  return <header className="section-header"><p>{eyebrow}</p><h1>{title}</h1>{copy && <span>{copy}</span>}</header>;
}

export default function Page() {
  const [active, setActive] = useState<Section>("Home");
  const [query, setQuery] = useState("");
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [postText, setPostText] = useState("");
  const [posts, setPosts] = useState(["The North London derby has always been about more than the table. What's your match prediction?", "That high press was the difference — player tracking makes the tactical story so much clearer."]);
  const [fantasyCaptain, setFantasyCaptain] = useState("M. Salah");
  const [matches, setMatches] = useState<Match[]>([]);
  const [sportsLoading, setSportsLoading] = useState(true);
  const [sportsError, setSportsError] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [sessionEmail, setSessionEmail] = useState("");
  const [authMode, setAuthMode] = useState<"sign-in"|"sign-up">("sign-in");
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authChecked, setAuthChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [communityLoading, setCommunityLoading] = useState(false);
  const [communityError, setCommunityError] = useState("");
  const [productMessage, setProductMessage] = useState("");
  const [leagueFeed, setLeagueFeed] = useState("football");
  const [teamLeague, setTeamLeague] = useState("epl");
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(false);
  const [teamsError, setTeamsError] = useState("");
  const [fantasyPlayers, setFantasyPlayers] = useState(["M. Salah", "B. Saka", "O. Watkins", "H. Kane"]);
  const [predictionHistory, setPredictionHistory] = useState<{ selection: string; event: string }[]>([]);
  const [battleChoice, setBattleChoice] = useState("");
  const [cart, setCart] = useState<string[]>([]);
  const [marketMessage, setMarketMessage] = useState("");
  const [following, setFollowing] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<string[]>([]);
  const [pollChoice, setPollChoice] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [blocked, setBlocked] = useState(false);
  const [privacy, setPrivacy] = useState({ publicProfile: true, activity: true, messages: false });
  const [fantasyFormation, setFantasyFormation] = useState("4-4-2");
  const [fantasyChip, setFantasyChip] = useState("Wildcard");
  const [fantasyTab, setFantasyTab] = useState<"pitch"|"players"|"transfers"|"leagues">("pitch");
  const [eplFantasy, setEplFantasy] = useState<{ players: any[]; teams: any[]; gameweek: any; updatedAt: string } | null>(null);
  const [eplFantasyError, setEplFantasyError] = useState("");
  const [eplLivePoints, setEplLivePoints] = useState<Record<string, number>>({});
  const [squadIds, setSquadIds] = useState<number[]>([]);
  const [captainId, setCaptainId] = useState<number | null>(null);
  const [viceCaptainId, setViceCaptainId] = useState<number | null>(null);
  const avatars = ["⚽","🏀","🎾","🏈","🏏","🏆","🏅","🥇"];
  const [selectedAvatar, setSelectedAvatar] = useState("⚽");
  const [arenaTheme, setArenaTheme] = useState<"hybrid"|"premier"|"champions">("hybrid");
  const [tableLeague, setTableLeague] = useState("football");
  const [standings, setStandings] = useState<Standing[]>([]);
  const [standingsName, setStandingsName] = useState("");
  const [standingsLoading, setStandingsLoading] = useState(true);
  const [standingsError, setStandingsError] = useState("");
  const [championsMatches, setChampionsMatches] = useState<Match[]>([]);
  const [championsPast, setChampionsPast] = useState<Match[]>([]);
  const [championsLoading, setChampionsLoading] = useState(true);
  const [championsSlides, setChampionsSlides] = useState<NewsArticle[]>([]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState("");

  useEffect(() => {
    let activeRequest = true;
    async function loadNews() {
      setNewsLoading(true);
      setNewsError("");
      try {
        const response = await fetch("/api/news?limit=12", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Football news unavailable");
        if (activeRequest) setNews(data.articles || []);
      } catch (error) {
        if (activeRequest) setNewsError(error instanceof Error ? error.message : "Football news unavailable");
      } finally {
        if (activeRequest) setNewsLoading(false);
      }
    }
    loadNews();
    const timer = window.setInterval(loadNews, 300000);
    return () => { activeRequest = false; window.clearInterval(timer); };
  }, []);

  async function authHeaders() {
    const { data: { session } } = await supabase?.auth.getSession() || { data: { session: null } };
    return session ? { "content-type": "application/json", authorization: `Bearer ${session.access_token}` } : null;
  }

  async function saveCaptain(player: string) {
    setFantasyCaptain(player);
    const headers = await authHeaders();
    if (!headers) return setProductMessage("Sign in to save a fantasy captain.");
    try {
      const response = await fetch("/api/fantasy", { method: "PUT", headers, body: JSON.stringify({ captain: player }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save squad");
      setProductMessage("Fantasy squad saved.");
    } catch (error) {
      setProductMessage(error instanceof Error ? error.message : "Unable to save squad");
    }
  }

  async function savePrediction(eventId: string | undefined, selection: string) {
    const headers = await authHeaders();
    if (!headers) {
      setPredictionHistory(v => [{ selection, event: eventId || "Demo event" }, ...v]);
      return setProductMessage("Preview saved locally. Sign in to save persistently.");
    }
    if (!eventId) return setProductMessage("This event is missing a provider identifier.");
    try {
      const response = await fetch("/api/predictions", { method: "POST", headers, body: JSON.stringify({ eventId, selection }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save prediction");
      setPredictionHistory(v => [{ selection, event: eventId }, ...v]);
      setProductMessage("Prediction saved.");
    } catch (error) {
      setProductMessage(error instanceof Error ? error.message : "Unable to save prediction");
    }
  }

  function toggleSquadPlayer(player: any) {
    if (squadIds.includes(player.id)) {
      setSquadIds(ids => ids.filter(id => id !== player.id));
      if (captainId === player.id) setCaptainId(null);
      if (viceCaptainId === player.id) setViceCaptainId(null);
      return;
    }
    if (!eplFantasy) return;
    const selected = eplFantasy.players.filter((item: any) => squadIds.includes(item.id));
    const limits: Record<string, number> = { GK: 2, DEF: 5, MID: 5, FWD: 3 };
    if (selected.length >= 15) return setProductMessage("A squad is limited to 15 players.");
    if (selected.filter((item: any) => item.position === player.position).length >= limits[player.position]) {
      return setProductMessage(`${player.position} squad limit reached (${limits[player.position]}).`);
    }
    const spent = selected.reduce((total: number, item: any) => total + item.cost, 0);
    if (spent + player.cost > 100) return setProductMessage("This player would exceed the £100m public budget.");
    setSquadIds(ids => [...ids, player.id]);
  }

  function fallbackPlayerImage(event: React.SyntheticEvent<HTMLImageElement>, player: any) {
    const image = event.currentTarget;
    if (!image.dataset.fallback && player.imageFallback) {
      image.dataset.fallback = "1";
      image.src = player.imageFallback;
      return;
    }
    image.style.display = "none";
  }

  function navigate(section: Section) {
    setActive(section);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    if (!supabase) {
      setAuthMessage("Supabase is not configured.");
      setAuthChecked(true);
      return;
    }
    setSelectedAvatar(localStorage.getItem("sportverse-avatar") || "⚽");
    supabase.auth.getSession().then(async ({ data }) => {
      setSessionEmail(data.session?.user.email || "");
      setAuthChecked(true);
      if (!data.session) return;
      try {
        const response = await fetch("/api/profile/avatar", { headers: { authorization: `Bearer ${data.session.access_token}` } });
        const profile = await response.json();
        if (response.ok) {
          setSelectedAvatar(profile.avatar);
          localStorage.setItem("sportverse-avatar", profile.avatar);
        }
      } catch {}
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user.email || "");
      setAuthChecked(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  function chooseAvatar(avatar: string) {
    setSelectedAvatar(avatar);
    localStorage.setItem("sportverse-avatar", avatar);
    void saveServerAvatar(avatar);
  }

  async function saveServerAvatar(avatar: string) {
    if (!supabase) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    try {
      const response = await fetch("/api/profile/avatar", {
        method: "PUT",
        headers: { "content-type": "application/json", authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ avatar })
      });
      if (!response.ok) {
        const data = await response.json();
        setAuthMessage(data.error || "Avatar could not be synced.");
      }
    } catch {
      setAuthMessage("Avatar could not be synced.");
    }
  }

  useEffect(() => {
    async function loadCommunity() {
      setCommunityLoading(true);
      try {
        const response = await fetch("/api/community/posts", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Community unavailable");
        setPosts((data.posts || []).map((post: { body: string }) => post.body));
      } catch (error) {
        setCommunityError(error instanceof Error ? error.message : "Community unavailable");
      } finally {
        setCommunityLoading(false);
      }
    }
    loadCommunity();
  }, []);

  useEffect(() => {
    let activeRequest = true;
    async function loadTeams() {
      setTeamsLoading(true);
      setTeamsError("");
      try {
        const response = await fetch(`/api/teams?league=${teamLeague}`, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Team directory unavailable");
        if (activeRequest) setTeams(data.teams || []);
      } catch (error) {
        if (activeRequest) setTeamsError(error instanceof Error ? error.message : "Team directory unavailable");
      } finally {
        if (activeRequest) setTeamsLoading(false);
      }
    }
    loadTeams();
    return () => { activeRequest = false; };
  }, [teamLeague]);

  useEffect(() => {
    let activeRequest = true;
    async function loadStandings() {
      setStandingsLoading(true);
      setStandingsError("");
      try {
        const response = await fetch(`/api/standings?league=${tableLeague}`, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Standings unavailable");
        if (activeRequest) {
          setStandings(data.table || []);
          setStandingsName(data.league || "");
        }
      } catch (error) {
        if (activeRequest) setStandingsError(error instanceof Error ? error.message : "Standings unavailable");
      } finally {
        if (activeRequest) setStandingsLoading(false);
      }
    }
    loadStandings();
    return () => { activeRequest = false; };
  }, [tableLeague]);

  useEffect(() => {
    let activeRequest = true;
    async function loadFantasy() {
      try {
        const response = await fetch("/api/fantasy/epl", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Fantasy Premier League unavailable");
        if (!activeRequest) return;
        setEplFantasy(data);
        const top = [...(data.players || [])].sort((a: any, b: any) => b.points - a.points).slice(0, 4);
        if (top.length) {
          setFantasyPlayers(top.map((player: any) => player.name));
          setFantasyCaptain(top[0].name);
          const byPosition: Record<string, any[]> = { GK: [], DEF: [], MID: [], FWD: [] };
          for (const player of data.players as any[]) {
            if (player.status === "a") byPosition[player.position]?.push(player);
          }
          const squad: any[] = [];
          for (const [position, count] of [["GK",2],["DEF",5],["MID",5],["FWD",3]] as [string, number][]) {
            let selectedForPosition = 0;
            for (const player of byPosition[position].sort((a,b)=>b.points-a.points)) {
              const spent = squad.reduce((total:number,item:any)=>total+item.cost,0);
              if (selectedForPosition >= count) break;
              if (spent + player.cost <= 100) {
                squad.push(player);
                selectedForPosition++;
              }
            }
          }
          setSquadIds(squad.map(player => player.id));
          setCaptainId(squad.sort((a,b)=>b.points-a.points)[0]?.id || null);
          setViceCaptainId(squad.sort((a,b)=>b.points-a.points)[1]?.id || null);
        }
      } catch (error) {
        if (activeRequest) setEplFantasyError(error instanceof Error ? error.message : "Fantasy Premier League unavailable");
      }
    }
    loadFantasy();
    const timer = window.setInterval(loadFantasy, 300000);
    return () => { activeRequest = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    let activeRequest = true;
    async function loadLive() {
      try {
        const response = await fetch(`/api/fantasy/epl/live${eplFantasy?.gameweek?.id ? `?event=${eplFantasy.gameweek.id}` : ""}`, { cache: "no-store" });
        const data = await response.json();
        if (response.ok && activeRequest) setEplLivePoints(data.points || {});
      } catch {}
    }
    if (eplFantasy) loadLive();
    const timer = eplFantasy ? window.setInterval(loadLive, 60000) : undefined;
    return () => { activeRequest = false; if (timer) window.clearInterval(timer); };
  }, [eplFantasy]);

  useEffect(() => {
    let active = true;
    async function loadSports() {
      setSportsLoading(true);
      try {
        const response = await fetch(`/api/sports?league=${leagueFeed}`, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Sports provider unavailable");
        if (active) setMatches(data.events || []);
      } catch (error) {
        if (active) setSportsError(error instanceof Error ? error.message : "Sports provider unavailable");
      } finally {
        if (active) setSportsLoading(false);
      }
    }
    loadSports();
    const timer = window.setInterval(loadSports, 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, [leagueFeed]);

  useEffect(() => {
    let activeRequest = true;
    async function loadChampions() {
      setChampionsLoading(true);
      try {
        const current = await fetch("/api/sports?league=champions", { cache: "no-store" }).then(r => r.json());
        if (activeRequest) setChampionsMatches(current.events || []);

        const gallery = await fetch("/api/news?league=champions&limit=12", { cache: "no-store" }).then(r => r.json());
        if (activeRequest) setChampionsSlides((gallery.articles || []).filter((article: NewsArticle) => article.image).slice(0, 8));

        const pastDates: string[] = [];
        for (let offset = 1; offset <= 21; offset += 7) {
          const date = new Date();
          date.setDate(date.getDate() - offset);
          pastDates.push(date.toISOString().slice(0, 10).replace(/-/g, ""));
        }
        const pastResponses = await Promise.all(pastDates.map(date => fetch(`/api/sports?league=champions&dates=${date}`, { cache: "no-store" }).then(r => r.json())));
        if (activeRequest) setChampionsPast(pastResponses.flatMap(result => result.events || []).filter((match: Match) => match.completed).slice(0, 6));
      } finally {
        if (activeRequest) setChampionsLoading(false);
      }
    }
    loadChampions();
    const timer = window.setInterval(loadChampions, 30000);
    return () => { activeRequest = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    if (championsSlides.length < 2) return;
    const timer = window.setInterval(() => setSlideIndex(index => (index + 1) % championsSlides.length), 5000);
    return () => window.clearInterval(timer);
  }, [championsSlides]);

  const filteredMatches = useMemo(() => matches.filter(m => `${m.home} ${m.away} ${m.league}`.toLowerCase().includes(query.toLowerCase())), [matches, query]);

  async function submitAI(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const input = (new FormData(form).get("prompt") as string)?.trim();
    if (!input) return;
    setAiMessages(v => [...v, { role: "user", text: input }]);
    form.reset();
    setAiLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: `You are SPORTVERSE AI. Clearly separate verified facts from analysis or estimates. Mention when live/verified sports data is unavailable. User question: ${input}` }] })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI provider unavailable");
      setAiMessages(v => [...v, { role: "ai", text: data.content }]);
    } catch (error) {
      setAiMessages(v => [...v, { role: "ai", text: error instanceof Error ? error.message : "AI provider unavailable" }]);
    } finally {
      setAiLoading(false);
    }
  }

  async function publishPost(e: FormEvent) {
    e.preventDefault();
    if (!postText.trim()) return;
    if (!supabase) return setCommunityError("Supabase is not configured.");
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return setCommunityError("Sign in to publish.");
    try {
      const response = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ body: postText.trim() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to publish");
      setPosts(v => [data.post.body, ...v]);
      setPostText("");
      setCommunityError("");
    } catch (error) {
      setCommunityError(error instanceof Error ? error.message : "Unable to publish");
    }
  }

  async function submitAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    setAuthLoading(true);
    setAuthMessage("");
    try {
      const result = authMode === "sign-up"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      setAuthMessage(authMode === "sign-up" ? "Account created. Check email if confirmation is enabled." : "Signed in.");
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : "Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function signOut() {
    await supabase?.auth.signOut();
  }

  if (!authChecked) {
    return (
      <main className="auth-gate loading-gate">
        <div className="gate-core"><span>SV</span><b>SPORTVERSE</b><small>Preparing your world of sport…</small></div>
      </main>
    );
  }

  if (!sessionEmail) {
    return (
      <main className="auth-gate">
        <div className="gate-visual">
          <div className="competition-stage">
            <div className="competition-orbit orbit-one" />
            <div className="competition-orbit orbit-two" />
            <div className="competition-badge premier-badge"><small>ENGLISH FOOTBALL</small><b>PREMIER<br/>LEAGUE</b></div>
            <div className="competition-badge champions-badge"><small>EUROPEAN FOOTBALL</small><b>CHAMPIONS<br/>LEAGUE</b></div>
          </div>
        </div>
        <section className="gate-panel">
          <div className="gate-brand"><span>SV</span><div><b>SPORTVERSE</b><small>One world. Every sport.</small></div></div>
          <p className="gate-eyebrow">WELCOME TO THE ARENA</p>
          <h1>Start your<br/><em>sports journey.</em></h1>
          <p className="gate-copy">Live scores, football intelligence, Fantasy, predictions and your fan community—all in one universe.</p>
          <div className="gate-tabs">
            <button className={authMode==="sign-in"?"active":""} onClick={()=>setAuthMode("sign-in")}>Sign in</button>
            <button className={authMode==="sign-up"?"active":""} onClick={()=>setAuthMode("sign-up")}>Create account</button>
          </div>
          <form className="gate-form" onSubmit={submitAuth}>
            <label>Email<input name="email" type="email" required placeholder="you@example.com" autoComplete="email"/></label>
            <label>Password
              <span className="password-field"><input name="password" type={showPassword?"text":"password"} required minLength={6} placeholder="Minimum 6 characters" autoComplete={authMode==="sign-up"?"new-password":"current-password"} /><button type="button" onClick={()=>setShowPassword(v=>!v)}>{showPassword?"Hide":"Show"}</button></span>
            </label>
            <button className="gate-submit" disabled={authLoading}>{authLoading?"Entering the arena…":authMode==="sign-in"?"Enter SPORTVERSE":"Create my account"}</button>
          </form>
          {authMessage&&<p className="gate-message">{authMessage}</p>}
          <small className="gate-disclaimer">By continuing, you agree to respectful community standards. Live sports and fantasy data may be sourced from public providers.</small>
        </section>
      </main>
    );
  }

  return (
    <main className={`sportverse arena-${arenaTheme}`}>
      <aside className="sidebar">
        <button className="brand" onClick={() => navigate("Home")} aria-label="SPORTVERSE home"><span>SV</span><strong>SPORTVERSE</strong></button>
        <nav aria-label="Primary navigation">{nav.map(([name, icon]) => (
          <button key={name} className={active === name ? "active" : ""} onClick={() => navigate(name)}><i>{icon}</i><span>{name}</span></button>
        ))}</nav>
        <button className="upgrade" onClick={() => navigate("Profile")}><b>ELITE</b><span>Unlock the full match</span></button>
      </aside>
      <div className="mobile-bar">{nav.map(([name, icon]) => <button key={name} className={active === name ? "active" : ""} onClick={() => navigate(name)}><i>{icon}</i><span>{name}</span></button>)}</div>
      <section className="workspace">
        <div className="topbar"><div className="status"><i /> SYSTEM <span>DATA FEED OFFLINE</span></div><div className="arena-switch" aria-label="Arena theme"><button className={arenaTheme==="premier"?"active":""} onClick={()=>setArenaTheme("premier")}>PL</button><button className={arenaTheme==="hybrid"?"active":""} onClick={()=>setArenaTheme("hybrid")}>ALL</button><button className={arenaTheme==="champions"?"active":""} onClick={()=>setArenaTheme("champions")}>UCL</button></div><div className="top-actions"><button aria-label="Notifications">◌</button><button className="avatar" onClick={() => navigate("Profile")}>{sessionEmail ? selectedAvatar : "AJ"}</button></div></div>

        {active === "Home" && <div className="page">
          <SectionHeader eyebrow="MONDAY // 22:46 UTC" title={<>Good evening,<br/><em>Alex.</em></>} copy="Your world of sport, synchronized." />
          <div className="ticker"><b>LIVE</b><span>{sportsLoading ? "Connecting to public sports provider…" : sportsError ? sportsError : `${matches.length} current events · auto-refresh 30s`}</span><small>ESPN public scoreboard · upstream availability varies.</small></div>
          <div className="hero-grid"><article className="hero-card champions-module"><div className="champions-head"><div><small>FEATURED // UEFA CHAMPIONS LEAGUE</small><h2>The night belongs to Europe.</h2></div><button onClick={() => setActive("Scores")}>Match center <b>→</b></button></div>{championsLoading?<p className="empty">Loading verified Champions League scores…</p>:championsMatches.length?<div className="hero-score-list">{championsMatches.slice(0,3).map(match=><div className={`hero-score ${match.live?"is-live":""}`} key={match.id}><span>{match.status}</span><div className="hero-team">{match.homeBadge&&<img src={match.homeBadge} alt="" />}<b>{match.home}</b></div><strong>{match.hs} <i>—</i> {match.as}</strong><div className="hero-team">{match.awayBadge&&<img src={match.awayBadge} alt="" />}<b>{match.away}</b></div></div>)}</div>:<p className="empty">No Champions League events returned by the provider.</p>}<div className="past-matches"><b>RECENT</b>{championsPast.slice(0,3).map(match=><div key={match.id}>{match.homeBadge&&<img src={match.homeBadge} alt="" />}<span>{match.home}</span><strong>{match.hs}-{match.as}</strong><span>{match.away}</span>{match.awayBadge&&<img src={match.awayBadge} alt="" />}</div>)}</div>{championsSlides.length>0&&<div className="endgame-slideshow"><div className="slide-label"><b>EUROPEAN ENDGAME GALLERY</b><span>{slideIndex+1} / {championsSlides.length}</span></div><div className="slide-stage">{championsSlides[slideIndex]?.image&&<img src={championsSlides[slideIndex].image} alt={championsSlides[slideIndex].headline}/>}<div className="slide-caption"><small>{championsSlides[slideIndex]?.source} · {championsSlides[slideIndex]?.published ? new Date(championsSlides[slideIndex].published).toLocaleDateString() : "Date unavailable"}</small><strong>{championsSlides[slideIndex]?.headline}</strong></div><button className="slide-prev" onClick={()=>setSlideIndex(i=>(i-1+championsSlides.length)%championsSlides.length)}>‹</button><button className="slide-next" onClick={()=>setSlideIndex(i=>(i+1)%championsSlides.length)}>›</button></div></div>}</article><aside className="daily-card"><div className="card-title"><span>YOUR DAILY PULSE</span><b>•••</b></div><h3>Matchday intelligence</h3><p>Scores refresh every 30 seconds from the public provider. Restricted analytics require a licensed feed.</p><button onClick={() => setActive("Sportverse AI")}>Ask SPORTVERSE AI <b>✦</b></button></aside></div>
          <div className="dashboard-grid"><section className="panel matches-panel"><div className="panel-heading"><h3>Today's matches</h3><button onClick={() => setActive("Scores")}>Full schedule →</button></div>{sportsLoading?<p className="empty">Loading verified scoreboard…</p>:sportsError?<p className="empty">{sportsError}</p>:matches.length?matches.slice(0,6).map((m,i)=><MatchRow key={i} match={m}/>):<p className="empty">No events returned by the provider.</p>}</section><section className="panel trending"><div className="panel-heading"><h3>Top stories</h3><button onClick={() => setActive("News")}>All news →</button></div>{["The tactical evolution redefining modern football","Why this season's title race feels different","Five rivalries changing the global fan landscape"].map((n,i)=><article key={n}><b>0{i+1}</b><div><small>{["ANALYSIS","FEATURE","COMMUNITY"][i]}</small><strong>{n}</strong></div></article>)}</section></div>
        </div>}

        {active === "Live" && <div className="page"><SectionHeader eyebrow="LIVE SPORTS CENTER" title="Live command." copy="Scores are requested from the public upstream provider and refresh every 30 seconds." /><div className="alert-panel"><i>◉</i><div><h3>{sportsLoading ? "Connecting to sports provider" : sportsError ? "Provider unavailable" : "Public scoreboard connected"}</h3><p>{sportsError || "Restricted competitions and licensed broadcasts may require separate credentials."}</p></div></div><MatchesPanel rows={filteredMatches}/></div>}
        {active === "Scores" && <div className="page"><SectionHeader eyebrow="GLOBAL SCORES" title="Every match. One view."/><div className="search-row"><select value={leagueFeed} onChange={e=>setLeagueFeed(e.target.value)} aria-label="Competition"><option value="football">Premier League</option><option value="laliga">La Liga</option><option value="champions">Champions League</option><option value="europa">Europa League</option><option value="conference">Conference League</option><option value="bundesliga">Bundesliga</option><option value="seriea">Serie A</option><option value="ligue1">Ligue 1</option></select><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search team or competition"/><button onClick={()=>setQuery("")}>Clear</button></div><MatchesPanel rows={filteredMatches}/><section className="panel standings-panel"><div className="standings-head"><div><small>COMPETITION TABLE</small><h3>{standingsName || "Standings"}</h3></div><select value={tableLeague} onChange={e=>setTableLeague(e.target.value)} aria-label="Standings competition"><option value="football">Premier League</option><option value="championship">Championship</option><option value="leagueone">League One</option><option value="laliga">La Liga</option><option value="bundesliga">Bundesliga</option><option value="seriea">Serie A</option><option value="ligue1">Ligue 1</option><option value="ligue2">Ligue 2</option><option value="eredivisie">Eredivisie</option><option value="ligaportugal">Primeira Liga</option><option value="scotland">Scottish Premiership</option><option value="mls">MLS</option><option value="ligamx">Liga MX</option><option value="brasileirao">Brasileirao</option><option value="europa">UEFA Europa League</option><option value="champions">UEFA Champions League</option><option value="conference">UEFA Conference League</option></select></div>{standingsLoading?<p className="empty">Loading standings…</p>:standingsError?<p className="empty">{standingsError}</p>:<div className="standings-table"><div className="standing-row heading"><b></b><b>#</b><b>Club</b><b>P</b><b>W</b><b>D</b><b>L</b><b>GD</b><b>PTS</b></div>{standings.map(team=><div className="standing-row" key={team.id || team.name}>{team.badge?<img src={team.badge} alt="" />:<span/>}<b>{team.position}</b><span>{team.name}</span><span>{team.played}</span><span>{team.won}</span><span>{team.drawn}</span><span>{team.lost}</span><span>{team.gd}</span><strong>{team.points}</strong></div>)}</div>}</section></div>}
        {active === "Teams" && <div className="page"><SectionHeader eyebrow="TEAM UNIVERSE" title="Choose your club." copy="Badges are loaded from the connected public team-directory provider."/><div className="search-row"><select value={teamLeague} onChange={e=>setTeamLeague(e.target.value)} aria-label="Team competition"><option value="epl">Premier League</option><option value="laliga">La Liga</option><option value="seriea">Serie A</option><option value="bundesliga">Bundesliga</option><option value="ligue1">Ligue 1</option><option value="uefa">UEFA Champions League</option></select></div>{teamsLoading?<p className="empty">Loading team directory…</p>:teamsError?<p className="empty">{teamsError}</p>:<div className="team-grid">{teams.map(team=><article className="team-card" key={team.id}><div className="team-badge" style={team.color ? { borderColor: team.color } : undefined}>{team.badge?<img src={team.badge} alt={`${team.name} badge`} loading="lazy"/>:<span>{team.abbreviation || team.name.slice(0,3).toUpperCase()}</span>}</div><h3>{team.name}</h3><button>View team</button></article>)}</div>}</div>}
        {active === "News" && <div className="page"><SectionHeader eyebrow="LIVE FOOTBALL NEWS" title="The story behind sport." copy="Headlines refresh every 5 minutes from the public football news provider."/><div className="news-meta"><span>{newsLoading ? "Refreshing live feed…" : news.length ? `${news.length} live headlines · updated ${new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}` : "No headlines returned"}</span><b>ESPN PUBLIC FEED</b></div>{newsError&&<p className="empty">{newsError}</p>}<div className="news-grid live-news">{news.map((article,i)=><article className={`news-card live-news-card news-${i%3}`} key={article.id || article.headline}>{article.image&&<img src={article.image} alt="" loading="lazy"/>}<small>{article.category || "FOOTBALL"} · {article.published ? new Date(article.published).toLocaleString() : "Time unavailable"}</small><h3>{article.headline}</h3><p>{article.description}</p>{article.url?<a href={article.url} target="_blank" rel="noreferrer">Read at {article.source} →</a>:<span>Source: {article.source}</span>}</article>)}</div></div>}
        {active === "Fanverse" && <div className="page"><SectionHeader eyebrow="FANVERSE" title="Where fans become culture."/><div className="community-layout"><div><form className="composer" onSubmit={publishPost}><textarea value={postText} onChange={e=>setPostText(e.target.value)} placeholder="Start a matchday conversation..."/><button disabled={!sessionEmail}>Publish</button></form>{!sessionEmail&&<p className="empty">Sign in from Profile to publish. Public posts can be read below.</p>}{communityError&&<p className="error">{communityError}</p>}<div className="feed">{communityLoading?<p className="empty">Loading community posts…</p>:posts.length?posts.map((post,i)=><article className="post" key={`${post}-${i}`}><div className="post-avatar">SV</div><div><b>SPORTVERSE member <small>Community post</small></b><p>{post}</p><div className="poll"><b>Match prediction poll</b>{["Home","Draw","Away"].map(x=><button className={pollChoice===x?"selected":""} onClick={()=>setPollChoice(x)} key={x}>{x}</button>)}</div><div className="post-actions"><button>♡ React</button><button onClick={()=>navigator.clipboard?.writeText(post)}>↗ Share</button><button onClick={()=>setComments(v=>[...v,commentText].filter(Boolean))}>Comment</button><button>⚑ Report</button></div>{i===0&&<div className="comment-box"><input value={commentText} onChange={e=>setCommentText(e.target.value)} placeholder="Add comment"/>{comments.map((c,j)=><p key={j}>{c}</p>)}</div>}</div></article>):<p className="empty">No community posts yet.</p>}</div></div><aside className="community-sidebar"><div className="panel"><h3>Fan clubs</h3>{["Arsenal Community","Barcelona Fans","Kenya Football"].map(x=><div className="club-row" key={x}><b>{x}</b><button>Join</button></div>)}</div><div className="panel"><h3>Trending discussions</h3><p>#Matchday</p><p>#TacticalTalk</p><p>#FanBattle</p></div></aside></div></div>}
        {active === "Sportverse AI" && <div className="page ai-page"><SectionHeader eyebrow="SPORTVERSE INTELLIGENCE" title="Ask the match." copy="Verified facts and AI estimates will remain visibly separated."/><div className="ai-shell"><div className="ai-status"><i />AI CORE · GEMINI CONFIGURED</div><div className="ai-conversation">{aiMessages.length===0&&<div className="ai-empty"><b>✦</b><p>Ask a sports question</p><small>Provider responses can discuss general knowledge; live facts require a connected sports source.</small></div>}{aiMessages.map((m,i)=><article className={m.role} key={i}><b>{m.role==="user"?"YOU":"SV AI"}</b><p>{m.text}</p></article>)}{aiLoading&&<article className="ai"><b>SV AI</b><p>Thinking…</p></article>}</div><form className="ai-form" onSubmit={submitAI}><input name="prompt" placeholder="Ask SPORTVERSE AI..." disabled={aiLoading}/><button disabled={aiLoading}>{aiLoading?"…":"Send ↑"}</button></form></div></div>}
        {active === "Fantasy Arena" && <div className="page fantasy-page"><SectionHeader eyebrow="FANTASY ARENA // FPL PUBLIC DATA" title="Build your legacy."/><div className="live-fpl-source">{eplFantasyError?<span>{eplFantasyError}</span>:eplFantasy?<><b>LIVE FPL DATA</b><span>{eplFantasy.players.length} players · {eplFantasy.teams.length} teams · updated {new Date(eplFantasy.updatedAt).toLocaleTimeString()}</span></>:<span>Loading Fantasy Premier League data…</span>}</div>{eplFantasy&&<section className="panel real-squad-panel"><div className="real-squad-head"><div><h3>Live 15-player squad</h3><small>{eplFantasy.gameweek?.name || "Current gameweek"}</small></div><div><b>{eplFantasy.players.filter((p:any)=>squadIds.includes(p.id)).reduce((total:number,p:any)=>total+(eplLivePoints[String(p.id)] || 0)*(p.id===captainId?2:1),0)} pts</b><span>live estimated with captain double</span></div></div>        <div className="real-squad-grid">{eplFantasy.players.filter((p:any)=>squadIds.includes(p.id)).map((p:any)=><button className={p.id===captainId?"real-player captain":p.id===viceCaptainId?"real-player vice":"real-player"} key={p.id} onClick={()=>{setCaptainId(p.id);setViceCaptainId(captainId);}}><img src={p.image} alt="" onError={e=>fallbackPlayerImage(e,p)}/><b>{p.name}</b><small>{p.team} · £{p.cost}m</small><strong>{eplLivePoints[String(p.id)] ?? p.points} pts</strong>{p.id===captainId&&<i>C</i>}{p.id===viceCaptainId&&<i>VC</i>}</button>)}</div></section>}<div className="fpl-topbar"><div><small>GAMEWEEK</small><strong>{eplFantasy?.gameweek?.id || "—"}</strong><span>{eplFantasy?.gameweek?.deadline ? `Deadline ${new Date(eplFantasy.gameweek.deadline).toLocaleString()}` : "Public deadline"}</span></div><div><small>SQUAD LIVE POINTS</small><strong>{eplFantasy?.players.filter((p:any)=>squadIds.includes(p.id)).reduce((total:number,p:any)=>total+(eplLivePoints[String(p.id)] || 0)*(p.id===captainId?2:1),0) || 0}</strong><span>Captain double</span></div><div><small>SQUAD PLAYERS</small><strong>{squadIds.length}/15</strong><span>{eplFantasy ? `${eplFantasy.players.filter((p:any)=>squadIds.includes(p.id)).reduce((total:number,p:any)=>total+p.cost,0).toFixed(1)}m spent` : "Loading"}</span></div><div><small>TEAM VALUE</small><strong>£100.0m</strong><span>Public FPL budget</span></div></div><div className="fantasy-tabs">{(["pitch","players","transfers","leagues"] as const).map(tab=><button className={fantasyTab===tab?"active":""} onClick={()=>setFantasyTab(tab)} key={tab}>{tab}</button>)}</div>{fantasyTab==="pitch"&&<div className="fantasy-layout"><section className="pitch-panel"><div className="pitch-toolbar"><div><b>SPORTVERSE XI</b><span>Formation</span></div><select value={fantasyFormation} onChange={e=>setFantasyFormation(e.target.value)}><option>4-4-2</option><option>3-5-2</option><option>4-3-3</option><option>5-3-2</option></select></div><div className={`football-pitch formation-${fantasyFormation.replace("-","")}`}><div className="pitch-line halfway"/><div className="pitch-circle"/><div className="pitch-box box-top"/><div className="pitch-box box-bottom"/><div className="pitch-row forwards">{[["M. Salah","12.4","8"],["O. Watkins","8.9","6"]].map(([name,price,points])=><button className={fantasyCaptain===name?"pitch-player captain":"pitch-player"} onClick={()=>saveCaptain(name)} key={name}><span className="kit">S</span><b>{name}</b><small>{points} pts · £{price}m</small>{fantasyCaptain===name&&<i>C</i>}</button>)}</div><div className="pitch-row midfield">{[["B. Saka","9.8","5"],["C. Palmer","10.2","7"],["S. Szoboszlai","6.1","4"],["R. Pedro Neto","5.8","3"]].map(([name,price,points])=><button className={fantasyCaptain===name?"pitch-player captain":"pitch-player"} onClick={()=>saveCaptain(name)} key={name}><span className="kit">S</span><b>{name}</b><small>{points} pts · £{price}m</small>{fantasyCaptain===name&&<i>C</i>}</button>)}</div><div className="pitch-row defence">{[["W. Saliba","6.1","6"],["Virgil v. Dijk","6.3","4"],["T. Alexander-Arnold","7.2","5"],["J. Gvardiol","5.5","2"]].map(([name,price,points])=><button className={fantasyCaptain===name?"pitch-player captain":"pitch-player"} onClick={()=>saveCaptain(name)} key={name}><span className="kit">S</span><b>{name}</b><small>{points} pts · £{price}m</small>{fantasyCaptain===name&&<i>C</i>}</button>)}</div><div className="pitch-row keeper"><button className="pitch-player"><span className="kit keeper-kit">GK</span><b>D. Raya</b><small>5 pts · £5.6m</small></button></div></div><div className="bench"><b>Bench</b>{[["N. Pope","GK","4.8"],["J. Timber","DEF","5.1"],["A. Gordon","MID","7.3"],["J. D. Silva","FWD","6.5"]].map(([name,pos,price])=><div key={name}><span>{pos}</span><b>{name}</b><small>£{price}m</small></div>)}</div></section><aside className="fantasy-side"><section className="panel"><h3>Fantasy chips</h3><div className="chip-list">{["Wildcard","Free Hit","Triple Captain","Bench Boost"].map(chip=><button className={fantasyChip===chip?"active":""} onClick={()=>setFantasyChip(chip)} key={chip}>{chip}<span>{chip==="Wildcard"?"Available":"Play"}</span></button>)}</div></section><section className="panel"><h3>Squad status</h3><div className="status-list"><div><span>Players</span><b>15/15</b></div><div><span>Injuries</span><b>1</b></div><div><span>Fixtures</span><b>Average</b></div></div></section><section className="panel"><h3>Captain</h3><p>{fantasyCaptain}</p><button className="primary" onClick={()=>saveCaptain(fantasyCaptain)}>Save captain</button></section></aside></div>                        } {fantasyTab==="players"&&<section className="panel fantasy-list live-player-market"><h3>Live FPL player market</h3>{eplFantasy ? [...eplFantasy.players].sort((a,b)=>b.points-a.points).slice(0,80).map((player:any)=><div key={player.id}><div className="player-photo"><img src={player.image} alt={player.name} onError={e=>fallbackPlayerImage(e,player)}/><span className="photo-fallback">{player.name.split(" ").map((part:string)=>part[0]).join("").slice(0,2).toUpperCase()}</span></div><span>{player.position}</span><b>{player.name}</b><small>{player.team} · {eplLivePoints[String(player.id)] ?? player.points} live pts · £{player.cost}m</small><button onClick={()=>toggleSquadPlayer(player)}> {squadIds.includes(player.id)?"In squad":"Add"} </button></div>):<p>Loading live player market…</p>}</section>} {fantasyTab==="transfers"&&<section className="panel fantasy-list"><h3>Transfers</h3><p>Free transfers: 1 · Additional transfers may incur points deductions.</p>{["Add M. Kudus","Add A. Isak","Sell C. Palmer","Sell R. Pedro Neto"].map(action=><div key={action}><b>{action}</b><button>Preview</button></div>)}</section>} {fantasyTab==="leagues"&&<section className="panel fantasy-list"><h3>Leagues</h3>{["SPORTVERSE Global","Friends & Rivalries","Premier League Fans"].map((league,i)=><div key={league}><b>{league}</b><small>{["128,402","24","8,901"][i]} managers</small><button>View</button></div>)}</section>}{productMessage&&<p className="auth-message">{productMessage}</p>}</div>}
        {active === "Prediction Zone" && <div className="page"><SectionHeader eyebrow="POINTS // NO WAGERING" title="Call the result."/><div>{productMessage&&<p className="auth-message">{productMessage}</p>}<div className="pred-grid">{matches.slice(0,2).map((m,i)=><article className="prediction" key={i}><small>{m.league}</small><h3>{m.home} <span>vs</span> {m.away}</h3><div>{[m.home,"Draw",m.away].map(x=><button key={x} onClick={()=>savePrediction(m.id,x)}>{x}</button>)}</div><p>Transparent points · closes at kickoff</p></article>)}</div><section className="panel prediction-history"><h3>Prediction history</h3>{predictionHistory.length?predictionHistory.map((p,i)=><div key={i}><b>{p.selection}</b><span>{p.event}</span></div>):<p>No predictions yet.</p>}<div className="rule-grid"><span><b>3 pts</b> exact score</span><span><b>1 pt</b> correct result</span><span><b>0 pts</b> miss</span></div></section></div></div>}
        {active === "Fan Battles" && <div className="page"><SectionHeader eyebrow="GLOBAL FAN BATTLES" title="Choose your side."/><div className="battle"><div className={battleChoice==="Arsenal"?"chosen":""}><b>ARSENAL</b><strong>46%</strong><button onClick={()=>setBattleChoice("Arsenal")}>Support</button></div><i>VS</i><div className={battleChoice==="Chelsea"?"chosen":""}><b>CHELSEA</b><strong>54%</strong><button onClick={()=>setBattleChoice("Chelsea")}>Support</button></div></div><section className="panel battle-tools"><h3>Community challenge</h3><p>{battleChoice ? `Your pick: ${battleChoice}. Voting preview only.` : "Vote, trivia and challenges are available in this MVP preview."}</p><div><b>Trivia</b><span>Start challenge</span></div><div><b>Weekly rankings</b><span>View table</span></div><div><b>Achievements</b><span>Rivalry badge</span></div></section></div>}
        {active === "Sport Market" && <div className="page"><SectionHeader eyebrow="SPORT MARKET" title="Gear up."/><div className="market-toolbar"><span>{cart.length} items in cart</span><button onClick={()=>setMarketMessage(cart.length?"Checkout requires a configured payment provider.":"Your cart is empty.")}>{cart.length?"Checkout":"Browse"}</button></div>{marketMessage&&<p className="auth-message">{marketMessage}</p>}<div className="market-grid">{[
          ["Club Training Jersey","£74","Jersey"],
          ["Elite Football","£29","Equipment"],
          ["Matchday Jacket","£96","Apparel"],
          ["Training Set","£58","Equipment"]
        ].map(([name,price,type])=> <article key={name}><small>{type}</small><div className="product-art">SV</div><h3>{name}</h3><p>{price}</p><button onClick={()=>setCart(v=>[...v,name])}>Add to cart</button></article>)}</div><section className="panel market-tools"><h3>Buyer tools</h3><div><b>Orders</b><span>Track</span></div><div><b>Seller dashboard</b><span>Setup required</span></div><div><b>Reviews</b><span>Verified purchase only</span></div></section></div>}
        {active === "Profile" && <div className="page"><SectionHeader eyebrow="PLAYER PROFILE" title="Your Sports DNA."/> {sessionEmail ? <section className="profile-card"><div className="profile-avatar">{selectedAvatar}</div><div><h3>{sessionEmail}</h3><p>Authenticated SPORTVERSE member</p></div><button onClick={signOut}>Sign out</button></section> : <section className="panel auth-panel"><div className="auth-tabs"><button className={authMode==="sign-in"?"active":""} onClick={()=>setAuthMode("sign-in")}>Sign in</button><button className={authMode==="sign-up"?"active":""} onClick={()=>setAuthMode("sign-up")}>Create account</button></div><form className="auth-form" onSubmit={submitAuth}><input name="email" type="email" required placeholder="Email"/><input name="password" type="password" required minLength={6} placeholder="Password"/><button disabled={authLoading}>{authLoading?"Working…":authMode==="sign-in"?"Sign in":"Create account"}</button></form>{authMessage&&<p className="auth-message">{authMessage}</p>}</section>}<section className="panel avatar-panel"><h3>Choose your avatar</h3><div className="avatar-picker">{avatars.map(avatar=><button className={selectedAvatar===avatar?"selected":""} onClick={()=>chooseAvatar(avatar)} key={avatar}>{avatar}</button>)}</div>        <p>Saved across signed-in devices via your SPORTVERSE profile.</p></section><div className="profile-grid"><section className="panel"><h3>Favourite teams</h3><div className="chips"><b>Arsenal</b><b>Los Angeles Lakers</b><b>Kenya</b></div><button className={following?"primary":""} onClick={()=>setFollowing(v=>!v)}>{following?"Following":"Follow sample creator"}</button></section><section className="panel"><h3>Sports DNA</h3><p>Football 68% · Basketball 21% · Tennis 11%</p><div className="chips"><b>Analyst</b><b>Matchday</b><b>Community</b></div></section><section className="panel"><h3>Privacy & account</h3>{Object.entries(privacy).map(([key,value])=> <label className="privacy-row" key={key}><span>{key}</span><input type="checkbox" checked={value} onChange={()=>setPrivacy(v=>({...v,[key]:!v[key as keyof typeof v]}))}/></label>)}</section><section className="panel"><h3>Subscription</h3><strong>FREE</strong><p>Basic scores, news and communities.</p><button className="primary">Manage plan</button></section></div><div className="account-actions"><button onClick={()=>setNotificationsOpen(v=>!v)}>Notifications ({notificationsOpen?"open":"3"})</button><button onClick={()=>setBlocked(v=>!v)}>{blocked?"User unblocked":"Block sample user"}</button><button>Delete account</button></div>{notificationsOpen&&<section className="panel notifications"><h3>Notifications</h3><p>Alex replied to your post</p><p>Your prediction was saved</p><p>Arsenal Community is trending</p></section>}<section className="panel messaging"><h3>Messages</h3><div className="message-list">{messages.map((m,i)=><p key={i}>{m}</p>)}</div><div className="message-compose"><input value={messageText} onChange={e=>setMessageText(e.target.value)} placeholder="Message"/><button onClick={()=>{if(messageText.trim())setMessages(v=>[...v,messageText.trim()]);setMessageText("");}}>Send</button></div></section></div>}
      </section>
    </main>
  );
}

function MatchRow({ match }: {match: Match}) {
  return <div className="match-row"><div><small>{match.league}</small><b>{match.status}</b></div><strong>{match.home}</strong><div className="score">{match.hs}<i>—</i>{match.as}</div><strong>{match.away}</strong><time>{match.time}</time></div>;
}
function MatchesPanel({ rows }: {rows: Match[]}) {
  return <section className="panel matches-panel full"><div className="panel-heading"><h3>Live scoreboard</h3><span>PUBLIC PROVIDER · 30S REFRESH</span></div>{rows.map((m,i)=><MatchRow key={i} match={m}/>)}{rows.length===0&&<p className="empty">No matches match your search or the provider returned no events.</p>}</section>;
}
