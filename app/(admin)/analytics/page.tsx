"use client";

import { useMemo, useState } from "react";
import { CalendarDays, MapPin, ShieldAlert, UserPlus, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAnalyticsPlans, useAnalyticsReports, useAnalyticsUsers, useStats } from "@/hooks/use-api";
import { Card, DataState, PageHeader, StatCard } from "@/components/admin/ui";

const PERIODS = [
  { value: 7, label: "7 jours" },
  { value: 30, label: "30 jours" },
  { value: 90, label: "90 jours" },
] as const;

const PLAN_COLORS: Record<string, string> = {
  ACTIF: "#22c55e",
  EXPIRE: "#94a3b8",
  EN_ATTENTE: "#f59e0b",
  SUPPRIME: "#ef4444",
};

const REPORT_COLORS: Record<string, string> = {
  EN_ATTENTE: "#f59e0b",
  TRAITE: "#22c55e",
  REJETE: "#ef4444",
};

function toDay(date: string) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function shortDay(date: Date) {
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function countByStatus<T extends string>(values: T[]) {
  return values.reduce<Record<string, number>>((counts, value) => {
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {});
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState(30);
  const users = useAnalyticsUsers();
  const plans = useAnalyticsPlans();
  const reports = useAnalyticsReports();
  const { stats } = useStats();

  const isLoading = users.isLoading || plans.isLoading || reports.isLoading;
  const error = users.error ?? plans.error ?? reports.error;

  const analytics = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (period - 1));

    const trend = [];
    for (let i = 0; i < period; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = dateKey(date);
      trend.push({ date: shortDay(date), key, users: 0, plans: 0 });
    }

    const trendByKey = new Map(trend.map((item) => [item.key, item]));
    for (const user of users.data?.data ?? []) {
      const date = toDay(user.createdAt);
      if (!date) continue;
      const item = trendByKey.get(dateKey(date));
      if (item) item.users += 1;
    }
    for (const plan of plans.data?.data ?? []) {
      const date = toDay(plan.createdAt);
      if (!date) continue;
      const item = trendByKey.get(dateKey(date));
      if (item) item.plans += 1;
    }

    const planCounts = countByStatus((plans.data?.data ?? []).map((plan) => plan.status));
    const planStatus = Object.entries(planCounts).map(([name, value]) => ({
      name,
      value,
      color: PLAN_COLORS[name] ?? "#fb923c",
    }));

    const reportCounts = countByStatus((reports.data?.data ?? []).map((report) => report.statut));
    const reportStatus = Object.entries(reportCounts).map(([name, value]) => ({
      name,
      value,
      color: REPORT_COLORS[name] ?? "#fb923c",
    }));

    const cityCounts = (plans.data?.data ?? []).reduce<Record<string, number>>((counts, plan) => {
      const city = plan.ville?.trim();
      if (city) counts[city] = (counts[city] ?? 0) + 1;
      return counts;
    }, {});
    const topCities = Object.entries(cityCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    const periodUsers = trend.reduce((sum, item) => sum + item.users, 0);
    const periodPlans = trend.reduce((sum, item) => sum + item.plans, 0);

    return { trend, planStatus, reportStatus, topCities, periodUsers, periodPlans };
  }, [period, users.data, plans.data, reports.data]);

  return (
    <>
      <PageHeader
        title="Analytics"
        subtitle="Tendances d’inscription, de publication et activité de modération"
        action={
          <select
            value={period}
            onChange={(event) => setPeriod(Number(event.target.value))}
            className="h-10 rounded-xl border border-line bg-white px-3 text-sm font-semibold outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
            aria-label="Période d’analyse"
          >
            {PERIODS.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard accent icon={Users} label="Utilisateurs" value={stats.totalUsers ?? users.data?.total} delay={0} />
        <StatCard icon={UserPlus} label={`Inscriptions / ${period} jours`} value={analytics.periodUsers} delay={80} />
        <StatCard icon={CalendarDays} label={`Plans publiés / ${period} jours`} value={analytics.periodPlans} delay={160} />
        <StatCard icon={ShieldAlert} label="Signalements en attente" value={stats.pendingReports} delay={240} />
      </div>

      <DataState isLoading={isLoading} error={error} isEmpty={!users.data && !plans.data && !reports.data}>
        <div className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
          <Card>
            <div className="mb-5">
              <p className="font-bold">Croissance sur {period} jours</p>
              <p className="mt-1 text-xs text-ink/50">Inscriptions et plans créés par jour</p>
            </div>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.trend} margin={{ top: 5, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#f3e5d8" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: "#8a745f", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={20} />
                  <YAxis allowDecimals={false} tick={{ fill: "#8a745f", fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid #f3e5d8", fontSize: 12 }}
                    labelStyle={{ fontWeight: 700, color: "#2a1b12" }}
                  />
                  <Line type="monotone" dataKey="users" name="Inscriptions" stroke="#f26b1d" strokeWidth={3} dot={false} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="plans" name="Plans" stroke="#2563eb" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <div className="mb-3">
              <p className="font-bold">Répartition des plans</p>
              <p className="mt-1 text-xs text-ink/50">Statut des plans chargés</p>
            </div>
            <div className="h-[225px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={analytics.planStatus} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3}>
                    {analytics.planStatus.map((item) => <Cell key={item.name} fill={item.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #f3e5d8", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {analytics.planStatus.map((item) => (
                <div key={item.name} className="flex items-center gap-2 text-xs text-ink/65">
                  <span className="size-2.5 rounded-full" style={{ background: item.color }} />
                  <span className="truncate">{item.name}</span>
                  <strong className="ml-auto text-ink">{item.value}</strong>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="font-bold">Top villes</p>
                <p className="mt-1 text-xs text-ink/50">Plans publiés par ville</p>
              </div>
              <MapPin className="size-5 text-brand" />
            </div>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.topCities} layout="vertical" margin={{ top: 0, right: 12, left: 12, bottom: 0 }}>
                  <CartesianGrid stroke="#f3e5d8" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: "#8a745f", fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" width={75} tick={{ fill: "#5f4c3b", fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: "#fff1e6" }} contentStyle={{ borderRadius: 12, border: "1px solid #f3e5d8", fontSize: 12 }} />
                  <Bar dataKey="value" name="Plans" fill="#f26b1d" radius={[0, 8, 8, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <div className="mb-3">
              <p className="font-bold">Signalements</p>
              <p className="mt-1 text-xs text-ink/50">État actuel des signalements chargés</p>
            </div>
            <div className="h-[215px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={analytics.reportStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={3}>
                    {analytics.reportStatus.map((item) => <Cell key={item.name} fill={item.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #f3e5d8", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {analytics.reportStatus.map((item) => (
                <div key={item.name} className="flex items-center gap-2 text-xs text-ink/65">
                  <span className="size-2.5 rounded-full" style={{ background: item.color }} />
                  <span className="truncate">{item.name}</span>
                  <strong className="ml-auto text-ink">{item.value}</strong>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </DataState>
    </>
  );
}
