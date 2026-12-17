"use client";
import { useState } from "react";
import { actions, useMe, useUsers } from "@/hooks/use-api";
import { Avatar, Card, DataState, PageHeader, Pagination, Table, Td, Th } from "@/components/admin/ui";
import { Button } from "@/components/admin/button";
import { fmtDate, safe } from "@/lib/format";

// Liste des comptes ADMIN (pour en ajouter : page Utilisateurs → « Promouvoir admin »)
export default function AdminsPage() {
  const [page, setPage] = useState(1);
  const { data: me } = useMe();
  const { data, error, isLoading } = useUsers(page, "", "ADMIN");
  const selfEmail = me?.email?.toLocaleLowerCase() ?? "";

  return (
    <>
      <PageHeader title="Admins" subtitle="Comptes avec accès à l'administration" />
      <Card>
        <DataState isLoading={isLoading} error={error} isEmpty={!data?.data.length}>
          <Table>
            <thead><tr><Th>Admin</Th><Th>Depuis</Th><Th /></tr></thead>
            <tbody>{data?.data.map((u) => {
              const isSelf = Boolean(selfEmail && u.email.toLocaleLowerCase() === selfEmail);
              return (
                <tr key={u.id}>
                  <Td><div className="flex items-center gap-3"><Avatar nom={u.nom} url={u.avatarUrl} />
                    <div><p className="font-semibold">{u.nom}</p><p className="text-xs text-ink/45">{u.email}</p></div></div></Td>
                  <Td>{fmtDate(u.createdAt)}</Td>
                  <Td className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isSelf}
                      title={isSelf ? "Vous ne pouvez pas rétrograder votre propre compte." : undefined}
                      onClick={() => safe(() => actions.assignRole(u.id, "USER"), `Retirer l'accès admin à ${u.nom} ?`)}
                    >
                      Rétrograder
                    </Button>
                  </Td>
                </tr>
              );
            })}</tbody>
          </Table>
          <Pagination page={page} total={data?.total ?? 0} limit={data?.limit ?? 10} onChange={setPage} />
        </DataState>
      </Card>
    </>
  );
}
