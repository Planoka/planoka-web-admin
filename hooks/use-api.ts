"use client";
// ============================================================
// Hooks de lecture (SWR) + actions. Installation : npm i swr
// ============================================================
import useSWR, { mutate } from "swr";
import { api, apiRaw, fetcher } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { getCloudinaryImageUrl, getCloudinaryVideoPoster, getCloudinaryVideoUrl } from "@/lib/utils";
import type {
  AdminAuditLog,
  Category,
  DashboardStats,
  FeedConfigurationPayload,
  Paginated,
  Plan,
  PlanMediaItem,
  ReelStatsPayload,
  Report,
  User,
} from "@/types/planoka";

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

function withQuery(path: string, values: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const suffix = query.toString();
  return suffix ? `${path}?${suffix}` : path;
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
    totalPlans: find(f, [/^(total)?plans?(count|total)?$/, /plans?.*total|total.*plans?/]),
    totalReports: find(f, [/^(total)?reports?(count|total)?$/, /reports?.*total|total.*reports?/]),
    totalBoosts: find(f, [/^(total)?boosts?(count|total)?$/]),
    totalComments: find(f, [/^(total)?comments?(count|total)?$/]),
    activePlans: find(f, [/(active|actifs?).*plans?|plans?.*(active|actifs?)/]),
    expiredPlans: find(f, [/(expired|expires?|archived|archives?).*plans?|plans?.*(expired|expires?|archived|archives?)/]),
    pendingReports: find(f, [/(pending|attente).*(reports?|signalements?)|(reports?|signalements?).*(pending|attente)/]),
    avgWatchMs: find(f, [/^avgwatchms$/, /watchms|avgwatch/]),
    retentionRate: find(f, [/^retentionrate$/, /retention/]),
  };
}
export function useStats() {
  const r = useSWR<unknown>(endpoints.stats, fetcher);
  return { ...r, stats: normalizeStats(r.data) };
}
export const useDailySessions = () => useSWR<unknown>(endpoints.dailySessions, fetcher);
export const useGeoSessions = () => useSWR<unknown>(endpoints.geoSessions, fetcher);
export const useActiveSessions = () => useSWR<unknown>(endpoints.activeSessions, fetcher);
export const useReelStats = () => useSWR<ReelStatsPayload>(endpoints.statsReels, fetcher);
export const useFeedConfig = () => useSWR<FeedConfigurationPayload>(endpoints.feedConfig, fetcher);
export const useMe = () => useSWR<Partial<User>>(endpoints.me, fetcher);
export function useUsers(page = 1, q = "", role = "") {
  return useAllUsers({ page, limit: 10, search: q.trim() || undefined, role: role || undefined });
}
export const useAllUsers = (params: {
  page?: number;
  limit?: number;
  role?: string;
  search?: string;
  ville?: string;
} = {}) => useSWR(
  withQuery(endpoints.users, params),
  pageFetcher<User>,
);
function normalizePlan(value: unknown): Plan {
  const row = (isObj(value) ? value : {}) as Record<string, unknown>;
  const rawMedia = Array.isArray(row.media) ? row.media : [];
  const media: PlanMediaItem[] = rawMedia
    .filter((item): item is Record<string, unknown> => isObj(item) && typeof item.url === "string" && item.url.length > 0)
    .map((item, idx): PlanMediaItem => {
      const type = String(item.type).toUpperCase() === "VIDEO" ? "VIDEO" : "PHOTO";
      const rawUrl = String(item.url);
      const url = type === "VIDEO"
        ? (getCloudinaryVideoUrl(rawUrl) ?? rawUrl)
        : (getCloudinaryImageUrl(rawUrl, 960) ?? rawUrl);
      const rawPoster = asText(item.posterUrl) ?? null;
      const posterUrl = type === "VIDEO"
        ? (getCloudinaryImageUrl(rawPoster, 640) ?? getCloudinaryVideoPoster(rawUrl) ?? null)
        : null;
      return {
        id: asText(item.id),
        type,
        position: typeof item.position === "number" ? item.position : idx,
        url,
        publicId: asText(item.publicId) ?? null,
        width: typeof item.width === "number" ? item.width : null,
        height: typeof item.height === "number" ? item.height : null,
        durationMs: typeof item.durationMs === "number" ? item.durationMs : null,
        streamUrl: asText(item.streamUrl) ?? null,
        posterUrl,
        processingStatus: asText(item.processingStatus) as PlanMediaItem["processingStatus"],
      };
    })
    .sort((a, b) => a.position - b.position);

  const mediaPhotos = media.filter((m) => m.type === "PHOTO").map((m) => m.url);
  const legacyImages = Array.isArray(row.images)
    ? row.images
        .filter((img): img is string => typeof img === "string" && img.length > 0)
        .map((img) => getCloudinaryImageUrl(img, 960) ?? img)
    : [];
  const images = mediaPhotos.length > 0 ? mediaPhotos : legacyImages.length > 0 ? legacyImages : null;
  const videoItem = media.find((m) => m.type === "VIDEO");
  const rawVideoUrl = videoItem?.url ?? asText(row.videoUrl, row.video_url) ?? null;
  const videoUrl = rawVideoUrl ? (getCloudinaryVideoUrl(rawVideoUrl) ?? rawVideoUrl) : null;

  return {
    ...(row as unknown as Plan),
    media,
    images,
    videoUrl,
  };
}

