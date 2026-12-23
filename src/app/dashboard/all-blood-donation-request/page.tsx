"use client";

import { DonationRequestsTable } from "@/components/donation-requests-table";
import { RequireAuth } from "@/components/require-auth";
import { PageHeader } from "@/components/ui";

export default function AllBloodDonationRequestPage() {
  return (
    <RequireAuth roles={["admin", "volunteer"]}>
      <div>
        <PageHeader
          title="All Blood Donation Requests"
          subtitle="Filter, review, and manage donation requests from across the platform."
        />
        <DonationRequestsTable scope="all" />
      </div>
    </RequireAuth>
  );
}
