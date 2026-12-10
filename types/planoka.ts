// ============================================================
// Types alignés sur ton schéma de BD (champs en camelCase, comme Prisma).
// password_hash et push_token ne sont volontairement PAS exposés au front.
// Enums alignés sur le schéma Prisma du backend.
// ============================================================
export type Role = "ADMIN" | "MODERATOR" | "USER" | (string & {});
export type PlanStatus = "PENDING" | "ACTIVE" | "REJECTED" | "ARCHIVED" | (string & {});
export type ReportStatus = "PENDING" | "RESOLVED" | "DISMISSED" | (string & {});

export interface User {
  id: string; clerkId: string | null; nom: string; email: string;
  avatarUrl: string | null; role: Role; langue: string; theme: string;
  ville: string | null; createdAt: string; updatedAt: string;
  _count?: {
    plans?: number;
    boosts?: number;
    favorites?: number;
    comments?: number;
    reports?: number;
    following?: number;
    followers?: number;
  };
}
export interface Category {
  id: string; nomFr: string; nomEn: string; slug: string;
  icone: string; couleur: string; createdAt: string;
}
export interface Plan {
  id: string; userId: string; titre: string; description: string; ville: string;
  latitude: number | null; longitude: number | null; locationSource: string;
  images: string[] | null; videoUrl: string | null;
  boostsCount: number; commentsCount: number; sharesCount: number;
  status: PlanStatus; isFeatured: boolean; createdAt: string; updatedAt: string;
  user?: Pick<User, "id" | "nom" | "email" | "avatarUrl">;
  categories?: Category[];
  _count?: { favorites?: number; comments?: number; boosts?: number; reports?: number };
}
export interface Report {
  id: string; planId: string; userId: string; raison: string;
  description: string | null; statut: ReportStatus; createdAt: string;
  plan?: Pick<Plan, "id" | "titre">; user?: Pick<User, "id" | "nom" | "email">;
}
export interface Paginated<T> { data: T[]; total: number; page: number; limit: number }
export interface DashboardStats {
  totalUsers: number; activePlans: number; expiredPlans: number; pendingReports: number;
  totalPlans: number; totalReports: number; totalBoosts: number; totalComments: number;
}
