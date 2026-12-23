import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date?: string | Date) {
  if (!date) return "—";
  if (typeof date === "string") {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (dateOnly) {
      const [, year, month, day] = dateOnly;
      return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }
  }
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatTime(time?: string) {
  if (!time) return "—";
  const match = /^([01]\d|2[0-3]):([0-5]\d)/.exec(time);
  if (!match) return time;
  let hour = Number(match[1]);
  const minute = match[2];
  const suffix = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${minute} ${suffix}`;
}

export function formatDateTime(date?: string | Date) {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);
  return parsed.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatCurrency(amount?: number | string) {
  const value = Number(amount || 0);
  return `৳${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export type BadgeTone =
  | "default"
  | "pending"
  | "inprogress"
  | "done"
  | "canceled"
  | "active"
  | "blocked";

export function statusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: "Pending",
    inprogress: "In Progress",
    done: "Done",
    canceled: "Canceled",
    active: "Active",
    blocked: "Blocked",
  };
  return labels[status] || status;
}

export function statusTone(status: string): BadgeTone {
  switch (status) {
    case "pending":
      return "pending";
    case "inprogress":
      return "inprogress";
    case "done":
      return "done";
    case "canceled":
      return "canceled";
    case "active":
      return "active";
    case "blocked":
      return "blocked";
    default:
      return "default";
  }
}
