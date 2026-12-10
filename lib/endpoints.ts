// ============================================================
// TOUTES les routes du backend ici. Le préfixe /api est ajouté par lib/api.ts.
//   ✅ confirmée  = testée sur planoka-api.vercel.app
//   ⚠️ à vérifier = hypothèse
// ============================================================
export const endpoints = {
  // ✅ Connexion admin (champs attendus : email, password)
  login: "/admin/login",

  // ✅ Existent (réponse 401 sans token)
  stats: "/admin/stats",
  users: "/admin/users",
  user: (id: string) => `/admin/users/${id}`,
  userRole: (id: string) => `/admin/users/${id}/role`,
  plans: "/admin/plans",
  plan: (id: string) => `/admin/plans/${id}`,
  publicPlans: "/plans",
  publicPlan: (id: string) => `/plans/${id}`,
  reports: "/admin/reports",
  report: (id: string) => `/admin/reports/${id}`,

  // ✅ Lecture des catégories (publique)
  categories: "/categories",
} as const;
