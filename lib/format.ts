// Petites fonctions utilitaires partagées par les pages admin
import { askConfirm, toast } from "@/lib/feedback";

export const fmtDate = (iso?: string) => {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
};

export const initials = (nom?: string) =>
  (nom ?? "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

const COLORS = ["#7b6250", "#667a70", "#6a7280", "#8a6e78", "#6f7f8a", "#8b7657"];
export const avatarColor = (nom = "") =>
  COLORS[[...nom].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];

// Couleur du badge selon le statut
export type Tone = "green" | "yellow" | "red" | "gray" | "blue" | "orange";
export function statusTone(s: string): Tone {
  const v = s.toUpperCase();
  if (v === "ADMIN") return "orange";
  if (v.includes("ACTIF") || v === "ACTIVE" || v.includes("RESOLVED") || v.includes("TRAITE") || v.includes("APPROUV")) return "green";
  if (v.includes("ATTENTE") || v.includes("PENDING")) return "yellow";
  if (v.includes("EXPIRE") || v.includes("REJET") || v === "DISMISSED" || v === "ARCHIVED" || v.includes("SUPPR")) return "red";
  return "gray";
}

// Exécute une action : confirmation (optionnelle) → action → notification succès/erreur
export async function safe(fn: () => Promise<unknown>, confirmMsg?: string, okMsg = "Action effectuée ✅") {
  if (confirmMsg && !(await askConfirm(confirmMsg))) return;
  try {
    await fn();
    toast.success(okMsg);
  } catch (e) {
    toast.error(e instanceof Error ? e.message : "Une erreur est survenue");
  }
}
