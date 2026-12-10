"use client";
import { useDeferredValue, useState } from "react";
import { Plus } from "lucide-react";
import { actions, useUsers } from "@/hooks/use-api";
import { Avatar, Badge, Card, DataState, Modal, PageHeader, Pagination, SearchInput, Table, Td, Th } from "@/components/admin/ui";
import { Button } from "@/components/admin/button";
import { fmtDate, safe, statusTone } from "@/lib/format";

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ nom: "", email: "", password: "", role: "USER", ville: "" });
  const dq = useDeferredValue(q); // évite un appel à chaque frappe
  const { data, error, isLoading } = useUsers(page, dq);

  const createUser = () => safe(async () => {
    await actions.createUser(createForm);
    setCreateOpen(false);
    setCreateForm({ nom: "", email: "", password: "", role: "USER", ville: "" });
  });

  return (
    <>
      <PageHeader title="Utilisateurs" subtitle="Gérer les comptes de la plateforme"
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Rechercher nom ou email..." />
            <Button onClick={() => setCreateOpen(true)}><Plus /> Ajouter</Button>
          </div>
        } />
      <Card>
        <DataState isLoading={isLoading} error={error} isEmpty={!data?.data.length}>
          <Table>
            <thead><tr><Th>Utilisateur</Th><Th>Ville</Th><Th>Rôle</Th><Th>Inscrit le</Th><Th /></tr></thead>
            <tbody>
              {data?.data.map((u) => (
                <tr key={u.id}>
                  <Td><div className="flex items-center gap-3"><Avatar nom={u.nom} url={u.avatarUrl} />
                    <div><p className="font-semibold">{u.nom}</p><p className="text-xs text-ink/45">{u.email}</p></div></div></Td>
                  <Td>{u.ville ?? "—"}</Td>
                  <Td><Badge tone={statusTone(u.role)}>{u.role}</Badge></Td>
                  <Td>{fmtDate(u.createdAt)}</Td>
                  <Td className="text-right">
                    <div className="flex justify-end gap-2">
                      {/* Promouvoir / rétrograder */}
                      <Button size="sm" variant="outline" onClick={() => safe(
                        () => actions.assignRole(u.id, u.role === "ADMIN" ? "USER" : "ADMIN"),
                        `Changer le rôle de ${u.nom} ?`)}>
                        {u.role === "ADMIN" ? "Rétrograder" : "Promouvoir admin"}
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => safe(() => actions.deleteUser(u.id), `Supprimer ${u.nom} ?`)}>Supprimer</Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination page={page} total={data?.total ?? 0} limit={data?.limit ?? 10} onChange={setPage} />
        </DataState>
      </Card>
      {createOpen && (
        <Modal title="Ajouter un utilisateur" onClose={() => setCreateOpen(false)}>
          <div className="space-y-3">
            {([
              ["nom", "Nom complet"],
              ["email", "Adresse email"],
              ["password", "Mot de passe"],
              ["ville", "Ville"],
            ] as const).map(([key, placeholder]) => (
              <input
                key={key}
                type={key === "password" ? "password" : key === "email" ? "email" : "text"}
                value={createForm[key]}
                onChange={(event) => setCreateForm({ ...createForm, [key]: event.target.value })}
                placeholder={placeholder}
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
              />
            ))}
            <select
              value={createForm.role}
              onChange={(event) => setCreateForm({ ...createForm, role: event.target.value })}
              className="h-10 w-full rounded-lg border border-line px-3 text-sm"
            >
              <option value="USER">Utilisateur</option>
              <option value="MODERATOR">Modérateur</option>
              <option value="ADMIN">Administrateur</option>
            </select>
            <Button className="w-full" onClick={createUser}>Créer l’utilisateur</Button>
          </div>
        </Modal>
      )}
    </>
  );
}
