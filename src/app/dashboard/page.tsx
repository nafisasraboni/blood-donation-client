"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, HandCoins, Droplets } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAuth } from "@/lib/auth-context";
import { apiJson } from "@/lib/api";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Spinner, Table, TBody, TD, TH, THead, TR } from "@/components/ui";

export default function DashboardHome() {
  const { user } = useAuth();
  if (!user) return null;
  return user.role === "donor" ? <DonorHome /> : <AdminVolunteerHome />;
}

function DonorHome() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiJson<{ data: any[] }>("/api/donation-requests?scope=own&limit=3")
      .then((d) => setItems(d.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="py-8">
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-slate-600">Here are your recent blood donation requests.</p>
        </CardContent>
      </Card>

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-500">You haven&apos;t made any donation request yet.</p>
            <Link href="/dashboard/create-donation-request">
              <Button className="mt-4">Create a donation request</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Recent donation requests</CardTitle>
          </CardHeader>
          <CardContent>
            <RequestTable items={items} />
            <div className="mt-5">
              <Link href="/dashboard/my-donation-requests">
                <Button variant="outline">View my all requests</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function RequestTable({ items }: { items: any[] }) {
  const variant = (s: string) => (s === "pending" ? "pending" : s === "inprogress" ? "inprogress" : s === "done" ? "done" : "canceled") as any;
  return (
    <Table>
      <THead>
        <TR>
          <TH>Recipient</TH>
          <TH>Location</TH>
          <TH>Date</TH>
          <TH>Time</TH>
          <TH>Blood</TH>
          <TH>Status</TH>
        </TR>
      </THead>
      <TBody>
        {items.map((r) => (
          <TR key={r.id}>
            <TD className="font-medium text-slate-900">{r.recipientName}</TD>
            <TD>{r.recipientDistrict}, {r.recipientUpazila}</TD>
            <TD>{r.donationDate}</TD>
            <TD>{r.donationTime}</TD>
            <TD className="font-semibold text-red-600">{r.bloodGroup}</TD>
            <TD><Badge variant={variant(r.status)}>{r.status}</Badge></TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

function AdminVolunteerHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiJson<{ data: any }>("/api/stats")
      .then((d) => setStats(d.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (!stats) return <p className="py-16 text-center text-slate-500">Could not load statistics.</p>;

  const cards = [
    { icon: Users, title: "Total Donors", value: stats.totalDonors },
    { icon: HandCoins, title: "Total Funding", value: `৳${stats.totalFunding}` },
    { icon: Droplets, title: "Total Donation Requests", value: stats.totalRequests },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="py-8">
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-slate-600">Here is an overview of the platform.</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.title}>
            <CardContent className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <c.icon size={24} />
              </div>
              <div>
                <p className="text-sm text-slate-500">{c.title}</p>
                <p className="text-2xl font-bold text-slate-900">{c.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Donation requests — last 7 days</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chart.daily}>
                <XAxis dataKey="label" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#dc2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
