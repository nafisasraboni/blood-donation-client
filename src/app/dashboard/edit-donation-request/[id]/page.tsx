"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiJson } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { BLOOD_GROUPS, DISTRICTS } from "@/lib/geo-data";
import { getUpazilaOptions } from "@/lib/geo";
import {
  Button,
  ButtonLink,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  PageHeader,
  Select,
  Spinner,
  Textarea,
} from "@/components/ui";
import type { DonationRequest } from "@/lib/types";

interface EditForm {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
}

export default function EditDonationRequestPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [doc, setDoc] = useState<DonationRequest | null>(null);
  const [form, setForm] = useState<EditForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiJson<{ data: DonationRequest }>(`/api/donation-requests/${id}`)
      .then((response) => {
        if (!active) return;
        const request = response.data;
        setDoc(request);
        setForm({
          recipientName: request.recipientName || "",
          recipientDistrict: request.recipientDistrict || "",
          recipientUpazila: request.recipientUpazila || "",
          hospitalName: request.hospitalName || "",
          fullAddress: request.fullAddress || "",
          bloodGroup: request.bloodGroup || "",
          donationDate: request.donationDate || "",
          donationTime: request.donationTime || "",
          requestMessage: request.requestMessage || "",
        });
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load the donation request");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const setField = <K extends keyof EditForm>(field: K, value: EditForm[K]) => {
    setForm((current) => (current ? { ...current, [field]: value } : current));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;
    setBusy(true);
    setError("");
    try {
      await apiJson(`/api/donation-requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      router.push(
        user?.role === "donor"
          ? "/dashboard/my-donation-requests"
          : "/dashboard/all-blood-donation-request"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;

  if (error || !doc || !form) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm text-red-600">{error || "Could not load the donation request."}</p>
            <ButtonLink href="/dashboard" variant="outline" className="mt-4">
              Back to dashboard
            </ButtonLink>
          </CardContent>
        </Card>
      </div>
    );
  }

  const canEdit = user?.role === "admin" || (user?.role === "donor" && doc.requesterId === user.id);
  if (!canEdit) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="py-10 text-center">
            <h1 className="text-xl font-semibold text-slate-900">Permission required</h1>
            <p className="mt-2 text-sm text-slate-600">
              You do not have permission to edit this donation request.
            </p>
            <ButtonLink href="/dashboard" variant="outline" className="mt-4">
              Back to dashboard
            </ButtonLink>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Edit Donation Request"
        subtitle="Update the request details and save your changes."
      />

      <Card>
        <CardHeader>
          <CardTitle>Request details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Requester name</Label>
                <Input value={doc.requesterName} readOnly disabled />
              </div>
              <div>
                <Label>Requester email</Label>
                <Input value={doc.requesterEmail} readOnly disabled />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-recipient-name">Recipient name</Label>
              <Input
                id="edit-recipient-name"
                required
                value={form.recipientName}
                onChange={(event) => setField("recipientName", event.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="edit-recipient-district">Recipient district</Label>
                <Select
                  id="edit-recipient-district"
                  required
                  value={form.recipientDistrict}
                  onChange={(event) => {
                    setField("recipientDistrict", event.target.value);
                    setField("recipientUpazila", "");
                  }}
                >
                  <option value="">Select district</option>
                  {DISTRICTS.map((district) => (
                    <option key={district.id} value={district.name}>
                      {district.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="edit-recipient-upazila">Recipient upazila</Label>
                <Select
                  id="edit-recipient-upazila"
                  required
                  value={form.recipientUpazila}
                  onChange={(event) => setField("recipientUpazila", event.target.value)}
                  disabled={!form.recipientDistrict}
                >
                  <option value="">Select upazila</option>
                  {getUpazilaOptions(form.recipientDistrict, form.recipientUpazila).map((upazila) => (
                    <option key={upazila} value={upazila}>
                      {upazila}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="edit-hospital">Hospital name</Label>
              <Input
                id="edit-hospital"
                required
                value={form.hospitalName}
                onChange={(event) => setField("hospitalName", event.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="edit-address">Full address</Label>
              <Input
                id="edit-address"
                required
                value={form.fullAddress}
                onChange={(event) => setField("fullAddress", event.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="edit-blood-group">Blood group</Label>
                <Select
                  id="edit-blood-group"
                  required
                  value={form.bloodGroup}
                  onChange={(event) => setField("bloodGroup", event.target.value)}
                >
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="edit-date">Donation date</Label>
                <Input
                  id="edit-date"
                  type="date"
                  required
                  value={form.donationDate}
                  onChange={(event) => setField("donationDate", event.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="edit-time">Donation time</Label>
                <Input
                  id="edit-time"
                  type="time"
                  required
                  value={form.donationTime}
                  onChange={(event) => setField("donationTime", event.target.value)}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-message">Request message</Label>
              <Textarea
                id="edit-message"
                required
                rows={5}
                value={form.requestMessage}
                onChange={(event) => setField("requestMessage", event.target.value)}
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={busy}>
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Updating…" : "Update Donation Request"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
