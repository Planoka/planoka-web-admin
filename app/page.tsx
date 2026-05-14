"use client";
import { useState } from "react";
import {
  LayoutDashboard, Users, CreditCard, BarChart3, Settings,
  HelpCircle, LogOut, Search, Bell, Mail, Plus, ArrowUpRight,
  ChevronRight, Play, Pause, Square, UserPlus, Calendar,
  ShieldCheck, Image, Tag, ScrollText, SlidersHorizontal
} from "lucide-react";

const sidebar = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: Users,           label: "Utilisateurs", badge: "24" },
  { icon: CreditCard,      label: "Plans" },
  { icon: BarChart3,       label: "Analytics" },
  { icon: ShieldCheck,     label: "Admins" },
  { icon: ScrollText,      label: "Logs" },
  { icon: Image,           label: "Médias" },
  { icon: Tag,             label: "Catégories" },
  { icon: SlidersHorizontal, label: "Paramètres" },
  { icon: HelpCircle,      label: "Aide" },
  { icon: LogOut,          label: "Déconnexion" },
];

const stats = [
  { label: "Utilisateurs totaux", value: "3 842", trend: "+12%", trendUp: true,  accent: true  },
  { label: "Plans actifs",        value: "1 204", trend: "+5%",  trendUp: true,  accent: false },
  { label: "Plans expirés",       value: "318",   trend: "-3%",  trendUp: false, accent: false },
  { label: "En attente",          value: "47",    trend: "+2",   trendUp: true,  accent: false },
];

const barData = [14, 38, 74, 52, 28, 61, 19];
const barLabels = ["L", "M", "M", "J", "V", "S", "D"];

const recentUsers = [
  { name: "Sophie Martin",    task: "Abonnement Pro activé",       status: "Actif",      avatar: "SM" },
  { name: "Kévin Dubois",     task: "Plan Starter — renouvellement",status: "En cours",   avatar: "KD" },
  { name: "Amara Diallo",     task: "Vérification email en attente",status: "En attente", avatar: "AD" },
  { name: "Thomas Leroy",     task: "Compte suspendu signalé",      status: "Suspendu",   avatar: "TL" },
];

const recentPlans = [
  { name: "Plan Pro",         due: "Expire 30 nov.", color: "#16a34a" },
  { name: "Plan Starter",     due: "Expire 28 nov.", color: "#2563eb" },
  { name: "Plan Enterprise",  due: "Expire 5 déc.",  color: "#9333ea" },
  { name: "Plan Gratuit",     due: "Illimité",        color: "#64748b" },
  { name: "Plan Business",    due: "Expire 6 déc.",  color: "#ea580c" },
];

const statusColor = {
  "Actif":      { bg: "#dcfce7", text: "#15803d" },
  "En cours":   { bg: "#fef9c3", text: "#a16207" },
  "En attente": { bg: "#fef3c7", text: "#b45309" },
  "Suspendu":   { bg: "#fee2e2", text: "#b91c1c" },
};

const avatarColors = [
  "#166534","#1e40af","#6b21a8","#9f1239","#92400e",
  "#0f766e","#0369a1","#065f46","#7c3aed","#b45309",
];



