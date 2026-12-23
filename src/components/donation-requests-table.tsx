"use client";

import { useCallback, useEffect, useState } from "react";
import { apiJson } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  Select,
  Spinner,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@/components/ui";
import { cn, formatDate, formatTime, statusLabel, statusTone } from "@/lib/utils";
import type { DonationRequest } from "@/lib/types";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
] as const;

const STATUS_OPTIONS = ["pending", "inprogress", "done", "canceled"] as const;

interface DonationRequestsTableProps {
  scope: "own" | "all";
  pageSize?: number;
  hideFilters?: boolean;
  hidePagination?: boolean;
  hideWhenEmpty?: boolean;
  title?: string;
  showViewAll?: boolean;
}

export function DonationRequestsTable({
  scope,
  pageSize = 10,
  hideFilters = false,
  hidePagination = false,
  hideWhenEmpty = false,
  title,
  showViewAll = false,
}: DonationRequestsTableProps) {
  const { user } = useAuth();
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const fetchRequests = useCallback(async () => {
    const query = new URLSearchParams({
      scope,
      page: String(page),
      limit: String(pageSize),
    });
    if (status !== "all") query.set("status", status);
    return apiJson<{ data: DonationRequest[]; total: number }>(
      `/api/donation-requests?${query.toString()}`
    );
  }, [scope, page, status, pageSize]);

  useEffect(() => {
    let active = true;
    fetchRequests()
      .then((data) => {
        if (!active) return;
        setItems(data.data || []);
        setTotal(data.total || 0);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setItems([]);
        setTotal(0);
        setError(err instanceof Error ? err.message : "Could not load donation requests");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchRequests]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchRequests();
      setItems(data.data || []);
      setTotal(data.total || 0);
    } catch (err) {
      setItems([]);
      setTotal(0);
      setError(err instanceof Error ? err.message : "Could not load donation requests");
    } finally {
      setLoading(false);
    }
  }, [fetchRequests]);

  const patchStatus = async (id: string, newStatus: string) => {
    setBusy(true);
    setNotice(null);
    try {
      await apiJson(`/api/donation-requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      setNotice({ tone: "success", text: "Donation status updated." });
      await reload();
    } catch (err) {
      setNotice({ tone: "error", text: err instanceof Error ? err.message : "Update failed" });
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    setNotice(null);
    try {
      await apiJson(`/api/donation-requests/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      setNotice({ tone: "success", text: "Donation request deleted." });
      if (items.length === 1 && page > 1) {
        setLoading(true);
        setPage((current) => current - 1);
      } else {
        await reload();
      }
    } catch (err) {
      setDeleteTarget(null);
      setNotice({ tone: "error", text: err instanceof Error ? err.message : "Delete failed" });
    } finally {
      setBusy(false);
    }
  };

  if (hideWhenEmpty && !loading && !error && items.length === 0) {
    return null;
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const showHeader = Boolean(title);

  return (
    <Card>
      {showHeader && (
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          {title ? <CardTitle>{title}</CardTitle> : <span />}
        </CardHeader>
      )}

      <CardContent className={cn(showHeader && "pt-4")}>
        {!hideFilters && (
          <div className="mb-4 flex flex-wrap gap-2">
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => {
                  if (status !== filter.value || page !== 1) setLoading(true);
                  setStatus(filter.value);
                  setPage(1);
                  setNotice(null);
                }}
                className={cn(
                  "cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  status === filter.value
                    ? "bg-red-600 text-white"
                    : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        )}

        {notice && (
          <p
            role={notice.tone === "error" ? "alert" : "status"}
            className={cn(
              "mb-4 rounded-lg px-3 py-2 text-sm",
              notice.tone === "success"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            )}
          >
            {notice.text}
          </p>
        )}

        {loading ? (
          <Spinner />
        ) : error ? (
          <div className="py-10 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => reload()}>
              Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">No donation requests found.</p>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Recipient</TH>
                <TH>Location</TH>
                <TH>Date</TH>
                <TH>Time</TH>
                <TH>Blood</TH>
                <TH>Status</TH>
                <TH>Donor Info</TH>
                <TH>Actions</TH>
              </TR>
            </THead>
            <TBody>
              {items.map((item) => {
                const isOwner = item.requesterId === user?.id;
                const canManage =
                  user?.role === "admin" || (user?.role === "donor" && isOwner);
                const canUpdateStatus = user?.role === "admin" || user?.role === "volunteer";
                const canMarkDoneOrCancel =
                  user?.role === "donor" && isOwner && item.status === "inprogress";

                return (
                  <TR key={item.id}>
                    <TD className="font-medium text-slate-900">{item.recipientName}</TD>
                    <TD className="text-slate-600">
                      {item.recipientDistrict}, {item.recipientUpazila}
                    </TD>
                    <TD className="whitespace-nowrap text-slate-600">{formatDate(item.donationDate)}</TD>
                    <TD className="whitespace-nowrap text-slate-600">{formatTime(item.donationTime)}</TD>
                    <TD>
                      <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-bold text-red-700">
                        {item.bloodGroup}
                      </span>
                    </TD>
                    <TD>
                      <Badge variant={statusTone(item.status)}>{statusLabel(item.status)}</Badge>
                    </TD>
                    <TD>
                      {item.donorName ? (
                        <div className="min-w-[150px]">
                          <p className="text-sm font-medium text-slate-900">{item.donorName}</p>
                          <p className="text-xs text-slate-500">{item.donorEmail}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </TD>
                    <TD>
                      <div className="flex min-w-[220px] flex-wrap items-center gap-2">
                        <ButtonLink
                          href={`/donation-requests/${item.id}`}
                          variant="outline"
                          size="sm"
                        >
                          View
                        </ButtonLink>

                        {canUpdateStatus && (
                          <Select
                            aria-label={`Update status for ${item.recipientName}`}
                            value={item.status}
                            disabled={busy}
                            onChange={(event) => patchStatus(item.id, event.target.value)}
                            className="h-8 w-32 py-1 text-xs"
                          >
                            {STATUS_OPTIONS.map((option) => (
                              <option key={option} value={option}>
                                {statusLabel(option)}
                              </option>
                            ))}
                          </Select>
                        )}

                        {canMarkDoneOrCancel && (
                          <>
                            <Button
                              size="sm"
                              variant="success"
                              disabled={busy}
                              onClick={() => patchStatus(item.id, "done")}
                            >
                              Done
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={busy}
                              onClick={() => patchStatus(item.id, "canceled")}
                            >
                              Cancel
                            </Button>
                          </>
                        )}

                        {canManage && (
                          <>
                            <ButtonLink
                              href={`/dashboard/edit-donation-request/${item.id}`}
                              variant="outline"
                              size="sm"
                            >
                              Edit
                            </ButtonLink>
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={busy}
                              onClick={() => setDeleteTarget(item)}
                            >
                              Delete
                            </Button>
                          </>
                        )}
                      </div>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}

        {!hidePagination && !loading && !error && items.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              Page {page} of {totalPages} · {total} result{total === 1 ? "" : "s"}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || busy}
                onClick={() => {
                  setLoading(true);
                  setPage((current) => current - 1);
                }}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || busy}
                onClick={() => {
                  setLoading(true);
                  setPage((current) => current + 1);
                }}
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {showViewAll && !loading && !error && items.length > 0 && (
          <div className="mt-5">
            <ButtonLink href="/dashboard/my-donation-requests" variant="outline">
              View my all request
            </ButtonLink>
          </div>
        )}
      </CardContent>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete donation request"
      >
        <p className="text-sm leading-6 text-slate-600">
          Are you sure you want to delete the donation request for{" "}
          <span className="font-semibold text-slate-900">{deleteTarget?.recipientName}</span>? This
          action cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Keep request
          </Button>
          <Button variant="destructive" disabled={busy} onClick={confirmDelete}>
            {busy ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </Dialog>
    </Card>
  );
}
