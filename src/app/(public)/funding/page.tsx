"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, HandCoins } from "lucide-react";
import { apiJson } from "@/lib/api";
import { RequireAuth } from "@/components/require-auth";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  Input,
  Label,
  PageHeader,
  Spinner,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@/components/ui";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { FundingRecord } from "@/lib/types";

const QUICK_AMOUNTS = [100, 500, 1000];

export default function FundingPage() {
  return (
    <RequireAuth>
      <Funding />
    </RequireAuth>
  );
}

function Funding() {
  const [funds, setFunds] = useState<FundingRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState("");

  const fetchFunds = useCallback(async () => {
    return apiJson<{ data: FundingRecord[]; total: number }>("/api/funding");
  }, []);

  useEffect(() => {
    let active = true;
    fetchFunds()
      .then((response) => {
        if (!active) return;
        setFunds(response.data || []);
        setTotal(response.total || 0);
        setLoadError("");
      })
      .catch((err) => {
        if (!active) return;
        setFunds([]);
        setTotal(0);
        setLoadError(err instanceof Error ? err.message : "Could not load funding history");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchFunds]);

  const reload = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const response = await fetchFunds();
      setFunds(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      setFunds([]);
      setTotal(0);
      setLoadError(err instanceof Error ? err.message : "Could not load funding history");
    } finally {
      setLoading(false);
    }
  };

  const giveFund = async () => {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setPayError("Please enter a valid amount.");
      return;
    }

    setBusy(true);
    setPayError("");
    try {
      const response = await apiJson<{ data: { gatewayUrl: string } }>("/api/funding/initiate", {
        method: "POST",
        body: JSON.stringify({ amount: numericAmount }),
      });
      window.location.assign(response.data.gatewayUrl);
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "Payment could not be started");
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <PageHeader
        title="Funding"
        subtitle="Support LifeDrop's blood donation initiatives with a small contribution."
        actions={
          <Button onClick={() => setOpen(true)}>
            <HandCoins size={16} /> Give Fund
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <HandCoins size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total funds raised</p>
              <p className="text-2xl font-bold text-slate-900">{formatCurrency(total)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Completed contributions</p>
              <p className="text-2xl font-bold text-slate-900">{funds.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Funding history</CardTitle>
          <p className="mt-1 text-sm text-slate-500">
            Every completed contribution from the LifeDrop community.
          </p>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Spinner />
          ) : loadError ? (
            <div className="py-10 text-center">
              <p className="text-sm text-red-600">{loadError}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
                Retry
              </Button>
            </div>
          ) : funds.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No funds yet. Be the first supporter.</p>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Name</TH>
                  <TH>Amount</TH>
                  <TH>Funding Date</TH>
                </TR>
              </THead>
              <TBody>
                {funds.map((item) => (
                  <TR key={item.id}>
                    <TD className="font-medium text-slate-900">{item.userName}</TD>
                    <TD className="font-semibold text-emerald-700">{formatCurrency(item.amount)}</TD>
                    <TD className="text-slate-600">{formatDateTime(item.createdAt)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={open}
        onClose={() => {
          if (busy) return;
          setOpen(false);
          setPayError("");
        }}
        title="Give a fund"
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="fund-amount">Amount (BDT)</Label>
            <Input
              id="fund-amount"
              type="number"
              min={1}
              step="1"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAmount(String(value))}
                className="cursor-pointer rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                ৳{value}
              </button>
            ))}
          </div>

          <p className="rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
            You will be redirected to the secure SSLCommerz checkout to complete your contribution.
          </p>

          {payError && (
            <p role="alert" className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">
              {payError}
            </p>
          )}

          <Button onClick={giveFund} disabled={busy || !amount} className="w-full">
            {busy ? "Redirecting to payment…" : "Proceed to payment"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
