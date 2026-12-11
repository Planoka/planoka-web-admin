export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

let apiRequestQueue: Promise<void> = Promise.resolve();
let apiRequestsPending = 0;

async function enqueueApiRequest<T>(request: () => Promise<T>): Promise<T> {
  const isFirstRequest = apiRequestsPending === 0;
  apiRequestsPending += 1;
  const previousRequest = apiRequestQueue;
  let releaseRequest!: () => void;
  apiRequestQueue = new Promise<void>((resolve) => {
    releaseRequest = resolve;
  });

  await previousRequest;
  if (!isFirstRequest) {
    await new Promise((resolve) => setTimeout(resolve, 30));
  }

  try {
    return await request();
  } finally {
    apiRequestsPending -= 1;
    releaseRequest();
  }
}

export async function apiRaw<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const requestBody: BodyInit | undefined = options.body === undefined
    ? undefined
    : isFormData && typeof FormData !== "undefined" && options.body instanceof FormData
      ? options.body
      : JSON.stringify(options.body);

  return enqueueApiRequest(async () => {
    const res = await fetch(`/api/proxy${path}`, {
      method: options.method ?? "GET",
      headers: isFormData ? undefined : { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: requestBody,
    });

    if (res.status === 401 && typeof window !== "undefined") {
      window.location.href = "/login?expired=1";
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({})) as { message?: string | string[] };
      const message = Array.isArray(err.message) ? err.message.join(", ") : err.message;
      throw new ApiError(res.status, message ?? `Erreur ${res.status}`);
    }

    return res.status === 204 ? undefined as T : res.json() as Promise<T>;
  });
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const body = await apiRaw<unknown>(path, options);
  if (body && typeof body === "object" && !Array.isArray(body) && "success" in body && "data" in body) {
    return (body as { data: T }).data;
  }
  return body as T;
}

export const fetcher = <T,>(path: string) => api<T>(path);
