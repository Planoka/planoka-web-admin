// ============================================================
// Routes relatives à la racine API; le proxy ajoute /admin aux routes d’administration.
// ============================================================
export const endpoints = {
  login: "/login",
  me: "/me",
  mePassword: "/me/password",
  stats: "/stats",
  dailySessions: "/stats/sessions/daily",
  geoSessions: "/stats/sessions/geo",
  activeSessions: "/stats/sessions/active",
  statsReels: "/stats/reels",
  feedConfig: "/feed/config",
  users: "/users",
  user: (id: string) => `/users/${encodeURIComponent(id)}`,
  userRole: (id: string) => `/users/${encodeURIComponent(id)}/role`,
  plans: "/plans",
  plan: (id: string) => `/plans/${encodeURIComponent(id)}`,
  publicPlan: (id: string) => `/public/plans/${encodeURIComponent(id)}`,
  reports: "/reports",
  report: (id: string) => `/reports/${encodeURIComponent(id)}`,
  logs: "/logs",

  categories: "/categories",
  category: (id: string) => `/categories/${encodeURIComponent(id)}`,
  upload: "/upload",
  deleteMedia: "/upload/delete",
  refreshFeed: "/feed/refresh",
  cleanupEvents: "/events/cleanup",
} as const;
