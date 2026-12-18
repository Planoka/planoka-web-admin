"use client";

import { useDeferredValue, useState } from "react";
import { Check, ExternalLink, Grid2X2, List, MapPin, RefreshCw, Star, Trash2, X } from "lucide-react";
import { actions, useAdminPlans, usePlan, usePlanCounts } from "@/hooks/use-api";
import { Badge, Card, DataState, Modal, PageHeader, Pagination, SearchInput, Table, Td, Th } from "@/components/admin/ui";
import { Button } from "@/components/admin/button";
import { fmtDate, safe, statusTone } from "@/lib/format";
import type { Plan } from "@/types/planoka";

type PlanTab = "PENDING" | "ACTIVE" | "REJECTED" | "ARCHIVED" | "TOUS";
const tabs: { value: PlanTab; label: string }[] = [
  { value: "PENDING", label: "En attente" },
  { value: "ACTIVE", label: "Actifs" },
  { value: "REJECTED", label: "Rejetés" },
  { value: "ARCHIVED", label: "Archivés" },
  { value: "TOUS", label: "Tous" },
];

const PLAN_STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  ACTIVE: "Actif",
  REJECTED: "Rejeté",
  ARCHIVED: "Archivé",
};
const formatPlanStatus = (status: string) => PLAN_STATUS_LABELS[status] ?? status;

