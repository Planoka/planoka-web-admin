type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findRows(value: unknown, depth = 0): unknown[] {
  if (Array.isArray(value)) return value;
  if (!isRecord(value) || depth > 4) return [];
  for (const key of ["data", "items", "results", "rows", "sessions", "cities", "users", "records"]) {
    const result = findRows(value[key], depth + 1);
    if (result.length || Array.isArray(value[key])) return result;
  }
  return [];
}

function text(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function number(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return undefined;
}

export function normalizeDailySessions(value: unknown) {
  return findRows(value).flatMap((item) => {
    if (!isRecord(item)) return [];
    const sessions = number(item.sessions ?? item.activeUsers ?? item.count ?? item.total ?? item.value);
    if (sessions === undefined) return [];
    return [{
      date: text(item.date ?? item.day ?? item.label ?? item.createdAt, "—"),
      sessions,
    }];
  });
}

export function normalizeGeoSessions(value: unknown) {
  return findRows(value).flatMap((item) => {
    if (!isRecord(item)) return [];
    const sessions = number(item.sessions ?? item.count ?? item.total ?? item.value);
    if (sessions === undefined) return [];
    return [{
      city: text(item.city ?? item.ville ?? item.name ?? item.label, "Autre"),
      sessions,
      percent: number(item.percent ?? item.percentage ?? item.pourcentage),
    }];
  });
}

export function normalizeActiveSessions(value: unknown) {
  return findRows(value).flatMap((item) => {
    if (!isRecord(item)) return [];
    return [{
      name: text(item.nom ?? item.name ?? item.fullName, "Utilisateur"),
      avatarUrl: text(item.avatarUrl ?? item.avatar_url, ""),
    }];
  });
}
