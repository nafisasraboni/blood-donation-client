"use client";

import { useEffect, useState } from "react";
import { apiJson } from "@/lib/api";
import { RequireAuth } from "@/components/require-auth";
import { Badge, Button, Card, CardContent, Dialog, Input, Label, Spinner, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export default function FundingPage() {
  return <RequireAuth><Funding /></RequireAuth>;
}

function Funding() {
  const [funds, setFunds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    apiJson<{ data: any[] }>("/api/funding")
      .then((d) => setFunds(d.data))
      .catch(() => setFunds([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const giveFund = async () => {
    setBusy(true);
    setError("");
    try {
      const d = await apiJson<{ data: { gatewayUrl: string } }>("/api/funding/initiate", {
        method: "POST",
        body: JSON.stringify({ amount: Number(amount) }),
      });
      window.location.href = d.data.gatewayUrl;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed to start");
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Funding</h1>
          <p className="mt-2 text-slate-600">Support our blood donation initiatives with a small contribution.</p>
        </div>
        <Button onClick={() => setOpen(true)}>Give Fund</Button>
      </div>

      <Card>
        <CardContent>
          {loading ? (
            <Spinner />
          ) : funds.length === 0 ? (
            <p className="py-8 text-center text-slate-500">No funds yet.</p>
          ) : (
            <Table>
              <THead>
                <TR><TH>Name</TH><TH>Amount</TH><TH>Date</TH><TH>Status</TH></TR>
              </THead>
              <TBody>
                {funds.map((f) => (
                  <TR key={f.id}>
                    <TD className="font-medium text-slate-900">{f.userName}</TD>
                    <TD>৳{f.amount}</TD>
                    <TD>{formatDateTime(f.createdAt)}</TD>
                    <TD>
                      <Badge variant={f.status === "success" ? "done" : f.status === "pending" ? "pending" : "canceled"}>
                        {f.status}
                      </Badge>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} title="Give a fund">
        <div className="space-y-4">
          <div>
            <Label>Amount (BDT)</Label>
            <Input type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="500" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button onClick={giveFund} disabled={busy || !amount} className="w-full">
            {busy ? "Redirecting to payment…" : "Proceed to payment"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