export default function PlansPage() {
  const [tab, setTab] = useState<PlanTab>("PENDING");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [format, setFormat] = useState("");
  const [gridView, setGridView] = useState(false);
  const [selected, setSelected] = useState<Plan | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const deferredSearch = useDeferredValue(search);
  const status = tab === "TOUS" ? undefined : tab;
  const { data, error, isLoading, isValidating, mutate } = useAdminPlans(
    page,
    status,
    deferredSearch.trim() || undefined,
    format || undefined,
  );
  const { data: planCounts, mutate: mutateCounts } = usePlanCounts();
  const { data: planDetails, error: detailError, isLoading: isDetailLoading } = usePlan(selected?.id ?? null);
  const selectedPlan = planDetails ?? selected;
  const rows = data?.data ?? [];
  const counts = {
    PENDING: planCounts?.PENDING ?? 0,
    ACTIVE: planCounts?.ACTIVE ?? 0,
    REJECTED: planCounts?.REJECTED ?? 0,
    ARCHIVED: planCounts?.ARCHIVED ?? 0,
    TOUS: Object.values(planCounts ?? {}).reduce((total, count) => total + count, 0),
  };

  const moderate = (plan: Plan, nextStatus: "PENDING" | "ACTIVE" | "REJECTED" | "ARCHIVED") => safe(async () => {
    setIsSaving(true);
    try {
      await actions.updatePlan(plan.id, { status: nextStatus });
      await mutate();
      await mutateCounts();
      setSelected(null);
    } finally {
      setIsSaving(false);
    }
  }, undefined, `Statut du plan mis à jour : ${nextStatus}.`);

  const deletePlan = (plan: Plan) => safe(async () => {
    setIsSaving(true);
    try {
      await actions.deletePlan(plan.id);
      await mutate();
      await mutateCounts();
      setSelected(null);
    } finally {
      setIsSaving(false);
    }
  }, `Supprimer définitivement le plan « ${plan.titre} » ?`, "Plan supprimé.");

  const toggleFeatured = (plan: Plan) => safe(async () => {
    setIsSaving(true);
    try {
      await actions.updatePlan(plan.id, { isFeatured: !plan.isFeatured });
      await mutate();
      await mutateCounts();
    } finally {
      setIsSaving(false);
    }
  }, undefined, plan.isFeatured ? "Plan retiré de la sélection." : "Plan mis en avant.");

  return (
    <>
      <PageHeader
        title="Modération des plans"
        subtitle="Vérifiez les nouveaux bons plans soumis par la communauté avant publication."
        action={
          <Button variant="outline" onClick={() => void mutate()} disabled={isValidating}>
            <RefreshCw className={isValidating ? "animate-spin" : ""} />Actualiser
          </Button>
        }
      />

      <section role="tablist" aria-label="Filtrer les plans par statut" className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {tabs.map(({ value, label }) => (
          <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => { setTab(value); setPage(1); }}
            className={`rounded-lg border p-3 text-left transition-colors ${tab === value ? "border-brand bg-primary-container" : "border-line bg-surface hover:bg-surface-subtle"}`}>
            <span className="block text-xs text-ink/60">{label}</span>
            <span className="mt-1 block text-xl font-semibold tabular-nums">{counts[value]}</span>
          </button>
        ))}
      </section>

      <Card className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <SearchInput value={search} onChange={(val) => { setSearch(val); setPage(1); }} placeholder="Rechercher par titre ou ville…" />
            <select
              aria-label="Filtrer par format Reels"
              value={format}
              onChange={(e) => { setFormat(e.target.value); setPage(1); }}
              className="h-10 rounded-md border border-line bg-surface-subtle px-3 text-sm text-ink outline-none"
            >
              <option value="">Format : Tous</option>
              <option value="VIDEO">Reels Vidéo</option>
              <option value="PHOTOS">Reels Photos</option>
              <option value="NONE">Standard</option>
            </select>
          </div>
          <div className="flex justify-end">
            <Button size="icon" variant="outline" aria-label={gridView ? "Afficher en liste" : "Afficher en grille"} onClick={() => setGridView(!gridView)}>
              {gridView ? <List /> : <Grid2X2 />}
            </Button>
          </div>
        </div>

        <DataState isLoading={isLoading} error={error} isEmpty={false}>
          {!rows.length ? <p className="py-10 text-center text-sm text-ink/55">Aucun plan dans cette catégorie.</p> : (
            <>
              <div className={gridView ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "hidden"}>
                {rows.map((plan) => (
                  <PlanCard key={plan.id} plan={plan} onOpen={() => setSelected(plan)} onModerate={moderate} />
                ))}
              </div>
              <div className={gridView ? "hidden" : "hidden md:block"}>
                <Table>
                  <thead><tr><Th>Plan</Th><Th>Catégorie</Th><Th>Statut</Th><Th>Sélection</Th><Th>Actions</Th></tr></thead>
                  <tbody>{rows.map((plan) => (
                    <tr key={plan.id}>
                      <Td><button type="button" onClick={() => setSelected(plan)} className="text-left"><span className="block font-medium text-ink">{plan.titre}</span><span className="mt-0.5 block text-xs text-ink/55">{plan.user?.nom ?? "Utilisateur"} • {plan.ville} • {fmtDate(plan.createdAt)}</span></button></Td>
                      <Td>{plan.categories?.map((category) => category.nomFr).join(", ") || "—"}</Td><Td><Badge tone={statusTone(plan.status)}>{formatPlanStatus(plan.status)}</Badge></Td><Td>{plan.isFeatured ? <Badge tone="orange">Mis en avant</Badge> : "—"}</Td>
                      <Td><div className="flex gap-2">
                        {plan.status === "PENDING" && <>
                          <Button size="sm" variant="outline" onClick={() => moderate(plan, "REJECTED")}>Rejeter</Button>
                          <Button size="sm" onClick={() => moderate(plan, "ACTIVE")}><Check />Approuver</Button>
                        </>}
                        {plan.status !== "PENDING" && <Button size="sm" variant="outline" onClick={() => setSelected(plan)}>Détails</Button>}
                      </div></Td>
                    </tr>
                  ))}</tbody>
                </Table>
              </div>
              {!gridView && (
                <div className="space-y-3 md:hidden">
                  {rows.map((plan) => <PlanCard key={plan.id} plan={plan} onOpen={() => setSelected(plan)} onModerate={moderate} />)}
                </div>
              )}
              <Pagination page={page} total={data?.total ?? 0} limit={data?.limit ?? 10} onChange={setPage} />
            </>
          )}
        </DataState>
      </Card>

      {selected && selectedPlan && (
        <Modal title="Fiche détaillée du plan" onClose={() => setSelected(null)} size="xl">
          <DataState isLoading={isDetailLoading} error={detailError} isEmpty={false}>
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h3 className="text-xl font-semibold">{selectedPlan.titre}</h3><p className="mt-1 text-sm text-ink/55">{selectedPlan.user?.nom ?? "Auteur inconnu"} · {selectedPlan.user?.email ?? ""}</p></div>
                <div className="flex items-center gap-2"><Badge tone={statusTone(selectedPlan.status)}>{selectedPlan.status}</Badge>{selectedPlan.isFeatured && <Badge tone="orange">Mis en avant</Badge>}</div>
              </div>
              {Boolean(selectedPlan.images?.length || selectedPlan.videoUrl) && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {selectedPlan.images?.filter(Boolean).map((image, index) => (
                    <a key={`${image}-${index}`} href={image} target="_blank" rel="noopener noreferrer"
                      aria-label={`Ouvrir la photo ${index + 1} dans un nouvel onglet`}
                      className="aspect-video overflow-hidden rounded-lg border border-line bg-surface-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={image} alt={`Photo ${index + 1} du plan`} className="h-full w-full object-cover" />
                    </a>
                  ))}
                  {selectedPlan.videoUrl && (
                    <video
                      src={selectedPlan.videoUrl}
                      poster={selectedPlan.media?.find((m) => m.type === "VIDEO")?.posterUrl ?? undefined}
                      controls
                      className="aspect-video w-full rounded-lg bg-black"
                    />
                  )}
                </div>
              )}
              <p className="whitespace-pre-wrap text-sm leading-6 text-ink/75">{selectedPlan.description || "Aucune description disponible."}</p>
              <div className="grid gap-3 rounded-lg border border-line p-4 text-sm sm:grid-cols-2">
                <Detail label="Catégories" value={selectedPlan.categories?.map((category) => category.nomFr).join(", ") || "—"} />
                <Detail label="Ville" value={selectedPlan.ville || "—"} />
                <Detail label="Budget" value={selectedPlan.budget || "—"} />
                <Detail label="WhatsApp" value={selectedPlan.whatsapp || "—"} />
                <Detail label="Créé le" value={fmtDate(selectedPlan.createdAt)} />
                <Detail label="Source du lieu" value={selectedPlan.locationSource || "—"} />
                <Detail label="Favoris" value={selectedPlan._count?.favorites} />
                <Detail label="Commentaires" value={selectedPlan._count?.comments ?? selectedPlan.commentsCount} />
                <Detail label="Boosts" value={selectedPlan._count?.boosts ?? selectedPlan.boostsCount} />
                <Detail label="Partages" value={selectedPlan.sharesCount} />
              </div>
              {selectedPlan.latitude !== null && selectedPlan.longitude !== null && (
                <a href={`https://www.google.com/maps?q=${selectedPlan.latitude},${selectedPlan.longitude}`} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-brand-dark hover:underline">
                  <MapPin size={16} />{selectedPlan.latitude}, {selectedPlan.longitude}<ExternalLink size={14} />
                </a>
              )}
              <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4">
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => toggleFeatured(selectedPlan)} disabled={isSaving}>
                    <Star size={16} />{selectedPlan.isFeatured ? "Retirer de la sélection" : "Mettre en avant"}
                  </Button>
                  <Button variant="destructive" onClick={() => deletePlan(selectedPlan)} disabled={isSaving}>
                    <Trash2 size={16} />Supprimer
                  </Button>
                </div>
                {selectedPlan.status === "PENDING" && <div className="flex gap-2">
                  <Button variant="destructive" onClick={() => moderate(selectedPlan, "REJECTED")} disabled={isSaving}><X />Rejeter</Button>
                  <Button onClick={() => moderate(selectedPlan, "ACTIVE")} disabled={isSaving}><Check />Approuver</Button>
                </div>}
                {selectedPlan.status === "ACTIVE" && (
                  <Button variant="outline" onClick={() => moderate(selectedPlan, "ARCHIVED")} disabled={isSaving}>Archiver</Button>
                )}
                {selectedPlan.status === "ARCHIVED" && (
                  <Button onClick={() => moderate(selectedPlan, "ACTIVE")} disabled={isSaving}><Check />Réactiver</Button>
                )}
                {selectedPlan.status === "REJECTED" && (
                  <Button onClick={() => moderate(selectedPlan, "PENDING")} disabled={isSaving}>Remettre en attente</Button>
                )}
              </div>
            </div>
          </DataState>
        </Modal>
      )}
    </>
  );
}

