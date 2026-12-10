"use client";
import { useMemo, useState } from "react";
import { RefreshCw, Tag } from "lucide-react";
import { useCategories } from "@/hooks/use-api";
import { Button } from "@/components/admin/button";
import { Card, DataState, PageHeader, SearchInput, Table, Td, Th } from "@/components/admin/ui";
import { fmtDate } from "@/lib/format";

export default function CategoriesPage() {
  const { data, error, isLoading, isValidating, mutate } = useCategories();
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("fr");
    if (!term) return data ?? [];
    return (data ?? []).filter((category) =>
      [category.nomFr, category.nomEn, category.slug].some((value) => value.toLocaleLowerCase("fr").includes(term))
    );
  }, [data, query]);

  return (
    <>
      <PageHeader
        title="Catégories"
        subtitle="Consulter et rechercher les catégories proposées dans Planoka"
        action={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <SearchInput value={query} onChange={setQuery} placeholder="Nom français, anglais ou slug..." />
            <Button variant="outline" onClick={() => void mutate()} disabled={isValidating} aria-label="Actualiser les catégories">
              <RefreshCw className={isValidating ? "animate-spin" : ""} /> Actualiser
            </Button>
          </div>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Card className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><Tag size={18} /></span>
          <div><p className="text-xs font-semibold text-ink/55">Catégories disponibles</p><p className="text-2xl font-extrabold">{isLoading ? "…" : data?.length ?? 0}</p></div>
        </Card>
        <Card className="flex items-center">
          <p className="text-sm text-ink/65">
            Cette page utilise la route documentée <code className="rounded bg-brand-soft px-1.5 py-0.5 text-xs font-semibold text-brand-dark">GET /api/categories</code>.
            La documentation ne propose pas encore de routes pour créer, modifier ou supprimer une catégorie.
          </p>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Catalogue</h2>
          {!isLoading && !error && <span className="text-xs text-ink/50">{filtered.length} affichée(s)</span>}
        </div>
        <DataState isLoading={isLoading} error={error} isEmpty={!data?.length}>
          {filtered.length ? (
            <Table>
              <thead><tr><Th>Catégorie</Th><Th>Nom anglais</Th><Th>Slug</Th><Th>Couleur</Th><Th>Créée le</Th></tr></thead>
              <tbody>
                {filtered.map((category) => (
                  <tr key={category.id}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <span
                          className="flex size-10 shrink-0 items-center justify-center rounded-xl text-lg"
                          style={{ backgroundColor: `${category.couleur}20`, color: category.couleur }}
                          aria-hidden
                        >{category.icone}</span>
                        <span className="font-semibold">{category.nomFr}</span>
                      </div>
                    </Td>
                    <Td>{category.nomEn}</Td>
                    <Td><code className="rounded bg-canvas px-2 py-1 text-xs">{category.slug || "—"}</code></Td>
                    <Td>
                      <span className="inline-flex items-center gap-2">
                        <span className="size-4 rounded-full border border-line" style={{ backgroundColor: category.couleur }} />
                        <span className="font-mono text-xs">{category.couleur}</span>
                      </span>
                    </Td>
                    <Td>{fmtDate(category.createdAt)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="py-8 text-center">
              <p className="font-semibold">Aucune catégorie ne correspond à « {query} ».</p>
              <button onClick={() => setQuery("")} className="mt-2 text-sm font-semibold text-brand hover:underline">Effacer la recherche</button>
            </div>
          )}
        </DataState>
      </Card>
    </>
  );
}