export default function PlanokaDashboard() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [timerRunning, setTimerRunning] = useState(false);
  const [time, setTime] = useState("01:24:08");

  return (
    <div style={{
      display: "flex", height: "100vh", background: "#f4f6f3",
      fontFamily: "'DM Sans', 'Geist', system-ui, sans-serif",
      fontSize: 14, color: "#1a1a1a", overflow: "hidden",
    }}>

      {/* SIDEBAR */}
      <aside style={{
        width: 220, background: "#fff", borderRight: "1px solid #e8ece7",
        display: "flex", flexDirection: "column", padding: "24px 0",
        flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: "0 20px 28px", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "#14532d", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="#4ade80" strokeWidth="2"/>
              <circle cx="12" cy="12" r="4" fill="#4ade80"/>
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: "-0.5px" }}>Planoka</span>
        </div>

        <div style={{ padding: "0 12px 8px" }}>
          <p style={{ fontSize: 10, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 8px", marginBottom: 6 }}>Menu</p>
          {sidebar.slice(0, 9).map(({ icon: Icon, label, badge }) => (
            <button key={label} onClick={() => setActivePage(label)} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%",
              padding: "9px 10px", borderRadius: 9, border: "none", cursor: "pointer",
              background: activePage === label ? "#f0fdf4" : "transparent",
              color: activePage === label ? "#15803d" : "#374151",
              fontWeight: activePage === label ? 600 : 400,
              fontSize: 13, marginBottom: 2, transition: "all .15s",
            }}>
              <Icon size={16} strokeWidth={activePage === label ? 2.2 : 1.8} />
              <span style={{ flex: 1, textAlign: "left" }}>{label}</span>
              {badge && (
                <span style={{
                  background: "#15803d", color: "#fff", fontSize: 10,
                  borderRadius: 20, padding: "1px 7px", fontWeight: 600,
                }}>{badge}</span>
              )}
              {activePage === label && (
                <div style={{
                  width: 3, height: 20, borderRadius: 2,
                  background: "#15803d", marginLeft: 2,
                }}/>
              )}
            </button>
          ))}
        </div>

        <div style={{ padding: "0 12px", marginTop: "auto" }}>
          <p style={{ fontSize: 10, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 8px", marginBottom: 6 }}>Général</p>
          {sidebar.slice(9).map(({ icon: Icon, label }) => (
            <button key={label} onClick={() => setActivePage(label)} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%",
              padding: "9px 10px", borderRadius: 9, border: "none", cursor: "pointer",
              background: "transparent", color: "#6b7280",
              fontSize: 13, marginBottom: 2,
            }}>
              <Icon size={16} strokeWidth={1.8} />
              {label}
            </button>
          ))}
        </div>

        {/* Download card */}
        <div style={{
          margin: "16px 12px 0", borderRadius: 12, padding: "14px",
          background: "linear-gradient(135deg, #14532d 0%, #166534 100%)",
          color: "#fff",
        }}>
          <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Télécharger l'app</p>
          <p style={{ fontSize: 11, color: "#86efac", marginBottom: 10 }}>Accès mobile facile</p>
          <button style={{
            background: "#4ade80", color: "#14532d", border: "none",
            borderRadius: 7, padding: "6px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer",
          }}>Télécharger</button>
        </div>
      </aside>

      {/* MAIN */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* HEADER */}
        <header style={{
          background: "#fff", borderBottom: "1px solid #e8ece7",
          padding: "0 28px", height: 64, display: "flex",
          alignItems: "center", gap: 16, flexShrink: 0,
        }}>
          <div style={{
            flex: 1, maxWidth: 380, display: "flex", alignItems: "center", gap: 10,
            background: "#f4f6f3", borderRadius: 10, padding: "8px 14px",
            border: "1px solid #e2e8df",
          }}>
            <Search size={15} color="#9ca3af" />
            <input placeholder="Rechercher utilisateur, plan..." style={{
              border: "none", background: "transparent", outline: "none",
              fontSize: 13, color: "#374151", width: "100%",
            }} />
            <span style={{ fontSize: 11, color: "#9ca3af", background: "#e5e7eb", borderRadius: 5, padding: "2px 6px" }}>⌘ F</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
            {[Mail, Bell].map((Icon, i) => (
              <button key={i} style={{
                width: 38, height: 38, borderRadius: 10, border: "1px solid #e8ece7",
                background: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer",
              }}>
                <Icon size={16} color="#6b7280" />
              </button>
            ))}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 8 }}>
              <div style={{
                width: 36, height: 36, borderRadius: "50%",
                background: "#14532d", display: "flex", alignItems: "center",
                justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 700,
              }}>A</div>
              <div>
                <p style={{ fontWeight: 600, fontSize: 13, margin: 0 }}>Admin PLANOKA</p>
                <p style={{ fontSize: 11, color: "#9ca3af", margin: 0 }}>admin@planoka.com</p>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main style={{ flex: 1, overflow: "auto", padding: "28px" }}>

          {/* Page title */}
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24 }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.5px", margin: 0 }}>Dashboard</h1>
              <p style={{ color: "#6b7280", fontSize: 13, marginTop: 4 }}>Vue globale de la plateforme PLANOKA</p>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button style={{
                display: "flex", alignItems: "center", gap: 7,
                background: "#14532d", color: "#fff", border: "none",
                borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer",
              }}>
                <Plus size={15} /> Ajouter utilisateur
              </button>
              <button style={{
                display: "flex", alignItems: "center", gap: 7,
                background: "#fff", color: "#374151",
                border: "1px solid #e2e8df",
                borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 500, cursor: "pointer",
              }}>
                Exporter données
              </button>
            </div>
          </div>

          {/* STATS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
            {stats.map(({ label, value, trend, trendUp, accent }) => (
              <div key={label} style={{
                background: accent ? "#14532d" : "#fff",
                borderRadius: 14, padding: "20px",
                border: accent ? "none" : "1px solid #e8ece7",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <p style={{ fontSize: 12, color: accent ? "#86efac" : "#6b7280", margin: 0, fontWeight: 500 }}>{label}</p>
                  <div style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: accent ? "rgba(255,255,255,0.15)" : "#f4f6f3",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <ArrowUpRight size={14} color={accent ? "#fff" : "#6b7280"} />
                  </div>
                </div>
                <p style={{ fontSize: 30, fontWeight: 700, margin: "10px 0 8px", color: accent ? "#fff" : "#111827", letterSpacing: "-1px" }}>{value}</p>
                <span style={{
                  fontSize: 11, fontWeight: 600, borderRadius: 6, padding: "3px 8px",
                  background: accent ? "rgba(74,222,128,0.2)" : trendUp ? "#dcfce7" : "#fee2e2",
                  color: accent ? "#4ade80" : trendUp ? "#15803d" : "#b91c1c",
                }}>
                  {trend} ce mois
                </span>
              </div>
            ))}
          </div>

          {/* ROW 2 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 320px", gap: 14, marginBottom: 14 }}>

            {/* Analytics chart */}
            <div style={{ background: "#fff", borderRadius: 14, padding: "20px", border: "1px solid #e8ece7" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <p style={{ fontWeight: 600, fontSize: 14, margin: 0 }}>Analytics utilisateurs</p>
                <select style={{ fontSize: 12, border: "1px solid #e2e8df", borderRadius: 7, padding: "4px 8px", color: "#6b7280", background: "#fff" }}>
                  <option>Cette semaine</option>
                  <option>Ce mois</option>
                </select>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 100 }}>
                {barData.map((v, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    {i === 2 && <span style={{ fontSize: 10, color: "#15803d", fontWeight: 600 }}>{v}%</span>}
                    <div style={{
                      width: "100%", height: `${v}%`, borderRadius: "6px 6px 0 0",
                      background: i === 2 ? "#14532d" : i === 1 ? "#4ade80" : "#e8ece7",
                      minHeight: 8,
                    }} />
                    <span style={{ fontSize: 11, color: "#9ca3af" }}>{barLabels[i]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rappels / activité récente */}
            <div style={{ background: "#fff", borderRadius: 14, padding: "20px", border: "1px solid #e8ece7" }}>
              <p style={{ fontWeight: 600, fontSize: 14, margin: "0 0 16px" }}>Activité récente</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { text: "Nouvel utilisateur inscrit", time: "Il y a 2 min",  dot: "#15803d" },
                  { text: "Plan Pro activé",             time: "Il y a 14 min", dot: "#2563eb" },
                  { text: "Rapport mensuel généré",      time: "Il y a 1h",    dot: "#9333ea" },
                  { text: "Maintenance planifiée",       time: "Demain 02:00",  dot: "#ea580c" },
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: item.dot, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{item.text}</p>
                      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button style={{
                marginTop: 16, width: "100%", padding: "9px", borderRadius: 9,
                border: "1px solid #e2e8df", background: "#f4f6f3",
                fontSize: 12, fontWeight: 600, color: "#374151", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}>
                <Calendar size={13} /> Voir planning complet
              </button>
            </div>

            {/* Plans récents */}
            <div style={{ background: "#fff", borderRadius: 14, padding: "20px", border: "1px solid #e8ece7" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <p style={{ fontWeight: 600, fontSize: 14, margin: 0 }}>Plans</p>
                <button style={{
                  display: "flex", alignItems: "center", gap: 4, fontSize: 11,
                  border: "1px solid #e2e8df", borderRadius: 7, padding: "4px 9px",
                  background: "#fff", cursor: "pointer", color: "#374151",
                }}>
                  <Plus size={11} /> Nouveau
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {recentPlans.map(({ name, due, color }) => (
                  <div key={name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: 8,
                      background: color + "20", display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <CreditCard size={13} color={color} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 600 }}>{name}</p>
                      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{due}</p>
                    </div>
                    <ChevronRight size={13} color="#d1d5db" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ROW 3 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 14 }}>

            {/* Utilisateurs récents */}
            <div style={{ background: "#fff", borderRadius: 14, padding: "20px", border: "1px solid #e8ece7" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <p style={{ fontWeight: 600, fontSize: 14, margin: 0 }}>Utilisateurs récents</p>
                <button style={{
                  display: "flex", alignItems: "center", gap: 5, fontSize: 11,
                  border: "1px solid #e2e8df", borderRadius: 7, padding: "5px 10px",
                  background: "#fff", cursor: "pointer", color: "#374151",
                }}>
                  <UserPlus size={12} /> Ajouter
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {recentUsers.map(({ name, task, status, avatar }) => {
                  // const sc = statusColor[status] || { bg: "#f3f4f6", text: "#374151" };
                  return (
                    <div key={name} style={{
                      display: "flex", alignItems: "center", gap: 12,
                      padding: "10px 10px", borderRadius: 10,
                      transition: "background .15s", cursor: "pointer",
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f4f6f3"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <div style={{
                        width: 36, height: 36, borderRadius: "50%",
                        // background: getAvatarColor(avatar),
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#fff", fontSize: 12, fontWeight: 700, flexShrink: 0,
                      }}>{avatar}</div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>{name}</p>
                        <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{task}</p>
                      </div>
                      <span style={{
                        fontSize: 11, fontWeight: 600, borderRadius: 6, padding: "3px 9px",
                        // background: sc.bg, color: sc.text,
                      }}>{status}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Progress + Timer */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Progression globale */}
              <div style={{ background: "#fff", borderRadius: 14, padding: "20px", border: "1px solid #e8ece7" }}>
                <p style={{ fontWeight: 600, fontSize: 14, margin: "0 0 16px" }}>Progression plateforme</p>
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                  <svg width="100" height="100" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#e8ece7" strokeWidth="10"/>
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#14532d" strokeWidth="10"
                      strokeDasharray={`${2 * Math.PI * 40 * 0.67} ${2 * Math.PI * 40 * 0.33}`}
                      strokeLinecap="round" transform="rotate(-90 50 50)"/>
                    <text x="50" y="46" textAnchor="middle" fontSize="18" fontWeight="700" fill="#111827">67%</text>
                    <text x="50" y="60" textAnchor="middle" fontSize="9" fill="#9ca3af">objectif mois</text>
                  </svg>
                </div>
                <div style={{ display: "flex", justifyContent: "center", gap: 16, fontSize: 11 }}>
                  {[
                    { label: "Actifs",     color: "#14532d" },
                    { label: "En cours",   color: "#4ade80" },
                    { label: "En attente", color: "#e8ece7" },
                  ].map(({ label, color }) => (
                    <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
                      <span style={{ color: "#6b7280" }}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timer */}
              <div style={{
                borderRadius: 14, padding: "20px",
                background: "#14532d",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
              }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: "#86efac", margin: 0 }}>Temps de session</p>
                <p style={{ fontSize: 30, fontWeight: 700, color: "#fff", margin: 0, letterSpacing: "-1px", fontVariantNumeric: "tabular-nums" }}>{time}</p>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={() => setTimerRunning(!timerRunning)}
                    style={{
                      width: 38, height: 38, borderRadius: "50%",
                      background: "rgba(255,255,255,0.15)", border: "none",
                      display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                    }}>
                    {timerRunning ? <Pause size={16} color="#fff" /> : <Play size={16} color="#fff" />}
                  </button>
                  <button
                    onClick={() => { setTimerRunning(false); setTime("00:00:00"); }}
                    style={{
                      width: 38, height: 38, borderRadius: "50%",
                      background: "#ef4444", border: "none",
                      display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                    }}>
                    <Square size={14} color="#fff" />
                  </button>
                </div>
              </div>

            </div>
          </div>

        </main>
      </div>
    </div>
  );
}