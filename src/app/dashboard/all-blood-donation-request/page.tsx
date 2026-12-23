"use client";

import { DonationRequestsTable } from "@/components/donation-requests-table";

export default function AllBloodDonationRequestPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">All Blood Donation Requests</h1>
      <DonationRequestsTable scope="all" />
    </div>
  );
}