export const useAllPlans = (page = 1, limit = 20, status?: string, search?: string, format?: string) =>
  useSWR(withQuery(endpoints.plans, { page, limit, status, search, format }), async (path: string) => {
    const res = await pageFetcher<unknown>(path);
    return { ...res, data: res.data.map(normalizePlan) };
  });
export const useAdminPlans = (page = 1, status?: string, search?: string, format?: string) =>
  useAllPlans(page, 10, status, search, format);
export function usePlanCounts() {
  return useSWR("admin-plan-counts", async () => {
    const statuses = ["PENDING", "ACTIVE", "REJECTED", "ARCHIVED"] as const;
    const counts = await Promise.all(statuses.map((status) =>
      pageFetcher<Plan>(withQuery(endpoints.plans, { page: 1, limit: 1, status }))
    ));
    return Object.fromEntries(statuses.map((status, index) => [status, counts[index].total])) as Record<typeof statuses[number], number>;
  });
}
export const usePlan = (id: string | null) =>
  useSWR(id ? endpoints.publicPlan(id) : null, (path: string) => fetcher<unknown>(path).then(normalizePlan));
export const usePlans = (page = 1) => useAllPlans(page, 100);
function asText(...values: unknown[]) {
  return values.find((value): value is string => typeof value === "string" && value.length > 0);
}
function normalizeUser(value: unknown): User {
  const row = isObj(value) && isObj(value.user) ? value.user : value;
  if (!isObj(row)) throw new Error("Le profil utilisateur renvoyé par l’API est invalide.");

  const id = asText(row.id, row._id, row.userId);
  const nom = asText(row.nom, row.name, row.fullName);
  const email = asText(row.email);
  if (!id || !nom || !email) {
    throw new Error("Le profil utilisateur renvoyé par l’API est incomplet.");
  }

  return {
    id,
    nom,
    email,
    clerkId: asText(row.clerkId, row.clerk_id) ?? null,
    avatarUrl: getCloudinaryImageUrl(asText(row.avatarUrl, row.avatar_url, row.photoUrl), 160, "fill") ?? null,
    role: asText(row.role) ?? "USER",
    langue: asText(row.langue, row.language) ?? "",
    theme: asText(row.theme) ?? "",
    ville: asText(row.ville, row.city) ?? null,
    createdAt: asText(row.createdAt, row.created_at) ?? "",
    updatedAt: asText(row.updatedAt, row.updated_at) ?? "",
    _count: isObj(row._count) ? {
      plans: num(row._count.plans, 0),
      boosts: num(row._count.boosts, 0),
      favorites: num(row._count.favorites, 0),
      comments: num(row._count.comments, 0),
      reports: num(row._count.reports, 0),
      following: num(row._count.following, 0),
      followers: num(row._count.followers, 0),
    } : undefined,
  };
}
export const useUser = (id: string | null) =>
  useSWR(id ? endpoints.user(id) : null, (path: string) => api<unknown>(path).then(normalizeUser));

