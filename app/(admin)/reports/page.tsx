"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, Eye, Filter, RefreshCw, X } from "lucide-react";
import { actions, useReports } from "@/hooks/use-api";
import { Badge, Card, DataState, Modal, PageHeader, Pagination, Table, Td, Th } from "@/components/admin/ui";
import { Button } from "@/components/admin/button";
import { fmtDate, safe, statusTone } from "@/lib/format";
import type { Report } from "@/types/planoka";

const statuses = [
  { value: "", label: "Tous" },
  { value: "PENDING", label: "En attente" },
  { value: "RESOLVED", label: "Résolus" },
  { value: "DISMISSED", label: "Écartés" },
] as const;

const REPORT_STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  RESOLVED: "Résolu",
  DISMISSED: "Écarté",
};
const formatReportStatus = (statut: string) => REPORT_STATUS_LABELS[statut] ?? statut;

export default function ReportsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [reason, setReason] = useState("");
  const [selected, setSelected] = useState<Report | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { data, error, isLoading, isValidating, mutate } = useReports();

  const handleReportAction = (report: Report, nextStatus: "RESOLVED" | "DISMISSED", rejectPlan = false) =>
    void safe(async () => {
      setIsSaving(true);
      try {
        await actions.updateReport(report.id, { status: nextStatus, rejectPlan });
        await mutate();
        setSelected(null);
      } finally {
        setIsSaving(false);
      }
    }, undefined, rejectPlan ? "Signalement résolu et plan rejeté." : "Signalement mis à jour.");
  const reports = useMemo(() => data?.data ?? [], [data?.data]);
  const counts = {
    PENDING: reports.filter((report) => report.statut === "PENDING").length,
    RESOLVED: reports.filter((report) => report.statut === "RESOLVED").length,
    DISMISSED: reports.filter((report) => report.statut === "DISMISSED").length,
  };
  const reasons = Array.from(new Set(reports.map((report) => report.raison).filter(Boolean)));
  const filtered = useMemo(() => reports.filter((report) =>
    (!status || report.statut === status) && (!reason || report.raison === reason)), [reports, status, reason]);
  const rows = filtered.slice((page - 1) * 10, page * 10);

  return (
    <>
      <PageHeader
        title="Signalements"
        subtitle="Consultez et filtrez les signalements de la communauté."
        action={
          <Button variant="outline" onClick={() => void mutate()} disabled={isValidating}>
            <RefreshCw className={isValidating ? "animate-spin" : ""} />Actualiser
          </Button>
        }
      />
      <section aria-label="Résumé des signalements" className="mb-5 grid grid-cols-3 gap-3">
        {statuses.slice(1).map(({ value, label }) => {
          const count = counts[value as keyof typeof counts];
          return (
            <button type="button" key={value} onClick={() => { setStatus(status === value ? "" : value); setPage(1); }}
              className={`rounded-lg border p-3 text-left transition-colors ${status === value ? "border-brand bg-primary-container" : "border-line bg-surface hover:bg-surface-subtle"}`}>
              <span className="block text-xs text-ink/60">{label}</span><span className="mt-1 block text-xl font-semibold tabular-nums">{count}</span>
            </button>
          );
        })}
      </section>

      <Card className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            {status && (
              <Button size="sm" variant="outline" onClick={() => { setStatus(""); setPage(1); }}>
                Afficher tous ({reports.length})
              </Button>
            )}
          </div>
          <label className="flex h-10 items-center gap-2 rounded-md border border-line bg-surface-subtle px-3">
            <Filter size={15} className="text-ink/45" />
            <select aria-label="Filtrer par motif" value={reason} onChange={(event) => { setReason(event.target.value); setPage(1); }}
              className="min-w-0 bg-transparent text-sm outline-none">
              <option value="">Motif : Tous</option>{reasons.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </div>

        <DataState isLoading={isLoading} error={error} isEmpty={false}>
          {!rows.length ? <p className="py-10 text-center text-sm text-ink/55">Aucun signalement pour ces filtres.</p> : (
            <>
              <div className="hidden md:block">
                <Table>
                  <thead><tr><Th>Cible &amp; motif</Th><Th>Type</Th><Th>Statut</Th><Th>Date</Th><Th /></tr></thead>
                  <tbody>{rows.map((report) => (
                    <tr key={report.id}>
                      <Td><button type="button" className="text-left" onClick={() => setSelected(report)}><span className="block font-medium">{report.raison} • {report.plan?.titre ?? "Plan"}</span><span className="mt-0.5 block text-xs text-ink/55">Par {report.user?.nom ?? "Utilisateur"} • {fmtDate(report.createdAt)}</span></button></Td>
                      <Td>Plan</Td><Td><Badge tone={statusTone(report.statut)}>{formatReportStatus(report.statut)}</Badge></Td><Td>{fmtDate(report.createdAt)}</Td>
                      <Td><Button size="sm" variant="outline" onClick={() => setSelected(report)}><Eye />Examiner</Button></Td>
                    </tr>
                  ))}</tbody>
                </Table>
              </div>
              <div className="space-y-3 md:hidden">
                {rows.map((report) => (
                  <article key={report.id} className="rounded-lg border border-line bg-surface p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div><p className="text-sm font-semibold">{report.raison}</p><p className="mt-1 text-xs text-ink/55">{report.plan?.titre ?? "Plan"} · Signalé par {report.user?.nom ?? "Utilisateur"}</p></div>
                      <Badge tone={statusTone(report.statut)}>{formatReportStatus(report.statut)}</Badge>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                      <span className="text-xs text-ink/55">{fmtDate(report.createdAt)}</span>
                      <Button size="sm" variant="outline" onClick={() => setSelected(report)}><Eye />Examiner</Button>
                    </div>
                  </article>
                ))}
              </div>
              <Pagination page={page} total={filtered.length} limit={10} onChange={setPage} />
            </>
          )}
        </DataState>
      </Card>

      {selected && (
        <Modal title="Détail du signalement" onClose={() => setSelected(null)}>
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-md bg-warning-container p-3 text-sm text-ink">
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-warning" />
              <div><p className="font-semibold">{selected.raison}</p><p className="mt-1 text-xs text-ink/65">{formatReportStatus(selected.statut)} · {fmtDate(selected.createdAt)}</p></div>
            </div>
            <p className="text-sm leading-6 text-ink/75">{selected.description || "Aucun détail fourni."}</p>
            <div className="rounded-md border border-line p-3">
              <p className="text-xs text-ink/55">Élément signalé</p>
              <p className="mt-1 text-sm font-medium">{selected.plan?.titre ?? "Plan"}</p>
              <p className="mt-1 text-xs text-ink/55">Signalé par {selected.user?.nom ?? "Utilisateur"}</p>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              {selected.statut !== "DISMISSED" && (
                <Button variant="outline" disabled={isSaving} onClick={() => handleReportAction(selected, "DISMISSED")}>
                  <X size={16} />Écarter
                </Button>
              )}
              {selected.statut !== "RESOLVED" && (
                <Button variant="outline" disabled={isSaving} onClick={() => handleReportAction(selected, "RESOLVED")}>
                  <Check size={16} />Résoudre
                </Button>
              )}
              {selected.plan?.id && (
                <Button variant="destructive" disabled={isSaving} onClick={() => handleReportAction(selected, "RESOLVED", true)}>
                  Rejeter le plan
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
