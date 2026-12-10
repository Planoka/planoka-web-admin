"use client";
// Affiche les toasts (en bas) et la fenêtre de confirmation (avec Pako)
import { useSyncExternalStore } from "react";
import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { Button } from "@/components/admin/button";
import { cn } from "@/lib/utils";
import { getServerSnapshot, getSnapshot, resolveConfirm, subscribe } from "@/lib/feedback";

export function FeedbackHost() {
  const { toasts, confirm } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end">
        {toasts.map((t) => (
          <div key={t.id} role="status"
            className={cn(
              "pointer-events-auto flex max-w-sm animate-toast-in items-center gap-2.5 rounded-xl border bg-white px-4 py-3 text-sm font-medium shadow-lg",
              t.kind === "success" ? "border-green-200" : "border-red-200"
            )}>
            {t.kind === "success"
              ? <CheckCircle2 className="size-5 shrink-0 text-green-600" />
              : <XCircle className="size-5 shrink-0 text-red-600" />}
            {t.message}
          </div>
        ))}
      </div>

      {confirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" onClick={() => resolveConfirm(false)}>
          <div role="dialog" aria-modal="true" className="w-full max-w-sm animate-pop-in rounded-lg border border-line bg-white p-6 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <ShieldAlert className="mx-auto size-8 text-brand" />
            <p className="mt-3 font-semibold text-ink">{confirm.message}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => resolveConfirm(false)}>Annuler</Button>
              <Button onClick={() => resolveConfirm(true)}>Confirmer</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
