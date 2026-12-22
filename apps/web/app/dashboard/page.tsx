export default function DashboardPage() {
  return (
    <main className="inner-page">
      <section className="panel">
        <p className="eyebrow">PERSONAL WORKSPACE</p>
        <h1>Dashboard</h1>
        <div className="stats">
          <div><strong>—</strong><small>Conversations</small></div>
          <div><strong>—</strong><small>Usage today</small></div>
          <div><strong>FREE</strong><small>Subscription</small></div>
        </div>
        <p>Connect Supabase to enable persisted profiles, usage and projects.</p>
      </section>
    </main>
  );
}
