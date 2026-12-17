"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, RefreshCw, Tag, Trash2 } from "lucide-react";
import { actions, useCategories } from "@/hooks/use-api";
import { Button } from "@/components/admin/button";
import { Card, DataState, Modal, PageHeader, SearchInput, Table, Td, Th } from "@/components/admin/ui";
import { fmtDate, safe } from "@/lib/format";
import type { Category } from "@/types/planoka";

const EMOJI_PRESETS = ["🍽️", "🎉", "☕", "🏖️", "🛍️", "🎭", "🏨", "🏋️", "🎨", "🎶", "🚗", "🌿"];
const fieldClass = "h-10 w-full rounded-md border border-line bg-surface-subtle px-3 text-sm text-ink outline-none focus:border-ink/35";

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export default function CategoriesPage() {
  const { data, error, isLoading, isValidating, mutate } = useCategories();
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [nomFr, setNomFr] = useState("");
  const [nomEn, setNomEn] = useState("");
  const [slug, setSlug] = useState("");
  const [icone, setIcone] = useState("🍽️");
  const [couleur, setCouleur] = useState("#e8610a");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("fr");
    if (!term) return data ?? [];
    return (data ?? []).filter((category) =>
      [category.nomFr, category.nomEn, category.slug].some((value) =>
        value.toLocaleLowerCase("fr").includes(term),
      ),
    );
  }, [data, query]);

  const openCreate = () => {
    setEditing(null);
    setNomFr("");
    setNomEn("");
    setSlug("");
    setIcone("🍽️");
    setCouleur("#e8610a");
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setNomFr(cat.nomFr);
    setNomEn(cat.nomEn);
    setSlug(cat.slug);
    setIcone(cat.icone || "🏷️");
    setCouleur(cat.couleur || "#e8610a");
    setModalOpen(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void safe(
      async () => {
        setSaving(true);
        try {
          if (editing) {
            await actions.updateCategory(editing.id, {
              nomFr: nomFr.trim(),
              nomEn: nomEn.trim() || nomFr.trim(),
              slug: slug.trim() || slugify(nomFr),
              icone: icone.trim() || "🏷️",
              couleur,
            });
          } else {
            await actions.createCategory({
              nomFr: nomFr.trim(),
              nomEn: nomEn.trim() || nomFr.trim(),
              slug: slug.trim() || slugify(nomFr),
              icone: icone.trim() || "🏷️",
              couleur,
            });
          }
          setModalOpen(false);
        } finally {
          setSaving(false);
        }
      },
      undefined,
      editing ? "Catégorie mise à jour." : "Catégorie créée avec succès.",
    );
  };

  const handleDelete = (cat: Category) => {
    void safe(
      async () => {
        await actions.deleteCategory(cat.id);
      },
      `Supprimer la catégorie « ${cat.nomFr} » ?`,
      "Catégorie supprimée.",
    );
  };

  return (
    <>
      <PageHeader
        title="Catégories"
        subtitle="Créez, modifiez et organisez les catégories proposées dans Planoka."
        action={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <SearchInput value={query} onChange={setQuery} placeholder="Nom français, anglais ou slug..." />
            <Button variant="outline" onClick={() => void mutate()} disabled={isValidating} aria-label="Actualiser les catégories">
              <RefreshCw className={isValidating ? "animate-spin" : ""} />Actualiser
            </Button>
            <Button onClick={openCreate}>
              <Plus />Nouvelle catégorie
            </Button>
          </div>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Card className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary-container text-brand-dark">
            <Tag size={18} />
          </span>
          <div>
            <p className="text-xs font-semibold text-ink/55">Catégories actives en base</p>
            <p className="text-2xl font-extrabold tabular-nums">{isLoading ? "…" : data?.length ?? 0}</p>
          </div>
        </Card>
        <Card className="flex items-center justify-between gap-3">
          <p className="text-sm text-ink/65">
            Les catégories ajoutées ici sont immédiatement disponibles dans la création de plans et les filtres de l’application.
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
              <thead>
                <tr>
                  <Th>Catégorie</Th>
                  <Th>Nom anglais</Th>
                  <Th>Slug</Th>
                  <Th>Couleur</Th>
                  <Th>Créée le</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((category) => (
                  <tr key={category.id}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <span
                          className="flex size-10 shrink-0 items-center justify-center rounded-xl text-lg"
                          style={{ backgroundColor: `${category.couleur}20`, color: category.couleur }}
                          aria-hidden
                        >
                          {category.icone}
                        </span>
                        <span className="font-semibold">{category.nomFr}</span>
                      </div>
                    </Td>
                    <Td>{category.nomEn}</Td>
                    <Td>
                      <code className="rounded bg-surface-subtle px-2 py-1 text-xs">{category.slug || "—"}</code>
                    </Td>
                    <Td>
                      <span className="inline-flex items-center gap-2">
                        <span className="size-4 rounded-full border border-line" style={{ backgroundColor: category.couleur }} />
                        <span className="font-mono text-xs">{category.couleur}</span>
                      </span>
                    </Td>
                    <Td>{fmtDate(category.createdAt)}</Td>
                    <Td>
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openEdit(category)} aria-label={`Modifier ${category.nomFr}`}>
                          <Pencil size={14} />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(category)} aria-label={`Supprimer ${category.nomFr}`}>
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="py-8 text-center">
              <p className="font-semibold">Aucune catégorie ne correspond à « {query} ».</p>
              <button onClick={() => setQuery("")} className="mt-2 text-sm font-semibold text-brand-dark hover:underline">
                Effacer la recherche
              </button>
            </div>
          )}
        </DataState>
      </Card>

      {modalOpen && (
        <Modal title={editing ? "Modifier la catégorie" : "Nouvelle catégorie"} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink/65">Nom (FR)*</label>
              <input
                required
                value={nomFr}
                onChange={(e) => {
                  const val = e.target.value;
                  setNomFr(val);
                  if (!editing) setSlug(slugify(val));
                }}
                placeholder="Ex: Restaurants"
                className={fieldClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink/65">Nom (EN)*</label>
              <input
                required
                value={nomEn}
                onChange={(e) => setNomEn(e.target.value)}
                placeholder="Ex: Restaurants"
                className={fieldClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink/65">Slug</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="restaurants"
                className={`${fieldClass} font-mono`}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink/65">Icône (emoji)</label>
              <div className="flex flex-wrap gap-1.5 pb-2">
                {EMOJI_PRESETS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setIcone(emoji)}
                    className={`flex size-8 items-center justify-center rounded border text-base transition ${
                      icone === emoji ? "border-brand bg-primary-container" : "border-line hover:bg-surface-muted"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <input value={icone} onChange={(e) => setIcone(e.target.value)} maxLength={40} className={fieldClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink/65">Couleur</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(couleur) ? couleur : "#e8610a"}
                  onChange={(e) => setCouleur(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded border border-line bg-transparent p-0.5"
                />
                <input
                  value={couleur}
                  onChange={(e) => setCouleur(e.target.value)}
                  placeholder="#e8610a"
                  className={`${fieldClass} font-mono`}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={saving || !nomFr.trim()}>
                {saving ? "Enregistrement…" : editing ? "Enregistrer" : "Créer"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
