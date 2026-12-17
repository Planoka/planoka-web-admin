"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Flag,
  MapPin,
  ShieldAlert,
  Users,
  Zap,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useActiveSessions, useAdminPlans, useDailySessions, useGeoSessions, usePlanCounts, useReports, useStats, useUsers } from "@/hooks/use-api";
import { Badge, Card, DataState, PageHeader, StatCard, Table, Td, Th } from "@/components/admin/ui";
import { fmtDate, statusTone } from "@/lib/format";
import { normalizeActiveSessions, normalizeDailySessions, normalizeGeoSessions, padDailySessions7Days } from "@/lib/api/statistics";

const numberFormat = new Intl.NumberFormat("fr-FR");
const STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  ACTIVE: "Actif",
  REJECTED: "Rejeté",
  ARCHIVED: "Archivé",
  RESOLVED: "Résolu",
  DISMISSED: "Écarté",
};
const formatStatus = (value: string) => STATUS_LABELS[value] ?? value;

export default function DashboardPage() {
  const today = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const { stats } = useStats();
  const users = useUsers(1);
  const plans = useAdminPlans(1, "PENDING");
  const planCounts = usePlanCounts();
  const reports = useReports();
  const daily = useDailySessions();
  const geo = useGeoSessions();
  const active = useActiveSessions();

  const sessions = useMemo(() => padDailySessions7Days(normalizeDailySessions(daily.data)), [daily.data]);
  const cities = useMemo(() => normalizeGeoSessions(geo.data), [geo.data]);
  const activeUsers = useMemo(() => normalizeActiveSessions(active.data), [active.data]);
  const pendingPlans = plans.data?.data ?? [];
  const pendingReports = (reports.data?.data ?? []).filter((report) => report.statut === "PENDING");
  const sessionsToday = daily.isLoading || daily.error
    ? undefined
    : sessions.find((item) => item.date.slice(0, 10) === new Date().toISOString().slice(0, 10))?.sessions ?? 0;
  const averageSessions = sessions.length
    ? Math.round(sessions.reduce((total, item) => total + item.sessions, 0) / sessions.length)
    : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tableau de bord"
        subtitle={`${today} • Activité en direct de la communauté Planoka`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/reports" className="inline-flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-xs font-medium transition-colors hover:bg-surface-muted"><Flag size={16} />Voir les signalements</Link>
            <Link href="/users" className="inline-flex h-9 items-center gap-2 rounded-md bg-brand px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover"><Users size={16} />Gérer les utilisateurs</Link>
          </div>
        }
      />

      <section aria-label="Indicateurs clés" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={Users} label="Total utilisateurs" value={stats.totalUsers ?? users.data?.total} />
        <StatCard icon={Zap} label="Total boosts" value={stats.totalBoosts} />
        <StatCard icon={CalendarDays} label="Total plans" value={stats.totalPlans ?? Object.values(planCounts.data ?? {}).reduce((sum, count) => sum + count, 0)} />
        <StatCard icon={ShieldAlert} label="Plans en attente" value={planCounts.data?.PENDING} />
        <StatCard icon={Flag} label="Signalements" value={stats.totalReports ?? reports.data?.total} />
        <StatCard icon={Zap} label="Utilisateurs actifs aujourd’hui" value={sessionsToday} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
        <Card>
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Utilisateurs actifs par jour</h2>
              <p className="mt-1 text-xs text-ink/55">
                {averageSessions === undefined ? "Activité de la communauté" : `Moyenne de ${numberFormat.format(averageSessions)} utilisateurs actifs / jour sur la période`}
              </p>
            </div>
            <span className="rounded border border-line px-2.5 py-1 text-xs text-ink/55">7 derniers jours</span>
          </div>
          <DataState isLoading={daily.isLoading} error={daily.error} isEmpty={!sessions.length}>
            <div className="h-[240px] w-full sm:h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sessions} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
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
            <p className="mt-1 text-xs text-ink/55">Utilisateurs par ville</p>
          </div>
          <DataState isLoading={geo.isLoading} error={geo.error} isEmpty={!cities.length}>
            <ul className="space-y-4">
              {cities.map((city) => {
                const percent = city.percent ?? Math.round((city.sessions / Math.max(cities.reduce((sum, item) => sum + item.sessions, 0), 1)) * 100);
                return (
                  <li key={city.city}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2"><MapPin size={15} className="text-ink/45" />{city.city}</span>
                      <span className="tabular-nums text-ink/60">{percent}%</span>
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

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div><h2 className="text-base font-semibold">Plans à modérer</h2><p className="mt-1 text-xs text-ink/55">{pendingPlans.length} en attente de validation</p></div>
            <Link href="/plans" className="text-xs font-medium text-brand-dark hover:underline">Tout voir</Link>
          </div>
          <DataState isLoading={plans.isLoading} error={plans.error} isEmpty={!pendingPlans.length}>
            <Table>
              <thead><tr><Th>Plan</Th><Th>Auteur</Th><Th>Ville</Th><Th>Statut</Th></tr></thead>
              <tbody>{pendingPlans.slice(0, 4).map((plan) => (
                <tr key={plan.id}><Td className="font-medium">{plan.titre}</Td><Td>{plan.user?.nom ?? "—"}</Td><Td>{plan.ville || "—"}</Td><Td><Badge tone={statusTone(plan.status)}>{formatStatus(plan.status)}</Badge></Td></tr>
              ))}</tbody>
            </Table>
          </DataState>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div><h2 className="text-base font-semibold">Signalements récents</h2><p className="mt-1 text-xs text-ink/55">{pendingReports.length} en attente</p></div>
            <Link href="/reports" className="text-xs font-medium text-brand-dark hover:underline">Tout voir</Link>
          </div>
          <DataState isLoading={reports.isLoading} error={reports.error} isEmpty={!pendingReports.length}>
            <Table>
              <thead><tr><Th>Cible &amp; motif</Th><Th>Statut</Th><Th>Créé le</Th></tr></thead>
              <tbody>{pendingReports.slice(0, 4).map((report) => (
                <tr key={report.id}><Td><p className="font-medium">{report.raison}</p><p className="mt-0.5 text-xs text-ink/55">{report.plan?.titre ?? "Plan"}</p></Td><Td><Badge tone={statusTone(report.statut)}>{formatStatus(report.statut)}</Badge></Td><Td>{fmtDate(report.createdAt)}</Td></tr>
              ))}</tbody>
            </Table>
          </DataState>
        </Card>
      </section>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div><h2 className="text-base font-semibold">Utilisateurs actifs</h2><p className="mt-1 text-xs text-ink/55">Activité récente sur Planoka</p></div>
          <ArrowUpRight size={17} className="text-success" />
        </div>
        <DataState isLoading={active.isLoading} error={active.error} isEmpty={!activeUsers.length}>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {activeUsers.slice(0, 8).map((user, index) => (
              <div key={`${user.name}-${index}`} className="flex items-center gap-3 rounded-md border border-line p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-semibold text-brand-dark">{user.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs text-ink/55">Actif au cours des 10 dernières minutes</p></div>
                <ArrowDownRight size={15} className="text-ink/35" />
              </div>
            ))}
          </div>
        </DataState>
      </Card>
    </div>
  );
}
