"use client";
// ============================================================
// Hooks de lecture (SWR) + actions. Installation : npm i swr
// ============================================================
import useSWR, { mutate } from "swr";
import { api, apiRaw, fetcher } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import type { Category, DashboardStats, Paginated, Plan, Report, User } from "@/types/planoka";

// Construit "?page=1&limit=10&q=..." en ignorant les valeurs vides
function qs(p: Record<string, string | number | undefined>) {
  const s = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => v !== undefined && v !== "" && s.set(k, String(v)));
  const t = s.toString();
  return t ? `?${t}` : "";
}

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);

function findRows(value: unknown, depth = 0): unknown[] {
  if (Array.isArray(value)) return value;
  if (!isObj(value) || depth > 4) return [];
  for (const key of ["data", "items", "results", "rows", "users", "plans", "reports", "categories", "records"]) {
    const rows = findRows(value[key], depth + 1);
    if (rows.length || Array.isArray(value[key])) return rows;
  }
  return [];
}

function findPagination(value: unknown, depth = 0): Json | undefined {
  if (!isObj(value) || depth > 4) return undefined;
  for (const key of ["pagination", "meta"]) {
    if (isObj(value[key])) return value[key];
  }
  if ("total" in value || "totalItems" in value || "perPage" in value) return value;
  for (const key of ["data", "items", "results", "rows", "users", "plans", "reports", "categories", "records"]) {
    const found = findPagination(value[key], depth + 1);
    if (found) return found;
  }
  return undefined;
}

// Supporte les enveloppes d’API courantes, avec ou sans pagination imbriquée.
async function pageFetcher<T>(path: string): Promise<Paginated<T>> {
  const body = await apiRaw<unknown>(path);
  const rows = findRows(body) as T[];
  const meta = findPagination(body) ?? {};

  return {
    data: rows,
    total: num(meta.total ?? meta.totalItems, rows.length),
    page: num(meta.page, 1),
    limit: num(meta.limit ?? meta.perPage, rows.length || 10),
  };
}

// ---------- LECTURES ----------
// Retrouve les 4 compteurs même si le backend les nomme autrement
// (ex. totalUsers, users.total, plans.active, reports.pending...)
function flatten(v: unknown, path = "", out: Record<string, number> = {}) {
  if (typeof v === "number") out[path.replace(/[^a-z0-9]/gi, "").toLowerCase()] = v;
  else if (isObj(v)) Object.entries(v).forEach(([k, x]) => flatten(x, path + k, out));
  return out;
}
function find(flat: Record<string, number>, patterns: RegExp[]) {
  for (const p of patterns) {
    const k = Object.keys(flat).find((key) => p.test(key));
    if (k) return flat[k];
  }
  return undefined;
}
export function normalizeStats(raw: unknown): Partial<DashboardStats> {
  const f = flatten(raw);
  return {
    totalUsers: find(f, [/^(total)?(users?|utilisateurs?)(count|total)?$/, /(users?|utilisateurs?).*total|total.*(users?|utilisateurs?)/]),
    activePlans: find(f, [/(active|actifs?).*plans?|plans?.*(active|actifs?)/]),
    expiredPlans: find(f, [/(expired|expires?).*plans?|plans?.*(expired|expires?)/]),
    pendingReports: find(f, [/(pending|attente).*(reports?|signalements?)|(reports?|signalements?).*(pending|attente)/, /^(reports?|signalements?)(count|total)?$/]),
  };
}
export function useStats() {
  const r = useSWR<unknown>(endpoints.stats, fetcher);
  return { ...r, stats: normalizeStats(r.data) };
}
export const useUsers = (page = 1, q = "", role = "") =>
  useSWR(`${endpoints.users}${qs({ page, limit: 10, search: q, role })}`, pageFetcher<User>);
