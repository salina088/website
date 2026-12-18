export type EnrollStatus = "new" | "contacted" | "enrolled" | "archived";

export interface EnrollItem {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  course: string;
  programId?: string;
  message?: string;
  status: EnrollStatus;
  adminNotes?: string;
  createdAt?: string;
}

export interface EnrollCounts {
  all: number;
  new: number;
  contacted: number;
  enrolled: number;
  archived: number;
}

export const ENROLL_STATUSES: EnrollStatus[] = [
  "new",
  "contacted",
  "enrolled",
  "archived",
];

export function isValidEnrollStatus(value: unknown): value is EnrollStatus {
  return (
    typeof value === "string" &&
    ENROLL_STATUSES.includes(value as EnrollStatus)
  );
}

export function sanitizeEnrollNotes(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 1000);
}