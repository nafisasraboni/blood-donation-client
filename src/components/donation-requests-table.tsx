"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiJson } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Badge, Button, Dialog, Spinner, Table, TBody, TD, TH, THead, TR, DropdownMenu } from "@/components/ui";

const FILTERS = ["all", "pending", "inprogress", "done", "canceled"] as const;

export function DonationRequestsTable({ scope }: { scope: "own" | "all" }) {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const limit = 10;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ scope, page: String(page), limit: String(limit) });
      if (status !== "all") q.set("status", status);
      const d = await apiJson<{ data: any[]; total: number }>(`/api/donation-requests?${q.toString()}`);
      setItems(d.data);
      setTotal(d.total);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [scope, page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const patchStatus = async (id: string, newStatus: string) => {
    setBusy(true);
    setNotice("");
    try {
      await apiJson(`/api/donation-requests/${id}`, { method: "PATCH", body: JSON.stringify({ status: newStatus }) });
      setNotice("Status updated");
      load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await apiJson(`/api/donation-requests/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  };

  const variant = (s: string) => (s === "pending" ? "pending" : s === "inprogress" ? "inprogress" : s === "done" ? "done" : "canceled") as any;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => {
              setStatus(f);
              setPage(1);
            }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
              status === f ? "bg-red-600 text-white" : "bg-white text-slate-600 border border-slate-300 hover:bg-slate-50"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {notice && <p className="text-sm text-emerald-600">{notice}</p>}

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-slate-500">No donation requests found.</p>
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
              <TH>Donor</TH>
              <TH>Actions</TH>
            </TR>
          </THead>
          <TBody>
            {items.map((r) => {
              const isOwner = r.requesterId === user?.id;
              const canEdit = isOwner || user?.role === "admin";
              const canDelete = isOwner || user?.role === "admin";
              const canStatus = isOwner || user?.role === "admin" || user?.role === "volunteer";
              return (
                <TR key={r.id}>
                  <TD className="font-medium text-slate-900">{r.recipientName}</TD>
                  <TD>{r.recipientDistrict}, {r.recipientUpazila}</TD>
                  <TD>{r.donationDate}</TD>
                  <TD>{r.donationTime}</TD>
                  <TD className="font-semibold text-red-600">{r.bloodGroup}</TD>
                  <TD><Badge variant={variant(r.status)}>{r.status}</Badge></TD>
                  <TD>{r.status === "inprogress" && r.donorName ? `${r.donorName} (${r.donorEmail})` : "—"}</TD>
                  <TD>
                    <div className="flex items-center gap-2">
                      <Link href={`/donation-requests/${r.id}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                      {r.status === "inprogress" && canStatus && (
                        <>
                          <Button size="sm" variant="success" disabled={busy} onClick={() => patchStatus(r.id, "done")}>Done</Button>
                          <Button size="sm" variant="destructive" disabled={busy} onClick={() => patchStatus(r.id, "canceled")}>Cancel</Button>
                        </>
                      )}
                      {(canEdit || canDelete) && (
                        <DropdownMenu
                          items={[
                            ...(canEdit ? [{ label: "Edit", onClick: () => (window.location.href = `/dashboard/edit-donation-request/${r.id}`) }] : []),
                            ...(canDelete ? [{ label: "Delete", onClick: () => setDeleteTarget(r), danger: true }] : []),
                          ]}
                        />
                      )}
                    </div>
                  </TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Page {page} · {total} result{total === 1 ? "" : "s"}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <Button variant="outline" size="sm" disabled={page * limit >= total} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      </div>

      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete donation request">
        <p className="text-sm text-slate-600">
          Are you sure you want to delete this donation request? This action cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="destructive" disabled={busy} onClick={confirmDelete}>Delete</Button>
        </div>
      </Dialog>
    </div>
  );
}
