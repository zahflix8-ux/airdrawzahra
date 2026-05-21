const USER_ID_KEY = "lym_user_id";
const USER_NAME_KEY = "lym_user_name";

function randomId(): string {
  return `user_${Math.random().toString(36).slice(2, 11)}`;
}

export function getOrCreateUserId(): string {
  if (typeof window === "undefined") return "server";
  let id = localStorage.getItem(USER_ID_KEY);
  if (!id) {
    id = randomId();
    localStorage.setItem(USER_ID_KEY, id);
  }
  return id;
}

export function getUserName(): string {
  if (typeof window === "undefined") return "Guest";
  return localStorage.getItem(USER_NAME_KEY) ?? "";
}

export function setUserName(name: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_NAME_KEY, name.trim() || "Guest");
}

export function getDisplayName(): string {
  const name = getUserName();
  return name || "Guest";
}
