// ============================================================
// Types alignés sur le schéma de BD (champs en camelCase, comme Prisma).
// password_hash et push_token ne sont volontairement PAS exposés au front.
// Enums alignés sur le schéma Prisma du backend.
// ============================================================
export type Role = "ADMIN" | "MODERATOR" | "USER" | (string & {});
export type PlanStatus = "PENDING" | "ACTIVE" | "REJECTED" | "ARCHIVED" | (string & {});
export type ReportStatus = "PENDING" | "RESOLVED" | "DISMISSED" | (string & {});
export type PlanMediaType = "PHOTO" | "VIDEO";

export interface PlanMediaItem {
  id?: string;
  type: PlanMediaType;
  position: number;
  url: string;
  publicId?: string | null;
  width?: number | null;
  height?: number | null;
  durationMs?: number | null;
  streamUrl?: string | null;
  posterUrl?: string | null;
  processingStatus?: "PROCESSING" | "READY" | "FAILED";
}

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
  budget?: string | null; whatsapp?: string | null;
  latitude: number | null; longitude: number | null; locationSource: string;
  images: string[] | null; videoUrl: string | null;
  media?: PlanMediaItem[];
  reelFormat?: "NONE" | "VIDEO" | "PHOTOS" | string;
  showInReels?: boolean;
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
  avgWatchMs?: number; retentionRate?: number;
}
export interface AdminAuditLog {
  id: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: string;
  adminId?: string;
  adminEmail?: string;
  createdAt: string;
}
export interface FeedConfigurationPayload {
  version: number;
  settings: {
    enabled: boolean;
    reelsEnabled: boolean;
    minPhotos: number;
    photoSlideDurationMs: number;
    candidateTtlSeconds: number;
    feed: {
      interestRatio: number;
      followingRatio: number;
      discoveryRatio: number;
      freshnessHalfLifeHours: number;
      freshnessWeight: number;
      popularityWeight: number;
      affinityWeight: number;
    };
    reels: {
      interestRatio: number;
      followingRatio: number;
      discoveryRatio: number;
      freshnessHalfLifeDays: number;
      minVideosPerPage: number;
      minPhotosPerPage: number;
      launchTargetSize: number;
      launchMinimumImpressions: number;
      launchCompletionRate: number;
      launchEngagementRate: number;
    };
  };
}
export interface ReelStatsPayload {
  eligible: number;
  byFormat: Array<{ format: string; count: number }>;
  videoProcessing: Array<{ status: string; count: number }>;
}
