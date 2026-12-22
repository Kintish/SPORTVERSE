"use client";

import { useEffect, useState } from "react";

type Status = { supabase: boolean; ai: boolean; sports: boolean; licensedSports: boolean; payments: boolean; licensedVideo: boolean; updatedAt: string };

export default function AdminPage() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    fetch("/api/integrations/status").then(r => r.json()).then(setStatus).catch(() => setStatus(null));
  }, []);

  const rows = status ? [
    ["Supabase", status.supabase],
    ["AI provider", status.ai],
    ["Public sports scoreboard", status.sports],
    ["Licensed sports provider", status.licensedSports],
    ["Stripe payments", status.payments],
    ["Licensed video", status.licensedVideo]
  ] : [];

  return (
    <main className="inner-page">
      <section className="panel admin-panel">
        <p className="eyebrow">RESTRICTED / PLATFORM OPS</p>
        <h1>SPORTVERSE Administration</h1>
        <p>RLS and Supabase roles must be mapped to administrator identities before privileged operations are enabled.</p>
        <div className="admin-grid">
          {rows.map(([name, configured]) => (
            <div className="admin-status" key={String(name)}>
              <span>{String(name)}</span><b className={configured ? "on" : "off"}>{configured ? "CONNECTED" : "SETUP REQUIRED"}</b>
            </div>
          ))}
        </div>
        <div className="admin-actions">
          <button>Users</button><button>Content moderation</button><button>Sports providers</button><button>Payments</button><button>System health</button><button>Audit logs</button>
        </div>
        <p className="error">Administrative actions are interface scaffolds only until RBAC/MFA and server authorization are implemented.</p>
      </section>
    </main>
  );
}
