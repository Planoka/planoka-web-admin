"use client";
import { useState } from "react";
import { actions, useReports } from "@/hooks/use-api";
import { Badge, Card, DataState, PageHeader, Pagination, Table, Td, Th } from "@/components/admin/ui";
import { Button } from "@/components/admin/button";
import { fmtDate, safe, statusTone } from "@/lib/format";

export default function ReportsPage() {
  const [page, setPage] = useState(1);
  const [statut, setStatut] = useState("EN_ATTENTE");
  const { data, error, isLoading } = useReports();
  const filteredRows = data?.data.filter((report) => !statut || report.statut === statut) ?? [];
  const rows = filteredRows.slice((page - 1) * 10, page * 10);

  return (
    <>
      <PageHeader title="Signalements" subtitle="Modération des plans signalés"
        action={
          <select value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1); }}
            className="h-10 rounded-xl border border-line bg-white px-2 text-sm">
            <option value="">Tous</option><option value="EN_ATTENTE">En attente</option>
            <option value="TRAITE">Traités</option><option value="REJETE">Rejetés</option>
          </select>} />
      <Card>
        <DataState isLoading={isLoading} error={error} isEmpty={!data?.data.length}>
          {filteredRows.length ? (
            <>
              <Table>
                <thead><tr><Th>Plan</Th><Th>Signalé par</Th><Th>Raison</Th><Th>Détails</Th><Th>Statut</Th><Th>Date</Th><Th /></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <Td className="font-semibold">{r.plan?.titre ?? (r.planId ? r.planId.slice(0, 8) : "Plan inconnu")}</Td>
                      <Td>{r.user?.nom ?? (r.userId ? r.userId.slice(0, 8) : "Utilisateur inconnu")}</Td>
                      <Td>{r.raison}</Td>
                      <Td className="max-w-[220px] truncate text-ink/60">{r.description ?? "—"}</Td>
                      <Td><Badge tone={statusTone(r.statut)}>{r.statut}</Badge></Td>
                      <Td>{fmtDate(r.createdAt)}</Td>
                      <Td className="text-right">
                        {r.planId && <Button size="sm" variant="destructive" onClick={() => safe(
                          () => actions.deletePlan(r.planId),
                          "Supprimer le plan signalé ?",
                        )}>Supprimer le plan</Button>}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <Pagination page={page} total={filteredRows.length} limit={10} onChange={setPage} />
            </>
          ) : (
            <div className="py-8 text-center">
              <p className="font-semibold text-ink">Aucun signalement {statut === "EN_ATTENTE" ? "en attente" : statut === "TRAITE" ? "traité" : "rejeté"}.</p>
              <p className="mt-1 text-sm text-ink/55">Choisis « Tous » pour afficher tous les signalements.</p>
            </div>
          )}
        </DataState>
      </Card>
    </>
  );
}