function PlanCard({ plan, onOpen, onModerate }: {
  plan: Plan;
  onOpen: () => void;
  onModerate: (plan: Plan, status: "ACTIVE" | "REJECTED") => void;
}) {
  return (
    <article className="overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
      <button type="button" className="block min-h-20 w-full overflow-hidden bg-surface-muted text-left" onClick={onOpen} aria-label={`Voir le plan ${plan.titre}`}>
        {(() => {
          const thumb =
            plan.images?.[0] ??
            plan.media?.find((m) => m.type === "VIDEO")?.posterUrl ??
            null;
          return thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt={plan.titre} className="h-24 w-full object-cover" />
          ) : (
            <div className="flex h-24 items-center justify-center text-ink/35">
              <MapPin size={22} />
            </div>
          );
        })()}
      </button>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div><h2 className="text-sm font-semibold">{plan.titre}</h2><p className="mt-1 text-xs text-ink/55">{plan.user?.nom ?? "Utilisateur"} • {plan.ville} • {fmtDate(plan.createdAt)}</p></div>
          <Badge tone={statusTone(plan.status)}>{formatPlanStatus(plan.status)}</Badge>
        </div>
        <div className="flex gap-2 border-t border-line pt-3">
          <Button size="sm" className="flex-1" variant="outline" onClick={onOpen}>Voir les détails</Button>
          {plan.status === "PENDING" && <>
            <Button size="sm" variant="destructive" onClick={() => onModerate(plan, "REJECTED")}>Rejeter</Button>
            <Button size="sm" onClick={() => onModerate(plan, "ACTIVE")}><Check />Approuver</Button>
          </>}
        </div>
      </div>
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string | number | undefined }) {
  return <div><p className="text-xs text-ink/50">{label}</p><p className="mt-1 font-medium">{value ?? "—"}</p></div>;
}