export const usePlans = (page = 1, q = "", status = "") => {
  const path = status
    ? `${endpoints.plans}${qs({ status })}`
    : `${endpoints.publicPlans}${qs({ page, limit: 10, search: q })}`;
  return useSWR(path, pageFetcher<Plan>);
};
function asText(...values: unknown[]) {
  return values.find((value): value is string => typeof value === "string" && value.length > 0);
}
function normalizeReport(value: unknown): Report {
  const row = isObj(value) ? value : {};
  const plan = isObj(row.plan) ? row.plan : undefined;
  const user = isObj(row.user) ? row.user : undefined;
  const rawStatus = asText(row.statut, row.status, row.state) ?? "INCONNU";
  const status = rawStatus.toLocaleUpperCase("fr");
  const statut = ["PENDING", "WAITING", "EN ATTENTE"].includes(status) ? "EN_ATTENTE"
    : ["RESOLVED", "PROCESSED", "DONE", "TREATED"].includes(status) ? "TRAITE"
    : ["REJECTED", "DECLINED"].includes(status) ? "REJETE"
    : rawStatus;
  return {
    id: asText(row.id, row._id, row.reportId) ?? "unknown",
    planId: asText(row.planId, row.plan_id, plan?.id) ?? "",
    userId: asText(row.userId, row.user_id, user?.id) ?? "",
    raison: asText(row.raison, row.reason, row.motif) ?? "—",
    description: asText(row.description, row.details, row.comment) ?? null,
    statut,
    createdAt: asText(row.createdAt, row.created_at, row.date) ?? "",
    plan: plan ? {
      id: asText(plan.id, plan._id) ?? "",
      titre: asText(plan.titre, plan.title, plan.name) ?? "Plan sans titre",
    } : undefined,
    user: user ? {
      id: asText(user.id, user._id) ?? "",
      nom: asText(user.nom, user.name, user.fullName) ?? "Utilisateur",
      email: asText(user.email) ?? "",
    } : undefined,
  };
}
const reportsFetcher = async (path: string) => {
  const response = await pageFetcher<unknown>(path);
  return { ...response, data: response.data.map(normalizeReport) };
};
export const useReports = () => useSWR(endpoints.reports, reportsFetcher);
export const useCategories = () =>
  useSWR(endpoints.categories, async (path) => {
    const response = await pageFetcher<unknown>(path);
    return response.data.map((value, index): Category => {
      const row = isObj(value) ? value : {};
      return {
        id: asText(row.id, row._id) ?? `category-${index}`,
        nomFr: asText(row.nomFr, row.nom_fr, row.nameFr, row.name_fr, row.nom, row.name) ?? "Catégorie",
        nomEn: asText(row.nomEn, row.nom_en, row.nameEn, row.name_en, row.name) ?? "Category",
        slug: asText(row.slug) ?? "",
        icone: asText(row.icone, row.icon, row.emoji) ?? "•",
        couleur: asText(row.couleur, row.color, row.colour) ?? "#f26b1d",
        createdAt: asText(row.createdAt, row.created_at) ?? "",
      };
    });
  });

// Jeux de données de taille réduite dédiés aux analyses.
// Ils restent paginés côté API, mais demandent suffisamment de lignes pour
// produire des tendances représentatives sans charger toutes les pages.
export const useAnalyticsUsers = () =>
  useSWR(`${endpoints.users}${qs({ page: 1, limit: 100 })}`, pageFetcher<User>);
export const useAnalyticsPlans = () =>
  useSWR(`${endpoints.publicPlans}${qs({ page: 1, limit: 100 })}`, pageFetcher<Plan>);
export const useAnalyticsReports = () =>
  useSWR(`${endpoints.reports}${qs({ page: 1, limit: 100 })}`, reportsFetcher);

// ---------- ACTIONS ----------
// Après une action on rafraîchit les listes concernées (cache SWR)
const refresh = (base: string) => mutate((k) => typeof k === "string" && k.startsWith(base));

export const actions = {
  createUser: async (data: { email: string; nom: string; password?: string; role?: string; ville?: string; avatarUrl?: string; langue?: string; theme?: string; clerkId?: string }) => {
    const body = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== ""));
    await api(endpoints.users, { method: "POST", body });
    refresh(endpoints.users);
  },
  updateUser: async (id: string, data: Partial<User>) => { await api(endpoints.user(id), { method: "PATCH", body: data }); refresh(endpoints.users); },
  assignRole: async (id: string, role: string) => { await api(endpoints.userRole(id), { method: "PATCH", body: { role } }); refresh(endpoints.users); },
  deleteUser: async (id: string) => { await api(endpoints.user(id), { method: "DELETE" }); refresh(endpoints.users); },

  updatePlan: async (id: string, data: Partial<Plan>) => { await api(endpoints.plan(id), { method: "PATCH", body: data }); refresh(endpoints.plans); refresh(endpoints.publicPlans); },
  deletePlan: async (id: string) => { await api(endpoints.publicPlan(id), { method: "DELETE" }); refresh(endpoints.publicPlans); refresh(endpoints.reports); },
};
