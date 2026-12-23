"use client";

import { useCallback, useEffect, useState } from "react";
import { apiJson } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/require-auth";
import { Avatar, Badge, Button, Card, CardContent, DropdownMenu, PageHeader, Spinner, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { cn, statusLabel, statusTone } from "@/lib/utils";
import type { ManagedUser, PaginatedResponse } from "@/lib/types";

const STATUS_FILTERS = [
  { value: "all", label: "All users" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
] as const;

export default function AllUsersPage() {
  return (
    <RequireAuth roles={["admin"]}>
      <AllUsersContent />
    </RequireAuth>
  );
}

function AllUsersContent() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const limit = 10;

  const fetchUsers = useCallback(async () => {
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (statusFilter !== "all") query.set("status", statusFilter);
    return apiJson<PaginatedResponse<ManagedUser>>(`/api/users?${query.toString()}`);
  }, [page, statusFilter]);

  useEffect(() => {
    let active = true;
    fetchUsers()
      .then((data) => {
        if (!active) return;
        setUsers(data.data || []);
        setTotal(data.total || 0);
        setError("");
        if ((data.data || []).length === 0 && page > 1 && data.total > 0) {
          setLoading(true);
          setPage(Math.max(1, Math.ceil(data.total / limit)));
        }
      })
      .catch((err) => {
        if (!active) return;
        setUsers([]);
        setTotal(0);
        setError(err instanceof Error ? err.message : "Could not load users");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchUsers, page, limit]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchUsers();
      setUsers(data.data || []);
      setTotal(data.total || 0);
    } catch (err) {
      setUsers([]);
      setTotal(0);
      setError(err instanceof Error ? err.message : "Could not load users");
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  const updateUser = async (id: string, changes: { role?: string; status?: string }) => {
    setBusyId(id);
    setNotice(null);
    try {
      await apiJson(`/api/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      });
      setNotice({ tone: "success", text: "User updated successfully." });
      await reload();
    } catch (err) {
      setNotice({ tone: "error", text: err instanceof Error ? err.message : "Could not update user" });
    } finally {
      setBusyId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div>
      <PageHeader
        title="All Users"
        subtitle="Manage donor accounts, volunteer roles, and account access."
      />

      <Card>
        <CardContent className="pt-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => {
                  if (statusFilter !== filter.value || page !== 1) setLoading(true);
                  setStatusFilter(filter.value);
                  setPage(1);
                  setNotice(null);
                }}
                className={cn(
                  "cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  statusFilter === filter.value
                    ? "bg-red-600 text-white"
                    : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {notice && (
            <p
              role={notice.tone === "error" ? "alert" : "status"}
              className={cn(
                "mb-4 rounded-lg px-3 py-2 text-sm",
                notice.tone === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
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
          ) : users.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">No users found.</p>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Avatar</TH>
                  <TH>Email</TH>
                  <TH>Name</TH>
                  <TH>Role</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {users.map((item) => {
                  const isSelf = item.id === currentUser?.id;
                  const actions = [
                    ...(item.status === "active"
                      ? [{ label: "Block user", danger: true, onClick: () => updateUser(item.id, { status: "blocked" }) }]
                      : [{ label: "Unblock user", onClick: () => updateUser(item.id, { status: "active" }) }]),
                    ...(item.role === "donor"
                      ? [{ label: "Make volunteer", onClick: () => updateUser(item.id, { role: "volunteer" }) }]
                      : []),
                    ...(item.role !== "admin"
                      ? [{ label: "Make admin", onClick: () => updateUser(item.id, { role: "admin" }) }]
                      : []),
                  ];

                  return (
                    <TR key={item.id}>
                      <TD>
                        <Avatar src={item.avatar} name={item.name || item.email} className="h-10 w-10" />
                      </TD>
                      <TD className="font-medium text-slate-900">{item.email}</TD>
                      <TD className="text-slate-700">{item.name}</TD>
                      <TD>
                        <Badge
                          variant={item.role === "admin" ? "default" : item.role === "volunteer" ? "inprogress" : "pending"}
                        >
                          {item.role}
                        </Badge>
                      </TD>
                      <TD>
                        <Badge variant={statusTone(item.status)}>{statusLabel(item.status)}</Badge>
                      </TD>
                      <TD className="text-right">
                        {isSelf ? (
                          <span className="text-xs font-medium text-slate-400">Current account</span>
                        ) : (
                          <DropdownMenu
                            label={`Actions for ${item.name || item.email}`}
                            items={actions}
                          />
                        )}
                        {busyId === item.id && <span className="ml-2 text-xs text-slate-400">Saving…</span>}
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}

          {!loading && !error && users.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                Page {page} of {totalPages} · {total} user{total === 1 ? "" : "s"}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || busyId !== null}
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
                  disabled={page >= totalPages || busyId !== null}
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
        </CardContent>
      </Card>
    </div>
  );
}
