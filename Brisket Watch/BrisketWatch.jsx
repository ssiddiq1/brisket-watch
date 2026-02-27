import { useState, useEffect } from "react";

// ── When deployed, replace with your Render URL ───────────────────────────────
const API_BASE = "https://your-brisket-api.onrender.com";
// For local dev: const API_BASE = "http://localhost:5001";

const BADGE_THRESHOLDS = [
  { min: 4.7, label: "TRANSCENDENT", emoji: "👑", color: "#FFD700" },
  { min: 4.0, label: "LEGENDARY",    emoji: "🔥", color: "#FF6B00" },
  { min: 3.0, label: "SOLID",        emoji: "💪", color: "#C8860A" },
  { min: 2.0, label: "EDIBLE",       emoji: "😐", color: "#7A6040" },
  { min: 0,   label: "QUESTIONABLE", emoji: "💀", color: "#5A3A1A" },
];

function getBadge(avg) {
  return BADGE_THRESHOLDS.find(b => avg >= b.min) || BADGE_THRESHOLDS.at(-1);
}

function StarRow({ value, onRate, hoverValue, onHover, onLeave }) {
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      {[1, 2, 3, 4, 5].map(s => {
        const active = s <= (hoverValue || value || 0);
        return (
          <button key={s}
            onMouseEnter={() => onHover(s)}
            onMouseLeave={onLeave}
            onClick={() => onRate(s)}
            style={{
              background: "none", border: "none", cursor: "pointer",
              padding: 0, fontSize: 30, lineHeight: 1,
              filter: active ? "drop-shadow(0 0 6px #FF8C00)" : "grayscale(1) brightness(0.35)",
              transform: s <= (hoverValue || 0) ? "scale(1.3) rotate(-8deg)" : "scale(1)",
              transition: "all 0.12s cubic-bezier(0.34,1.56,0.64,1)",
            }}>⭐</button>
        );
      })}
    </div>
  );
}

function SmokeText({ active }) {
  if (!active) return null;
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 9000 }}>
      {["POW!", "RATED!", "🔥", "SIZZLE!", "YUM!"].map((w, i) => (
        <div key={i} style={{
          position: "absolute",
          left: `${15 + i * 17}%`, top: `${20 + (i % 3) * 18}%`,
          fontFamily: "'Impact', sans-serif",
          fontSize: 22 + (i % 3) * 10,
          color: "#FF8C00",
          WebkitTextStroke: "2px #3d1f00",
          opacity: 0,
          animation: `popout 0.85s ease forwards ${i * 0.1}s`,
          transform: `rotate(${-20 + i * 12}deg)`,
        }}>{w}</div>
      ))}
    </div>
  );
}

function EmptyState({ icon, title, sub }) {
  return (
    <div style={{
      background: "#1a0a00", border: "3px solid #2d1500",
      padding: "48px 24px", textAlign: "center",
      boxShadow: "4px 4px 0 #0a0400",
    }}>
      <div style={{ fontSize: 44, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontFamily: "'Impact', sans-serif", color: "#5A3A1A", fontSize: 18, letterSpacing: 3 }}>{title}</div>
      <div style={{ color: "#2d1500", fontSize: 12, marginTop: 6 }}>{sub}</div>
    </div>
  );
}

