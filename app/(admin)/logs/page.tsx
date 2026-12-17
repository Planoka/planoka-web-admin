"use client";

import { RefreshCw, ScrollText } from "lucide-react";
import { useAdminLogs } from "@/hooks/use-api";
import { Button } from "@/components/admin/button";
import { Badge, Card, DataState, PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { fmtDate } from "@/lib/format";

export default function LogsPage() {
  const { data, error, isLoading, isValidating, mutate } = useAdminLogs(100);
  const logs = data ?? [];

  return (
    <>
      <PageHeader
        title="Journaux d’administration"
        subtitle="Historique des actions de modération, gestion des utilisateurs et mises à jour de configuration."
        action={
          <Button variant="outline" onClick={() => void mutate()} disabled={isValidating}>
            <RefreshCw className={isValidating ? "animate-spin" : ""} />Actualiser
          </Button>
        }
      />

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ScrollText size={18} className="text-ink/55" />
            <h2 className="text-base font-semibold">Actions récentes</h2>
          </div>
          {!isLoading && !error && (
            <span className="text-xs text-ink/55">{logs.length} entrée(s)</span>
          )}
        </div>
        <DataState isLoading={isLoading} error={error} isEmpty={!logs.length}>
          <Table>
            <thead>
              <tr>
                <Th>Action</Th>
                <Th>Cible</Th>
                <Th>Détails</Th>
                <Th>Administrateur</Th>
                <Th>Date</Th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <Td>
                    <Badge tone={log.action.includes("REJECT") ? "red" : log.action.includes("ACTIVE") || log.action.includes("RESOLVED") ? "green" : "orange"}>
                      {log.action}
                    </Badge>
                  </Td>
                  <Td className="font-mono text-xs">{log.targetType}</Td>
                  <Td>{log.details || log.targetId || "—"}</Td>
                  <Td>{log.adminEmail || "Système"}</Td>
                  <Td>{fmtDate(log.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </DataState>
      </Card>
    </>
  );
}
