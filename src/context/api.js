const base = import.meta.env?.VITE_API_BASE_URL || "/api";
let refreshing;
export async function api(path, method = "GET", data, retry = true) {
  const form = data instanceof FormData;
  const res = await fetch(base + path, {
    credentials: "include",
    method,
    headers: {
      "X-PicPath": "1",
      ...(!form && data ? { "Content-Type": "application/json" } : {}),
    },
    body: form ? data : JSON.stringify(data),
    signal: AbortSignal.timeout(12000),
  });
  if (
    res.status === 401 &&
    retry &&
    !["/auth/login", "/auth/signup", "/auth/refresh"].includes(path)
  ) {
    refreshing ??= api("/auth/refresh", "POST").finally(
      () => (refreshing = null),
    );
    await refreshing;
    return api(path, method, data, false);
  }
  const result = await res.json().catch(() => ({}));
  if (!res.ok)
    throw Object.assign(Error(result.error || "Service unavailable"), {
      status: res.status,
    });
  return result;
}
export const KEY = "picpath-guest-v2";
const lists = [
  "savedLocations",
  "favoritePoses",
  "favorites",
  "savedIdeas",
  "collections",
  "recentLocations",
];
export function migrate(account) {
  const raw = localStorage.getItem(KEY);
  if (!raw) return;
  const guest = JSON.parse(raw),
    state = structuredClone(account.state);
  for (const k of lists) state[k] = [...new Set([...state[k], ...guest[k]])];
  for (const k of ["plans", "gallery"])
    for (const item of guest[k]) {
      const match = state[k].find((x) => x.id === item.id);
      if (!match) state[k].push(item);
      else if (JSON.stringify(match) !== JSON.stringify(item))
        throw Error("Conflicting guest item. Both copies have been kept.");
    }
  if (
    JSON.stringify(state) === JSON.stringify(account.state) ||
    !confirm(
      "Merge guest saves, plans, collections and photos into " +
        account.email +
        "? Synced items will leave this browser’s guest workspace.",
    )
  )
    return;
  return save(account, state).then((saved) => {
    if (localStorage.getItem(KEY) === raw) {
      for (const k of [...lists, "plans", "gallery"]) guest[k] = [];
      localStorage.setItem(KEY, JSON.stringify(guest));
    }
    return saved;
  });
}
export async function save(account, data) {
  const state = structuredClone(data);
  async function upload(url) {
    if (!url?.startsWith("data:image/")) return url;
    const form = new FormData();
    form.append("photo", await (await fetch(url)).blob(), "photo.jpg");
    return (await api("/photos", "POST", form)).src;
  }
  for (const item of state.gallery) item.src = await upload(item.src);
  state.profile.avatar = await upload(state.profile.avatar);
  return api("/workspace", "PUT", { id: account.id, rev: account.rev, state });
}