function SightingCard({ s, idx, avg, count, myRating, hover, onHover, onLeave, onRate, past }) {
  const badge = avg !== null ? getBadge(avg) : null;
  return (
    <div className="card" style={{
      background: "#1a0a00",
      border: `3px solid ${past ? "#2d1500" : "#3d1f00"}`,
      padding: "20px 22px", marginBottom: 16,
      boxShadow: "5px 5px 0 #0a0400",
      animation: `slideIn 0.45s ease both ${idx * 0.08}s`,
      position: "relative",
    }}>
      {!past && idx === 0 && (
        <div style={{
          position: "absolute", top: -1, right: -1,
          background: "#C8860A", color: "#120800",
          fontFamily: "'Impact', sans-serif",
          fontSize: 9, letterSpacing: 2, padding: "3px 10px",
          border: "2px solid #7A4E00",
        }}>NEXT UP</div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: "'Impact', sans-serif", fontSize: 19, color: "#C8860A", letterSpacing: 1 }}>
            {s.label}
          </div>
          <div style={{ color: "#6B4420", fontSize: 13 }}>{s.time} · {s.meal}</div>
          <div style={{ color: "#4a2810", fontSize: 12, fontStyle: "italic", marginTop: 2 }}>{s.item_name}</div>
        </div>
        {avg !== null && (
          <div style={{ textAlign: "center" }}>
            <div style={{
              background: "#C8860A", color: "#120800",
              fontFamily: "'Impact', sans-serif",
              fontSize: 26, lineHeight: 1.2,
              padding: "5px 14px",
              border: "3px solid #7A4E00",
              boxShadow: "3px 3px 0 #3d1f00",
            }}>{badge.emoji} {avg.toFixed(1)}</div>
            <div style={{ color: "#3d1f00", fontSize: 10, marginTop: 4, fontFamily: "'Impact', sans-serif", letterSpacing: 1 }}>
              {count} VOTE{count !== 1 ? "S" : ""}
            </div>
          </div>
        )}
      </div>

      {avg !== null && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ height: 6, background: "#0a0400", border: "1px solid #2d1500", borderRadius: 2, overflow: "hidden" }}>
            <div style={{
              height: "100%", width: `${(avg / 5) * 100}%`,
              background: "linear-gradient(90deg, #7A4E00, #C8860A)",
              transition: "width 0.6s ease",
            }} />
          </div>
          <div style={{ marginTop: 6 }}>
            <span style={{
              background: badge.color, color: "#120800",
              fontFamily: "'Impact', sans-serif",
              fontSize: 9, letterSpacing: 2, padding: "2px 8px",
            }}>{badge.emoji} {badge.label}</span>
          </div>
        </div>
      )}

      <div>
        <div style={{ color: "#3d2010", fontSize: 10, fontFamily: "'Impact', sans-serif", letterSpacing: 2, marginBottom: 6 }}>
          {myRating ? `YOUR RATING: ${myRating}/5 — TAP TO CHANGE` : "RATE THIS BRISKET:"}
        </div>
        <StarRow value={myRating} hoverValue={hover} onHover={onHover} onLeave={onLeave} onRate={onRate} />
      </div>
    </div>
  );
}

