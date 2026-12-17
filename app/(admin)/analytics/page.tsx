"use client";

import { useMemo } from "react";
import { Activity, Clapperboard, Download, MapPin, Timer, Users } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useActiveSessions, useDailySessions, useGeoSessions, useReelStats, useStats } from "@/hooks/use-api";
import { Avatar, Card, DataState, PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { normalizeActiveSessions, normalizeDailySessions, normalizeGeoSessions, padDailySessions7Days } from "@/lib/api/statistics";

const formatNumber = new Intl.NumberFormat("fr-FR");

export default function AnalyticsPage() {
  const period = 7;
  const { stats } = useStats();
  const dailyQuery = useDailySessions();
  const geoQuery = useGeoSessions();
  const activeQuery = useActiveSessions();
  const reelStatsQuery = useReelStats();
  const daily = useMemo(() => normalizeDailySessions(dailyQuery.data), [dailyQuery.data]);
  const geo = useMemo(() => normalizeGeoSessions(geoQuery.data), [geoQuery.data]);
  const active = useMemo(() => normalizeActiveSessions(activeQuery.data), [activeQuery.data]);
  const periodData = useMemo(() => padDailySessions7Days(daily), [daily]);
  const sessionTotal = periodData.reduce((total, item) => total + item.sessions, 0);
  const avgDurationSec = stats.avgWatchMs !== undefined ? Math.round(stats.avgWatchMs / 1000) : undefined;

  const exportCsv = () => {
    const rows = [
      ["Date", "Utilisateurs actifs"],
      ...periodData.map((item) => [item.date, String(item.sessions)]),
    ];
    const csv = rows.map((row) => row.map((field) => `"${field.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `planoka-utilisateurs-actifs-${period}j.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        title="Statistiques & activité"
        subtitle="Analyse des utilisateurs actifs, des connexions journalières et de leur répartition géographique."
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exportCsv} disabled={!periodData.length}
              className="inline-flex min-h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-xs font-medium transition-colors hover:bg-surface-muted disabled:opacity-50">
              <Download size={16} />Exporter CSV
            </button>
          </div>
        }
      />

      <section aria-label="Indicateurs de sessions" className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric icon={Activity} label={`Utilisateurs actifs/jour cumulés (${period}j)`} value={sessionTotal} />
        <Metric icon={Users} label="Utilisateurs actifs (10 min)" value={active.length} />
        <Metric icon={Timer} label="Durée moyenne (Reels)" value={avgDurationSec} suffix={avgDurationSec !== undefined ? `${avgDurationSec} s` : "—"} />
        <Metric icon={Activity} label="Taux de rétention (7j)" value={stats.retentionRate} suffix={stats.retentionRate !== undefined ? `${stats.retentionRate} %` : "—"} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
        <Card>
          <div className="mb-4">
            <h2 className="text-base font-semibold">Utilisateurs actifs par jour</h2>
            <p className="mt-1 text-xs text-ink/55">Période fournie par l’API • {period} derniers jours</p>
          </div>
          <DataState isLoading={dailyQuery.isLoading} error={dailyQuery.error} isEmpty={!periodData.length}>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={periodData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={25} />
                  <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--surface)", borderColor: "var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="sessions" name="Utilisateurs actifs" stroke="var(--brand)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--brand)" }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </DataState>
        </Card>

        <Card>
          <div className="mb-4">
            <h2 className="text-base font-semibold">Répartition géographique</h2>
            <p className="mt-1 text-xs text-ink/55">Utilisateurs par ville (classement global)</p>
          </div>
          <DataState isLoading={geoQuery.isLoading} error={geoQuery.error} isEmpty={!geo.length}>
            <ul className="space-y-4">
              {geo.map((city) => {
                const percent = city.percent ?? Math.round((city.sessions / Math.max(geo.reduce((sum, item) => sum + item.sessions, 0), 1)) * 100);
                return (
                  <li key={city.city}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2"><MapPin size={15} className="text-ink/45" />{city.city}</span>
                      <span className="text-xs tabular-nums text-ink/60">{formatNumber.format(city.sessions)} ({percent}%)</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(percent, 100)}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </DataState>
        </Card>
      </section>

      <Card className="mt-4">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clapperboard size={18} className="text-brand-dark" />
            <div>
              <h2 className="text-base font-semibold">Reels &amp; Traitement vidéo</h2>
              <p className="text-xs text-ink/55">Éligibilité et statut d’encodage des médias Reels</p>
            </div>
          </div>
          <span className="rounded-full bg-primary-container px-3 py-1 text-xs font-semibold tabular-nums text-brand-dark">
            {reelStatsQuery.data?.eligible ?? 0} éligible(s)
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-line bg-surface-subtle p-3">
            <p className="mb-2 text-xs font-semibold text-ink/60">Par format Reel</p>
            <div className="flex flex-wrap gap-2">
              {(reelStatsQuery.data?.byFormat ?? []).map((entry) => (
                <span key={entry.format} className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium tabular-nums">
                  {entry.format} : {entry.count}
                </span>
              ))}
              {(!reelStatsQuery.data?.byFormat?.length) && <span className="text-xs text-ink/50">Aucune donnée</span>}
            </div>
          </div>
          <div className="rounded-lg border border-line bg-surface-subtle p-3">
            <p className="mb-2 text-xs font-semibold text-ink/60">Traitement vidéo</p>
            <div className="flex flex-wrap gap-2">
              {(reelStatsQuery.data?.videoProcessing ?? []).map((entry) => (
                <span key={entry.status} className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium tabular-nums">
                  {entry.status} : {entry.count}
                </span>
              ))}
              {(!reelStatsQuery.data?.videoProcessing?.length) && <span className="text-xs text-ink/50">Aucune vidéo en attente</span>}
            </div>
          </div>
        </div>
      </Card>

      <Card className="mt-4">
        <div className="mb-4 flex items-center justify-between">
          <div><h2 className="text-base font-semibold">Utilisateurs récemment actifs</h2><p className="mt-1 text-xs text-ink/55">{active.length} utilisateurs retournés par l’API</p></div>
          <span className="inline-flex items-center gap-2 rounded-full bg-success-container px-2.5 py-1 text-xs text-success"><span className="size-1.5 rounded-full bg-success" />En direct</span>
        </div>
        <DataState isLoading={activeQuery.isLoading} error={activeQuery.error} isEmpty={!active.length}>
          <div className="hidden md:block">
            <Table>
              <thead><tr><Th>Utilisateur</Th><Th>État</Th></tr></thead>
              <tbody>{active.map((user, index) => (
                <tr key={`${user.name}-${index}`}>
                  <Td><div className="flex items-center gap-3"><Avatar nom={user.name} url={user.avatarUrl || undefined} /><span className="font-medium">{user.name}</span></div></Td>
                  <Td><span className="rounded-full bg-success-container px-2 py-1 text-xs text-success">Actif · 10 min</span></Td>
                </tr>
              ))}</tbody>
            </Table>
          </div>
          <div className="space-y-2 md:hidden">
            {active.map((user, index) => (
              <div key={`${user.name}-${index}`} className="flex items-center gap-3 rounded-md border border-line p-3">
                <Avatar nom={user.name} url={user.avatarUrl || undefined} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs text-ink/55">Actif au cours des 10 dernières minutes</p></div>
              </div>
            ))}
          </div>
        </DataState>
      </Card>
    </>
  );
}

function Metric({ icon: Icon, label, value, suffix }: {
  icon: typeof Activity;
  label: string;
  value?: number;
  suffix?: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-2"><p className="text-xs text-ink/55">{label}</p><Icon size={16} className="text-ink/50" /></div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">{suffix ?? (value === undefined ? "—" : formatNumber.format(value))}</p>
    </Card>
  );
}
