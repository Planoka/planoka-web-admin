// ============================================================
// Mini-store pour les notifications (toasts) et les confirmations.
// Utilisable partout : toast.success("..."), await askConfirm("...")
// ============================================================
export interface Toast { id: number; kind: "success" | "error"; message: string }
export interface FeedbackState { toasts: Toast[]; confirm: { message: string } | null }

let state: FeedbackState = { toasts: [], confirm: null };
let resolver: ((v: boolean) => void) | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const SERVER: FeedbackState = { toasts: [], confirm: null };

const set = (patch: Partial<FeedbackState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

export const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const getSnapshot = () => state;
export const getServerSnapshot = () => SERVER;

function push(kind: Toast["kind"], message: string) {
  const id = nextId++;
  set({ toasts: [...state.toasts, { id, kind, message }] });
  // Le toast disparaît tout seul après 4 secondes
  setTimeout(() => set({ toasts: state.toasts.filter((t) => t.id !== id) }), 4000);
}

export const toast = {
  success: (m: string) => push("success", m),
  error: (m: string) => push("error", m),
};

// Ouvre la fenêtre de confirmation et attend la réponse (true = confirmé)
export function askConfirm(message: string): Promise<boolean> {
  return new Promise((res) => { resolver = res; set({ confirm: { message } }); });
}
export function resolveConfirm(v: boolean) {
  resolver?.(v);
  resolver = null;
  set({ confirm: null });
}