export default function BrisketWatch() {
  const [tab,        setTab]        = useState("upcoming");
  const [sightings,  setSightings]  = useState([]);
  const [ratings,    setRatings]    = useState({});
  const [myRatings,  setMyRatings]  = useState({});
  const [hover,      setHover]      = useState({});
  const [loaded,     setLoaded]     = useState(false);
  const [fetching,   setFetching]   = useState(true);
  const [toast,      setToast]      = useState(null);
  const [comicPop,   setComicPop]   = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchSightings();
    loadLocalRatings();
  }, []);

  const fetchSightings = async () => {
    try {
      const r = await fetch(`${API_BASE}/api/sightings`);
      const data = await r.json();
      setSightings(data.sightings || []);
      setLastUpdated(data.last_updated);
    } catch {
      // API unreachable — show empty state gracefully
    } finally {
      setFetching(false);
      setTimeout(() => setLoaded(true), 50);
    }
  };

  const loadLocalRatings = async () => {
    const shared = {};
    const mine = {};
    // We load ratings from storage dynamically as sightings arrive
    // so this just primes the state; real load happens in useEffect below
    setRatings(shared);
    setMyRatings(mine);
  };

  // Load ratings from persistent storage whenever sightings change
  useEffect(() => {
    if (sightings.length === 0) return;
    (async () => {
      const shared = {};
      const mine = {};
      for (const s of sightings) {
        try {
          const r = await window.storage.get(`bw2:rating:${s.id}`, true);
          if (r) shared[s.id] = JSON.parse(r.value);
        } catch {}
        try {
          const r = await window.storage.get(`bw2:mine:${s.id}`, false);
          if (r) mine[s.id] = Number(r.value);
        } catch {}
      }
      setRatings(shared);
      setMyRatings(mine);
    })();
  }, [sightings]);

  const submitRating = async (id, stars) => {
    const prev   = ratings[id] || { total: 0, count: 0 };
    const myPrev = myRatings[id];
    let { total, count } = prev;
    if (myPrev) { total = total - myPrev + stars; }
    else        { total = total + stars; count = count + 1; }

    const newShared = { total, count };
    try {
      await window.storage.set(`bw2:rating:${id}`, JSON.stringify(newShared), true);
      await window.storage.set(`bw2:mine:${id}`, String(stars), false);
      setRatings(p => ({ ...p, [id]: newShared }));
      setMyRatings(p => ({ ...p, [id]: stars }));
      setComicPop(true);
      setTimeout(() => setComicPop(false), 900);
      showToast(stars === 5 ? "🔥 LEGENDARY RATING SUBMITTED!" : "⭐ Rating locked in, pitmaster!");
    } catch {
      showToast("⚠️ Save failed — try again");
    }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const avg   = (id) => { const r = ratings[id]; return r && r.count > 0 ? r.total / r.count : null; };
  const today = new Date().toISOString().slice(0, 10);

  const upcoming   = sightings.filter(s => s.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past       = sightings.filter(s => s.date < today).sort((a, b) => b.date.localeCompare(a.date));
  const leaderboard = [...sightings]
    .map(s => ({ ...s, avg: avg(s.id), count: ratings[s.id]?.count || 0 }))
    .filter(s => s.avg !== null)
    .sort((a, b) => b.avg - a.avg);

  return (
    <div style={{ minHeight: "100vh", background: "#120800", color: "#E8C080", fontFamily: "'Georgia', serif", position: "relative", overflow: "hidden" }}>
      <style>{`
        @keyframes popout {
          0%   { opacity:0; transform:scale(0.3) rotate(-15deg); }
          40%  { opacity:1; transform:scale(1.3) rotate(-15deg); }
          70%  { opacity:1; transform:scale(1.0) rotate(-15deg); }
          100% { opacity:0; transform:scale(0.8) translateY(-40px) rotate(-15deg); }
        }
        @keyframes slideIn { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        @keyframes toastIn { from { opacity:0; transform:translateX(-50%) translateY(-12px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
        @keyframes flicker { 0%,100%{opacity:1;} 50%{opacity:0.82;} }
        .card { transition: transform 0.15s ease, box-shadow 0.15s ease; }
        .card:hover { transform: translateY(-2px); box-shadow: 6px 8px 0 #3d1f00 !important; }
        .tab-btn:hover { background: #3d1f00 !important; }
      `}</style>

      {/* Halftone bg */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "radial-gradient(#C8860A 1px, transparent 1px)", backgroundSize: "22px 22px", opacity: 0.035 }} />

      <SmokeText active={comicPop} />

      {toast && (
        <div style={{
          position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)",
          background: "#C8860A", color: "#120800",
          fontFamily: "'Impact', sans-serif", fontSize: 14, letterSpacing: 2,
          padding: "10px 24px", border: "3px solid #7A4E00", boxShadow: "4px 4px 0 #3d1f00",
          zIndex: 9999, animation: "toastIn 0.3s ease forwards", whiteSpace: "nowrap",
        }}>{toast}</div>
      )}

      <div style={{ maxWidth: 660, margin: "0 auto", padding: "28px 18px 60px", position: "relative", zIndex: 2 }}>

        {/* Header */}
        <header style={{ textAlign: "center", marginBottom: 32, opacity: loaded ? 1 : 0, transform: loaded ? "none" : "translateY(-24px)", transition: "all 0.6s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{
            display: "inline-block", background: "#C8860A",
            border: "5px solid #7A4E00", padding: "10px 28px 8px",
            transform: "rotate(-1.8deg)", boxShadow: "7px 7px 0 #3d1f00", marginBottom: 14,
          }}>
            <div style={{ fontFamily: "'Impact', sans-serif", fontSize: 10, letterSpacing: 5, color: "#3d1f00", marginBottom: 2 }}>OBERLIN COLLEGE DINING · CLASSIFIED INTELLIGENCE</div>
            <div style={{ fontFamily: "'Impact', sans-serif", fontSize: 52, lineHeight: 1, color: "#120800", letterSpacing: 3 }}>BRISKET</div>
            <div style={{ fontFamily: "'Impact', sans-serif", fontSize: 52, lineHeight: 1, color: "#120800", letterSpacing: 3 }}>WATCH™</div>
            <div style={{ fontFamily: "'Impact', sans-serif", fontSize: 10, letterSpacing: 4, color: "#5a3200", marginTop: 2 }}>TRACKING EVERY SLAB SINCE 2026</div>
          </div>
          <div style={{ fontFamily: "'Impact', sans-serif", fontSize: 12, letterSpacing: 3, color: "#5A3A1A", marginTop: 4 }}>
            🔥 THE CAMPUS BRISKET RATING AUTHORITY 🔥
          </div>
          {lastUpdated && (
            <div style={{ color: "#2d1500", fontSize: 10, marginTop: 6 }}>
              Menu last synced: {new Date(lastUpdated).toLocaleDateString()}
            </div>
          )}
        </header>

        {/* Next brisket hero */}
        {upcoming.length > 0 && (
          <div style={{
            background: "#1e0e00", border: "4px solid #C8860A",
            padding: "20px 24px", marginBottom: 28,
            boxShadow: "7px 7px 0 #7A4E00", position: "relative",
            opacity: loaded ? 1 : 0, transform: loaded ? "none" : "translateY(20px)",
            transition: "all 0.55s ease 0.15s",
          }}>
            <div style={{
              position: "absolute", top: -14, left: 18,
              background: "#C8860A", color: "#120800",
              fontFamily: "'Impact', sans-serif", fontSize: 11, letterSpacing: 3,
              padding: "2px 14px", border: "2px solid #7A4E00",
            }}>⚡ NEXT BRISKET DROP</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 6 }}>
              <div style={{ fontSize: 56, animation: "flicker 3s infinite", flexShrink: 0 }}>🥩</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Impact', sans-serif", fontSize: 24, color: "#C8860A", letterSpacing: 1 }}>{upcoming[0].label}</div>
                <div style={{ color: "#8B5A2B", fontSize: 14 }}>{upcoming[0].time}</div>
                <div style={{ color: "#6B4420", fontSize: 13, fontStyle: "italic" }}>{upcoming[0].item_name}</div>
              </div>
              <div style={{
                background: "#C8860A", color: "#120800",
                fontFamily: "'Impact', sans-serif", fontSize: 15, letterSpacing: 1,
                padding: "10px 18px", border: "3px solid #7A4E00", boxShadow: "3px 3px 0 #3d1f00",
              }}>{upcoming[0].meal.toUpperCase()}</div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: "flex", marginBottom: 22 }}>
          {[
            { key: "upcoming", label: "📅 Upcoming" },
            { key: "past",     label: "🕰 Past" },
            { key: "board",    label: "🏆 Leaderboard" },
          ].map((t, i) => (
            <button key={t.key} className="tab-btn" onClick={() => setTab(t.key)} style={{
              flex: 1, padding: "11px 4px",
              background: tab === t.key ? "#C8860A" : "#1a0a00",
              color: tab === t.key ? "#120800" : "#5A3A1A",
              border: "3px solid #7A4E00",
              borderRight: i < 2 ? "none" : "3px solid #7A4E00",
              fontFamily: "'Impact', sans-serif", fontSize: 13, letterSpacing: 1.5,
              cursor: "pointer", textTransform: "uppercase",
              transition: "background 0.15s ease",
            }}>{t.label}</button>
          ))}
        </div>

        {/* Loading */}
        {fetching && (
          <div style={{ textAlign: "center", padding: "48px 0", color: "#5A3A1A", fontFamily: "'Impact', sans-serif", letterSpacing: 3 }}>
            <div style={{ fontSize: 40, marginBottom: 12, animation: "flicker 1s infinite" }}>🥩</div>
            SCANNING DINING HALL...
          </div>
        )}

        {!fetching && tab === "upcoming" && (
          upcoming.length === 0
            ? <EmptyState icon="🔍" title="NO BRISKET DETECTED" sub="Check back after the menu refreshes on Sunday" />
            : upcoming.map((s, idx) => (
                <SightingCard key={s.id} s={s} idx={idx}
                  avg={avg(s.id)} count={ratings[s.id]?.count || 0}
                  myRating={myRatings[s.id]} hover={hover[s.id] || 0}
                  onHover={v => setHover(p => ({ ...p, [s.id]: v }))}
                  onLeave={() => setHover(p => ({ ...p, [s.id]: 0 }))}
                  onRate={stars => submitRating(s.id, stars)} />
              ))
        )}

        {!fetching && tab === "past" && (
          past.length === 0
            ? <EmptyState icon="📜" title="NO HISTORY YET" sub="Past sightings will appear here" />
            : past.map((s, idx) => (
                <SightingCard key={s.id} s={s} idx={idx} past
                  avg={avg(s.id)} count={ratings[s.id]?.count || 0}
                  myRating={myRatings[s.id]} hover={hover[s.id] || 0}
                  onHover={v => setHover(p => ({ ...p, [s.id]: v }))}
                  onLeave={() => setHover(p => ({ ...p, [s.id]: 0 }))}
                  onRate={stars => submitRating(s.id, stars)} />
              ))
        )}

        {!fetching && tab === "board" && (
          <div>
            <div style={{ background: "#C8860A", border: "4px solid #7A4E00", padding: "12px 20px", marginBottom: 20, boxShadow: "5px 5px 0 #3d1f00" }}>
              <div style={{ fontFamily: "'Impact', sans-serif", color: "#120800", fontSize: 12, letterSpacing: 3 }}>🏆 HALL OF SMOKE — ALL-TIME BRISKET RANKINGS</div>
            </div>
            {leaderboard.length === 0
              ? <EmptyState icon="🥩" title="NO RATINGS YET" sub="Rate some brisket to build the leaderboard" />
              : leaderboard.map((s, idx) => {
                  const badge   = getBadge(s.avg);
                  const medals  = ["🥇", "🥈", "🥉"];
                  return (
                    <div key={s.id} className="card" style={{
                      background: idx === 0 ? "#2a1200" : "#1a0a00",
                      border: `3px solid ${idx === 0 ? "#C8860A" : "#3d1f00"}`,
                      padding: "16px 20px", marginBottom: 12,
                      display: "flex", alignItems: "center", gap: 16,
                      boxShadow: "4px 4px 0 #0a0400",
                      animation: `slideIn 0.4s ease both ${idx * 0.07}s`,
                    }}>
                      <div style={{ fontFamily: "'Impact', sans-serif", fontSize: idx < 3 ? 34 : 20, color: "#C8860A", width: 40, textAlign: "center" }}>
                        {idx < 3 ? medals[idx] : `#${idx + 1}`}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: "'Impact', sans-serif", fontSize: 15, color: "#C8860A", letterSpacing: 1 }}>{s.label} — {s.meal}</div>
                        <div style={{ color: "#6B4420", fontSize: 12, fontStyle: "italic" }}>{s.item_name}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                          <span style={{ background: badge.color, color: "#120800", fontFamily: "'Impact', sans-serif", fontSize: 9, letterSpacing: 2, padding: "2px 8px" }}>
                            {badge.emoji} {badge.label}
                          </span>
                          <span style={{ color: "#4a2e10", fontSize: 11 }}>{s.count} vote{s.count !== 1 ? "s" : ""}</span>
                        </div>
                      </div>
                      <div style={{ fontFamily: "'Impact', sans-serif", fontSize: 30, color: "#C8860A", textShadow: "2px 2px 0 #3d1f00" }}>
                        {s.avg.toFixed(1)}
                      </div>
                    </div>
                  );
                })
            }
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 44, color: "#2a1500", fontFamily: "'Impact', sans-serif", fontSize: 10, letterSpacing: 2 }}>
          BRISKET WATCH™ · OBERLIN · EST. 2026<br />
          <span style={{ fontSize: 9 }}>⚠ RATINGS ARE SHARED CAMPUS-WIDE · LEADERBOARD IS PERMANENT</span>
        </div>
      </div>
    </div>
  );
}
