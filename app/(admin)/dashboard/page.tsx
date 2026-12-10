"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck, CalendarX, ShieldAlert, Users } from "lucide-react";
import { usePlans, useReports, useStats, useUsers } from "@/hooks/use-api";
import { Badge, Card, DataState, StatCard, Table, Td, Th } from "@/components/admin/ui";
import { Pako } from "@/components/admin/mascot";
import { fmtDate, statusTone } from "@/lib/format";
import { getClaims } from "@/lib/session";

export default function DashboardPage() {
  const { stats, data: raw, error: statsError } = useStats();
  const usersQ = useUsers(1);
  const plans = usePlans(1);
  const reports = useReports();

  // Prénom de l'admin connecté (lu dans le token)
  const [prenom, setPrenom] = useState("");
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPrenom(getClaims()?.nom.split(" ")[0] ?? ""));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Si la route de stats n'a pas le total d'utilisateurs, on le prend dans la liste des utilisateurs
  const totalUsers = stats.totalUsers ?? usersQ.data?.total;
  const pendingReports = reports.data?.data.filter((report) => report.statut === "EN_ATTENTE") ?? [];
  const pending = stats.pendingReports ?? (reports.data ? pendingReports.length : undefined);
  const statsUnrecognized = raw !== undefined && Object.values(stats).every((v) => v === undefined);

  const heure = new Date().getHours();
  const salut = heure < 18 ? "Bonjour" : "Bonsoir";

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Bannière d'accueil avec Pako */}
      <section className="relative animate-fade-up overflow-hidden rounded-3xl bg-gradient-to-br from-brand via-[#f57f3a] to-[#ff9a52] p-6 text-white shadow-lg shadow-brand/25 sm:p-8">
        <span className="pointer-events-none absolute -right-10 -top-10 size-48 animate-blob rounded-full bg-white/15" />
        <span className="pointer-events-none absolute -bottom-16 left-1/3 size-40 animate-blob rounded-full bg-white/10 [animation-delay:-6s]" />
        <div className="relative max-w-[62%] sm:max-w-[70%]">
          <p className="text-sm font-semibold text-white/85">{salut}{prenom ? `, ${prenom}` : ""} 👋</p>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">Tout Planoka, en un coup d&apos;œil</h1>
          <p className="mt-2 text-sm text-white/90">
            {pending === undefined ? "Voici l'activité de la plateforme."
              : pending > 0 ? `${pending} signalement${pending > 1 ? "s attendent" : " attend"} ta modération.`
              : "Aucun signalement en attente : tout est calme ! 🎉"}
          </p>
          <Link href="/reports"
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-brand-dark shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:scale-95">
            Voir les signalements <ArrowRight size={16} />
          </Link>
        </div>
        <Pako className="absolute -bottom-2 right-2 w-28 sm:right-8 sm:w-44 lg:w-52" />
      </section>

      {/* Les 4 compteurs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard accent icon={Users} label="Utilisateurs" value={totalUsers} delay={0} />
        <StatCard icon={CalendarCheck} label="Plans actifs" value={stats.activePlans} delay={80} />
        <StatCard icon={CalendarX} label="Plans expirés" value={stats.expiredPlans} delay={160} />
        <StatCard icon={ShieldAlert} label="Signalements en attente" value={pending} delay={240} />
      </div>

      {/* Aide au diagnostic si la route de stats répond avec d'autres noms de champs */}
      {(statsError || statsUnrecognized) && (
        <Card className="border-amber-200 bg-amber-50 text-xs text-amber-900">
          {statsError ? <>Stats indisponibles : {statsError.message}</> : (
            <>
              <p className="font-semibold">La route des stats répond, mais je ne reconnais pas ses champs.</p>
              <details className="mt-1"><summary className="cursor-pointer">Voir la réponse</summary>
                <pre className="mt-2 overflow-x-auto rounded-lg bg-white p-2">{JSON.stringify(raw, null, 2).slice(0, 800)}</pre>
              </details>
            </>
          )}
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <p className="font-bold">Derniers plans</p>
            <Link href="/plans" className="text-xs font-semibold text-brand hover:underline">Tout voir</Link>
          </div>
          <DataState isLoading={plans.isLoading} error={plans.error} isEmpty={!plans.data?.data.length}>
            <Table>
              <thead><tr><Th>Titre</Th><Th>Ville</Th><Th>Statut</Th></tr></thead>
              <tbody>{plans.data?.data.slice(0, 6).map((p) => (
                <tr key={p.id}><Td className="font-semibold">{p.titre}</Td><Td>{p.ville}</Td>
                  <Td><Badge tone={statusTone(p.status)}>{p.status}</Badge></Td></tr>
              ))}</tbody>
            </Table>
          </DataState>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <p className="font-bold">Signalements à traiter</p>
            <Link href="/reports" className="text-xs font-semibold text-brand hover:underline">Tout voir</Link>
          </div>
          <DataState isLoading={reports.isLoading} error={reports.error} isEmpty={!pendingReports.length}>
            <Table>
              <thead><tr><Th>Plan</Th><Th>Raison</Th><Th>Date</Th></tr></thead>
              <tbody>              {pendingReports.slice(0, 6).map((r) => (
                <tr key={r.id}><Td className="font-semibold">{r.plan?.titre ?? (r.planId ? r.planId.slice(0, 8) : "Plan inconnu")}</Td><Td>{r.raison}</Td><Td>{fmtDate(r.createdAt)}</Td></tr>
              ))}</tbody>
            </Table>
          </DataState>
        </Card>
      </div>
    </div>
  );
}
