export type PlaneStatus = "delivered" | "sent";

export const PLANE_EVENT = "portfolio:plane";
const KEY = "mm-plane-status";

export function announcePlane(status: PlaneStatus) {
  try {
    if (status === "delivered" && sessionStorage.getItem(KEY) === "sent") return;
    sessionStorage.setItem(KEY, status);
  } catch {}
  window.dispatchEvent(new CustomEvent(PLANE_EVENT, { detail: status }));
}

export function readPlaneStatus(): PlaneStatus | null {
  try {
    const v = sessionStorage.getItem(KEY);
    return v === "delivered" || v === "sent" ? v : null;
  } catch {
    return null;
  }
}

export function subscribePlane(cb: () => void) {
  window.addEventListener(PLANE_EVENT, cb);
  return () => window.removeEventListener(PLANE_EVENT, cb);
}
