"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Clock, Droplet, MapPin } from "lucide-react";
import { apiJson } from "@/lib/api";
import { Badge, Button, ButtonLink, Card, CardContent, Spinner } from "@/components/ui";
import { formatDate, formatTime } from "@/lib/utils";
import type { PublicDonationRequest } from "@/lib/types";

const PAGE_SIZE = 9;

export default function DonationRequestsPage() {
  const [items, setItems] = useState<PublicDonationRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPage = useCallback(async () => {
    const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    return apiJson<{ data: PublicDonationRequest[]; total: number }>(
      `/api/donation-requests/public?${query.toString()}`
    );
  }, [page]);

  useEffect(() => {
    let active = true;
    fetchPage()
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
  }, [fetchPage]);

  const reload = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchPage();
      setItems(data.data || []);
      setTotal(data.total || 0);
    } catch (err) {
      setItems([]);
      setTotal(0);
      setError(err instanceof Error ? err.message : "Could not load donation requests");
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="mx-auto mb-9 max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-600">Open requests</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Pending Donation Requests
        </h1>
        <p className="mt-3 text-slate-600">
          These requests are waiting for a generous donor like you. Open a request to see full
          details and offer help.
        </p>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center">
          <p className="text-sm text-red-700">{error}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={reload}>
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Droplet size={22} />
          </div>
          <p className="font-medium text-slate-800">No pending donation requests right now</p>
          <p className="mt-1 text-sm text-slate-500">Please check back again soon.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card key={item.id} className="flex h-full flex-col">
                <CardContent className="flex flex-1 flex-col p-5">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Recipient
                      </p>
                      <h2 className="mt-0.5 truncate text-lg font-semibold text-slate-900">
                        {item.recipientName}
                      </h2>
                    </div>
                    <Badge className="shrink-0 bg-red-100 text-red-700">
                      <Droplet size={12} className="mr-1" /> {item.bloodGroup}
                    </Badge>
                  </div>

                  <div className="space-y-2.5 text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <MapPin size={15} className="shrink-0 text-red-500" />
                      <span className="truncate">
                        {item.recipientDistrict}, {item.recipientUpazila}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CalendarDays size={15} className="shrink-0 text-red-500" />
                      {formatDate(item.donationDate)}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock size={15} className="shrink-0 text-red-500" />
                      {formatTime(item.donationTime)}
                    </p>
                  </div>

                  <div className="mt-auto pt-5">
                    <ButtonLink
                      href={`/donation-requests/${item.id}`}
                      variant="outline"
                      className="w-full"
                    >
                      View Details
                    </ButtonLink>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                Page {page} of {totalPages} · {total} pending request{total === 1 ? "" : "s"}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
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
                  disabled={page >= totalPages}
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
        </>
      )}
    </div>
  );
}
