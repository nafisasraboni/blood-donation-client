"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiJson } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { BLOOD_GROUPS, DISTRICTS } from "@/lib/geo-data";
import { getUpazilaOptions } from "@/lib/geo";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  PageHeader,
  Select,
  Textarea,
} from "@/components/ui";

interface RequestForm {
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

const INITIAL_FORM: RequestForm = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

export default function CreateDonationRequestPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState<RequestForm>(INITIAL_FORM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const setField = <K extends keyof RequestForm>(field: K, value: RequestForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      await apiJson<{ data: { id: string } }>("/api/donation-requests", {
        method: "POST",
        body: JSON.stringify(form),
      });
      router.push(
        user?.role === "donor"
          ? "/dashboard/my-donation-requests"
          : "/dashboard/all-blood-donation-request"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the donation request");
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Create Donation Request"
        subtitle="Tell us who needs blood and where donors should go."
      />

      <Card>
        <CardHeader>
          <CardTitle>Request details</CardTitle>
          <p className="mt-1 text-sm text-slate-500">
            New requests start as <span className="font-medium text-slate-700">pending</span> and
            become visible on the public request board.
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="requester-name">Requester name</Label>
                <Input id="requester-name" value={user?.name || ""} readOnly disabled />
              </div>
              <div>
                <Label htmlFor="requester-email">Requester email</Label>
                <Input id="requester-email" value={user?.email || ""} readOnly disabled />
              </div>
            </div>

            <div>
              <Label htmlFor="recipient-name">Recipient name</Label>
              <Input
                id="recipient-name"
                value={form.recipientName}
                onChange={(event) => setField("recipientName", event.target.value)}
                placeholder="Full name of the person who needs blood"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="recipient-district">Recipient district</Label>
                <Select
                  id="recipient-district"
                  value={form.recipientDistrict}
                  onChange={(event) => {
                    setField("recipientDistrict", event.target.value);
                    setField("recipientUpazila", "");
                  }}
                  required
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
                <Label htmlFor="recipient-upazila">Recipient upazila</Label>
                <Select
                  id="recipient-upazila"
                  value={form.recipientUpazila}
                  onChange={(event) => setField("recipientUpazila", event.target.value)}
                  disabled={!form.recipientDistrict}
                  required
                >
                  <option value="">Select upazila</option>
                  {getUpazilaOptions(form.recipientDistrict).map((upazila) => (
                    <option key={upazila} value={upazila}>
                      {upazila}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="hospital-name">Hospital name</Label>
              <Input
                id="hospital-name"
                value={form.hospitalName}
                onChange={(event) => setField("hospitalName", event.target.value)}
                placeholder="e.g. Dhaka Medical College Hospital"
                required
              />
            </div>

            <div>
              <Label htmlFor="full-address">Full address</Label>
              <Input
                id="full-address"
                value={form.fullAddress}
                onChange={(event) => setField("fullAddress", event.target.value)}
                placeholder="e.g. Zahir Raihan Rd, Dhaka"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="required-blood-group">Blood group</Label>
                <Select
                  id="required-blood-group"
                  value={form.bloodGroup}
                  onChange={(event) => setField("bloodGroup", event.target.value)}
                  required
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
                <Label htmlFor="donation-date">Donation date</Label>
                <Input
                  id="donation-date"
                  type="date"
                  value={form.donationDate}
                  onChange={(event) => setField("donationDate", event.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="donation-time">Donation time</Label>
                <Input
                  id="donation-time"
                  type="time"
                  value={form.donationTime}
                  onChange={(event) => setField("donationTime", event.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="request-message">Request message</Label>
              <Textarea
                id="request-message"
                value={form.requestMessage}
                onChange={(event) => setField("requestMessage", event.target.value)}
                placeholder="Explain why blood is needed and any important details for donors."
                rows={5}
                required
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
                {busy ? "Submitting…" : "Submit Request"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
