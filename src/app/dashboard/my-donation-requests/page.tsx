"use client";

import { DonationRequestsTable } from "@/components/donation-requests-table";

export default function MyDonationRequestsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">My Donation Requests</h1>
      <DonationRequestsTable scope="own" />
    </div>
  );
}
