"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, Droplet, HeartHandshake, MapPin, Phone, User } from "lucide-react";
import { apiJson } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/require-auth";
import {
  Avatar,
  Badge,
  Button,
  ButtonLink,
  Card,
  CardContent,
  Dialog,
  Input,
  Label,
  Spinner,
} from "@/components/ui";
import { formatDate, formatTime, statusLabel, statusTone } from "@/lib/utils";
import type { DonationRequest } from "@/lib/types";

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
  const [doc, setDoc] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const fetchRequest = useCallback(async () => {
    const response = await apiJson<{ data: DonationRequest }>(`/api/donation-requests/${id}`);
    return response.data;
  }, [id]);

  useEffect(() => {
    let active = true;
    fetchRequest()
      .then((data) => {
        if (!active) return;
        setDoc(data);
        setLoadError("");
      })
      .catch((err) => {
        if (!active) return;
        setDoc(null);
        setLoadError(err instanceof Error ? err.message : "Donation request not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchRequest]);

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setDoc(await fetchRequest());
    } catch (err) {
      setDoc(null);
      setLoadError(err instanceof Error ? err.message : "Donation request not found");
    } finally {
      setLoading(false);
    }
  }, [fetchRequest]);

  const donate = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await apiJson(`/api/donation-requests/${id}/donate`, { method: "POST" });
      setOpen(false);
      setMessage({ tone: "success", text: "Thank you! The request is now in progress." });
      await reload();
    } catch (err) {
      setOpen(false);
      setMessage({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not accept this request",
      });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;

  if (loadError || !doc) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm text-red-600">{loadError || "Donation request not found."}</p>
            <ButtonLink href="/donation-requests" variant="outline" className="mt-4">
              Back to donation requests
            </ButtonLink>
          </CardContent>
        </Card>
      </div>
    );
  }

  const canDonate =
    doc.status === "pending" && (user?.role === "donor" || user?.role === "admin");

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <ButtonLink href="/donation-requests" variant="ghost" size="sm" className="mb-4 -ml-2">
        <ArrowLeft size={15} /> Back to requests
      </ButtonLink>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-600">Donation request</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {doc.recipientName}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
            <MapPin size={15} className="text-red-500" />
            {doc.recipientDistrict}, {doc.recipientUpazila}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-red-100 text-red-700">
            <Droplet size={12} className="mr-1" /> {doc.bloodGroup}
          </Badge>
          <Badge variant={statusTone(doc.status)}>{statusLabel(doc.status)}</Badge>
        </div>
      </div>

      {message && (
        <p
          role={message.tone === "error" ? "alert" : "status"}
          className={`mb-5 rounded-lg px-3 py-2 text-sm ${
            message.tone === "success"
              ? "border border-emerald-100 bg-emerald-50 text-emerald-700"
              : "border border-red-100 bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </p>
      )}

      <Card className="mb-5">
        <CardContent className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Recipient name" value={doc.recipientName} />
            <Field label="Blood group" value={doc.bloodGroup} />
            <Field
              label="Recipient location"
              value={`${doc.recipientDistrict}, ${doc.recipientUpazila}`}
            />
            <Field label="Hospital" value={doc.hospitalName} />
            <Field label="Full address" value={doc.fullAddress} />
            <Field label="Donation date" value={formatDate(doc.donationDate)} />
            <Field label="Donation time" value={formatTime(doc.donationTime)} />
            <Field label="Requester" value={`${doc.requesterName} (${doc.requesterEmail})`} />
          </div>

          <div>
            <p className="mb-1.5 text-sm font-medium text-slate-500">Request message</p>
            <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
              {doc.requestMessage}
            </p>
          </div>

          {doc.donorName && (
            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <Avatar src="" name={doc.donorName} className="h-10 w-10 text-sm" />
              <div>
                <p className="text-sm font-semibold text-blue-900">Donor assigned</p>
                <p className="mt-0.5 text-sm text-blue-800">{doc.donorName}</p>
                <p className="text-xs text-blue-700">{doc.donorEmail}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {canDonate ? (
        <Card>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <HeartHandshake size={22} />
              </div>
              <div>
                <p className="font-semibold text-slate-900">Can you donate for this request?</p>
                <p className="mt-0.5 text-sm text-slate-600">
                  Confirming will move the request to in-progress and show your name as the donor.
                </p>
              </div>
            </div>
            <Button onClick={() => setOpen(true)} className="shrink-0">
              Donate Blood
            </Button>
          </CardContent>
        </Card>
      ) : doc.status === "pending" ? (
        <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
          Only donors and administrators can accept a pending request.
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5"><User size={14} /> Requester profile details are private</span>
        <span className="inline-flex items-center gap-1.5"><Phone size={14} /> Coordinate through the hospital desk</span>
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} title="Confirm donation">
        <div className="space-y-4">
          <div>
            <Label htmlFor="donor-name">Donor name</Label>
            <Input id="donor-name" value={user?.name || ""} readOnly disabled />
          </div>
          <div>
            <Label htmlFor="donor-email">Donor email</Label>
            <Input id="donor-email" type="email" value={user?.email || ""} readOnly disabled />
          </div>
          <p className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">
            By confirming, you agree to donate blood for this request. The request status will move
            from <span className="font-medium">pending</span> to{" "}
            <span className="font-medium">in progress</span>.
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
