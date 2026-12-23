"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Droplet, CalendarDays, Clock } from "lucide-react";
import { apiJson } from "@/lib/api";
import { Badge, Button, Card, Spinner } from "@/components/ui";

interface Request {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  hospitalName: string;
}

export default function DonationRequestsPage() {
  const [items, setItems] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiJson<{ data: Request[] }>("/api/donation-requests/public")
      .then((d) => setItems(d.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Pending Donation Requests</h1>
        <p className="mt-2 text-slate-600">These requests are waiting for a generous donor like you.</p>
      </div>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="py-16 text-center text-slate-500">No pending donation requests right now.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((r) => (
            <Card key={r.id} className="flex flex-col">
              <div className="p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">{r.recipientName}</h3>
                  <Badge variant="default" className="bg-red-100 text-red-700">
                    <Droplet size={12} className="mr-1" /> {r.bloodGroup}
                  </Badge>
                </div>
                <div className="space-y-2 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <MapPin size={15} /> {r.recipientDistrict}, {r.recipientUpazila}
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarDays size={15} /> {r.donationDate}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock size={15} /> {r.donationTime}
                  </p>
                  <p className="truncate">{r.hospitalName}</p>
                </div>
              </div>
              <div className="mt-auto border-t border-slate-100 p-4">
                <Link href={`/donation-requests/${r.id}`}>
                  <Button variant="outline" className="w-full">View Details</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
