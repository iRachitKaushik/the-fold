
export type WorkDestination = "work" | "projects";

let pending: WorkDestination | null = null;

export function markWorkReturn(
  destination: WorkDestination
) {
  pending = destination;
}

export function getWorkReturn() {
  return pending;
}

export function clearWorkReturn() {
  pending = null;
}
