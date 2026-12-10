"use client";
import { useDeferredValue, useState } from "react";
import { Star } from "lucide-react";
import { actions, usePlans } from "@/hooks/use-api";
import { Badge, Card, DataState, PageHeader, Pagination, SearchInput, Table, Td, Th } from "@/components/admin/ui";
import { Button } from "@/components/admin/button";
import { fmtDate, safe, statusTone } from "@/lib/format";

export default function PlansPage() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const dq = useDeferredValue(q);
  const { data, error, isLoading } = usePlans(page, dq, status);
  const statusFiltered = Boolean(status);
  const filteredPlans = (data?.data ?? []).filter((plan) => {
    if (!statusFiltered) return true;
    const query = dq.trim().toLocaleLowerCase("fr");
    return plan.status === status && (!query || `${plan.titre} ${plan.ville} ${plan.user?.nom ?? ""}`.toLocaleLowerCase("fr").includes(query));
  });
  const visiblePlans = statusFiltered ? filteredPlans.slice((page - 1) * 10, page * 10) : filteredPlans;

  return (
    <>
      <PageHeader title="Plans" subtitle="Modérer les plans publiés"
        action={
          <div className="flex flex-wrap gap-2">
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="h-10 rounded-xl border border-line bg-white px-2 text-sm">
              <option value="">Tous les statuts</option>
              <option value="ACTIF">Actif</option><option value="EXPIRE">Expiré</option>
              <option value="EN_ATTENTE">En attente</option>
            </select>
            <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Rechercher un plan..." />
          </div>} />
      <Card>
        <DataState isLoading={isLoading} error={error} isEmpty={!data?.data.length}>
          {visiblePlans.length ? (
            <>
              <Table>
                <thead><tr><Th>Plan</Th><Th>Auteur</Th><Th>Ville</Th><Th>Statut</Th><Th>Boosts</Th><Th>Com.</Th><Th>Créé le</Th><Th /></tr></thead>
                <tbody>
                  {visiblePlans.map((p) => (
                    <tr key={p.id}>
                      <Td className="max-w-[220px] truncate font-semibold">{p.titre}</Td>
                      <Td>{p.user?.nom ?? (p.userId ? p.userId.slice(0, 8) : "Utilisateur inconnu")}</Td>
                      <Td>{p.ville}</Td>
                      <Td><Badge tone={statusTone(p.status)}>{p.status}</Badge></Td>
                      <Td>{p.boostsCount}</Td><Td>{p.commentsCount}</Td>
                      <Td>{fmtDate(p.createdAt)}</Td>
                      <Td className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button size="icon-sm" variant="outline" title="Mettre en avant"
                            onClick={() => safe(() => actions.updatePlan(p.id, { isFeatured: !p.isFeatured }))}>
                            <Star size={14} className={p.isFeatured ? "fill-amber-400 text-amber-500" : ""} />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => safe(() => actions.deletePlan(p.id), `Supprimer « ${p.titre} » ?`)}>Supprimer</Button>
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <Pagination page={page} total={statusFiltered ? filteredPlans.length : data?.total ?? 0} limit={statusFiltered ? 10 : data?.limit ?? 10} onChange={setPage} />
            </>
          ) : (
            <p className="py-8 text-center text-sm text-ink/60">Aucun plan ne correspond à ces filtres.</p>
          )}
        </DataState>
      </Card>
    </>
  );
}
