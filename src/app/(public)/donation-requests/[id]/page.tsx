"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiJson } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/require-auth";
import { Badge, Button, Card, CardContent, Dialog, Input, Label, Spinner } from "@/components/ui";

export default function DonationRequestDetailsPage() {
  return (
    <RequireAuth>
      <Details />
    </RequireAuth>
  );
}

function Details() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [doc, setDoc] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    apiJson<{ data: any }>(`/api/donation-requests/${id}`)
      .then((d) => setDoc(d.data))
      .catch(() => setDoc(null))
      .finally(() => setLoading(false));
  }, [id]);

  const donate = async () => {
    setBusy(true);
    try {
      await apiJson(`/api/donation-requests/${id}/donate`, { method: "POST" });
      const d = await apiJson<{ data: any }>(`/api/donation-requests/${id}`);
      setDoc(d.data);
      setOpen(false);
      setMessage("Thank you! The request is now in progress.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;
  if (!doc) return <p className="py-24 text-center text-slate-500">Donation request not found.</p>;

  const statusVariant = (s: string) => (s === "pending" ? "pending" : s === "inprogress" ? "inprogress" : s === "done" ? "done" : "canceled") as any;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Card>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-900">Donation Request</h1>
            <Badge variant={statusVariant(doc.status)}>{doc.status}</Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Recipient name" value={doc.recipientName} />
            <Field label="Blood group" value={doc.bloodGroup} />
            <Field label="Recipient location" value={`${doc.recipientDistrict}, ${doc.recipientUpazila}`} />
            <Field label="Hospital" value={doc.hospitalName} />
            <Field label="Full address" value={doc.fullAddress} />
            <Field label="Donation date" value={doc.donationDate} />
            <Field label="Donation time" value={doc.donationTime} />
            <Field label="Requester" value={`${doc.requesterName} (${doc.requesterEmail})`} />
          </div>
          <div>
            <p className="mb-1 text-sm font-medium text-slate-500">Request message</p>
            <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{doc.requestMessage}</p>
          </div>
          {doc.status === "inprogress" && doc.donorName && (
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
              Donor: {doc.donorName} ({doc.donorEmail})
            </div>
          )}
          {doc.status === "pending" && (
            <Button onClick={() => setOpen(true)} className="w-full">Donate Blood</Button>
          )}
          {message && <p className="text-sm text-emerald-600">{message}</p>}
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} title="Confirm donation">
        <div className="space-y-4">
          <div>
            <Label>Donor name</Label>
            <Input value={user?.name || ""} readOnly />
          </div>
          <div>
            <Label>Donor email</Label>
            <Input value={user?.email || ""} readOnly />
          </div>
          <p className="text-sm text-slate-500">
            By confirming, you agree to donate blood for this request. The status will change to &quot;in progress&quot;.
          </p>
          <Button onClick={donate} disabled={busy} className="w-full">
            {busy ? "Confirming…" : "Confirm donation"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-1 text-sm font-medium text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}