function normalizeReport(value: unknown): Report {
  const row = isObj(value) ? value : {};
  const plan = isObj(row.plan) ? row.plan : undefined;
  const user = isObj(row.user) ? row.user : undefined;
  const rawStatus = asText(row.statut, row.status, row.state) ?? "INCONNU";
  const status = rawStatus.toLocaleUpperCase("fr");
  const statut = ["PENDING", "WAITING", "EN ATTENTE"].includes(status) ? "PENDING"
    : ["RESOLVED", "PROCESSED", "DONE", "TREATED"].includes(status) ? "RESOLVED"
    : ["REJECTED", "DECLINED", "DISMISSED"].includes(status) ? "DISMISSED"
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
export const useAdminLogs = (limit = 50) =>
  useSWR(withQuery(endpoints.logs, { limit }), (path: string) => fetcher<AdminAuditLog[]>(path));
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

// ---------- ACTIONS ----------
// Après une action on rafraîchit les listes concernées (cache SWR)
const refresh = (base: string) => mutate((k) => typeof k === "string" && k.startsWith(base));

export const actions = {
  uploadMedia: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api<{ url: string; publicId: string }>(endpoints.upload, { method: "POST", body: formData });
  },
  deleteMedia: async (publicIds: string[]) =>
    api<{ deleted: Array<{ publicId: string; result?: string; error?: string }> }>(
      endpoints.deleteMedia,
      { method: "POST", body: { publicIds } },
    ),
  createUser: async (data: {
    email: string;
    nom: string;
    role: User["role"];
    clerkId?: string;
    password?: string;
    ville?: string;
    avatarUrl?: string;
    langue?: string;
    theme?: string;
  }) => {
    await api(endpoints.users, { method: "POST", body: data });
    await refresh(endpoints.users);
  },
  updateUser: async (id: string, data: {
    email?: string;
    nom?: string;
    role?: User["role"];
    ville?: string;
    password?: string;
    avatarUrl?: string;
    langue?: string;
    theme?: string;
  }) => {
    await api(endpoints.user(id), { method: "PATCH", body: data });
    await refresh(endpoints.users);
    await mutate(endpoints.user(id));
  },
  assignRole: async (id: string, role: string) => {
    await api(endpoints.userRole(id), { method: "PATCH", body: { role } });
    await refresh(endpoints.users);
    await mutate(endpoints.user(id));
  },
  deleteUser: async (id: string) => {
    await api(endpoints.user(id), { method: "DELETE" });
    await refresh(endpoints.users);
  },

  updatePlan: async (id: string, data: { status?: Plan["status"]; isFeatured?: boolean }) => {
    await api(endpoints.plan(id), { method: "PATCH", body: data });
    await refresh(endpoints.plans);
    await mutate("admin-plan-counts");
    await mutate(endpoints.publicPlan(id));
  },
  deletePlan: async (id: string) => {
    await api(endpoints.plan(id), { method: "DELETE" });
    await refresh(endpoints.plans);
    await mutate("admin-plan-counts");
  },
  createCategory: async (data: { nomFr: string; nomEn: string; slug?: string; icone?: string; couleur?: string }) => {
    await api(endpoints.categories, { method: "POST", body: data });
    await mutate(endpoints.categories);
  },
  updateCategory: async (id: string, data: { nomFr?: string; nomEn?: string; slug?: string; icone?: string; couleur?: string }) => {
    await api(endpoints.category(id), { method: "PATCH", body: data });
    await mutate(endpoints.categories);
  },
  deleteCategory: async (id: string) => {
    await api(endpoints.category(id), { method: "DELETE" });
    await mutate(endpoints.categories);
  },
  updateReport: async (id: string, data: { status: "PENDING" | "RESOLVED" | "DISMISSED"; rejectPlan?: boolean }) => {
    await api(endpoints.report(id), { method: "PATCH", body: data });
    await refresh(endpoints.reports);
    await refresh(endpoints.plans);
    await mutate("admin-plan-counts");
  },
  updateFeedConfig: async (settings: FeedConfigurationPayload["settings"]) => {
    const updated = await api<FeedConfigurationPayload>(endpoints.feedConfig, {
      method: "PATCH",
      body: settings,
    });
    await mutate(endpoints.feedConfig, updated, false);
    return updated;
  },
  updateMe: async (data: { nom?: string; ville?: string; langue?: "fr" | "en" }) => {
    const updated = await api<User>(endpoints.me, { method: "PATCH", body: data });
    await mutate(endpoints.me, updated, false);
    return updated;
  },
  changePassword: async (data: { currentPassword: string; newPassword: string }) =>
    api<{ success: boolean; message: string }>(endpoints.mePassword, { method: "PATCH", body: data }),
  cleanupEvents: async () =>
    api<{ success: boolean; deletedCount: number; retentionDays: number }>(endpoints.cleanupEvents, {
      method: "DELETE",
    }),
  refreshFeed: async () => api<{ success: boolean; message: string }>(endpoints.refreshFeed, { method: "POST" }),
};
