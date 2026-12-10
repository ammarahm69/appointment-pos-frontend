import type { AppointmentStatus } from "../types";

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{status.replace("_", " ")}</span>;
}
