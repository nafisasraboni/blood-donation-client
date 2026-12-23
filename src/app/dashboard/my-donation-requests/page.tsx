"use client";

import { DonationRequestsTable } from "@/components/donation-requests-table";
import { PageHeader } from "@/components/ui";

export default function MyDonationRequestsPage() {
  return (
    <div>
      <PageHeader
        title="My Donation Requests"
        subtitle="Track, edit, and manage every blood donation request you have created."
      />
      <DonationRequestsTable scope="own" />
    </div>
  );
}
