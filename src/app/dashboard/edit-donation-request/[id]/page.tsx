"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiJson } from "@/lib/api";
import { RequireAuth } from "@/components/require-auth";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS } from "@/lib/geo-data";
import { Button, Card, CardContent, Input, Label, Select, Spinner, Textarea } from "@/components/ui";

export default function EditDonationRequestPage() {
  return <RequireAuth><EditForm /></RequireAuth>;
}

function EditForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [form, setForm] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiJson<{ data: any }>(`/api/donation-requests/${id}`)
      .then((d) => setForm(d.data))
      .catch(() => setError("Could not load the donation request"));
  }, [id]);

  if (!form) return <Spinner />;

  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await apiJson(`/api/donation-requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          recipientName: form.recipientName,
          recipientDistrict: form.recipientDistrict,
          recipientUpazila: form.recipientUpazila,
          hospitalName: form.hospitalName,
          fullAddress: form.fullAddress,
          bloodGroup: form.bloodGroup,
          donationDate: form.donationDate,
          donationTime: form.donationTime,
          requestMessage: form.requestMessage,
        }),
      });
      router.push("/dashboard/my-donation-requests");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Edit Donation Request</h1>
      <Card>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Requester name</Label>
                <Input value={form.requesterName} readOnly />
              </div>
              <div>
                <Label>Requester email</Label>
                <Input value={form.requesterEmail} readOnly />
              </div>
            </div>
            <div>
              <Label>Recipient name</Label>
              <Input required value={form.recipientName} onChange={(e) => set("recipientName", e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Recipient district</Label>
                <Select required value={form.recipientDistrict} onChange={(e) => { set("recipientDistrict", e.target.value); set("recipientUpazila", ""); }}>
                  <option value="">Select district</option>
                  {DISTRICTS.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                </Select>
              </div>
              <div>
                <Label>Recipient upazila</Label>
                <Select required value={form.recipientUpazila} onChange={(e) => set("recipientUpazila", e.target.value)} disabled={!form.recipientDistrict}>
                  <option value="">Select upazila</option>
                  {(UPAZILAS[DISTRICTS.find((d) => d.name === form.recipientDistrict)?.id || ""] || []).map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label>Hospital name</Label>
              <Input required value={form.hospitalName} onChange={(e) => set("hospitalName", e.target.value)} />
            </div>
            <div>
              <Label>Full address line</Label>
              <Input required value={form.fullAddress} onChange={(e) => set("fullAddress", e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>Blood group</Label>
                <Select required value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}>
                  {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                </Select>
              </div>
              <div>
                <Label>Donation date</Label>
                <Input required type="date" value={form.donationDate} onChange={(e) => set("donationDate", e.target.value)} />
              </div>
              <div>
                <Label>Donation time</Label>
                <Input required type="time" value={form.donationTime} onChange={(e) => set("donationTime", e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Request message</Label>
              <Textarea required value={form.requestMessage} onChange={(e) => set("requestMessage", e.target.value)} />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-3">
              <Button type="submit" disabled={busy}>{busy ? "Updating…" : "Update donation request"}</Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
