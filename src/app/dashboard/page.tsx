"use client";

import { useEffect, useState } from "react";
import { Users, HandCoins, Droplets } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "@/lib/auth-context";
import { apiJson } from "@/lib/api";
import { Button, Card, CardContent, CardHeader, CardTitle, Spinner } from "@/components/ui";
import { DonationRequestsTable } from "@/components/donation-requests-table";
import { formatCurrency } from "@/lib/utils";
import type { PlatformStats } from "@/lib/types";

type ChartRange = "daily" | "weekly" | "monthly";

const CHART_TABS: { key: ChartRange; label: string }[] = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

async function fetchStats(): Promise<PlatformStats> {
  const response = await apiJson<{ data: PlatformStats }>("/api/stats");
  return response.data;
}

export default function DashboardHome() {
  const { user } = useAuth();
  if (!user) return null;
  return user.role === "donor" ? <DonorHome /> : <AdminVolunteerHome />;
}

function DonorHome() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-0 bg-gradient-to-br from-red-600 via-red-600 to-rose-600 text-white shadow-md">
        <CardContent className="py-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-red-100">
            Donor dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome, {user?.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-red-50">
            Create blood donation requests, track their status, and help connect recipients with
            willing donors.
          </p>
        </CardContent>
      </Card>

      <DonationRequestsTable
        scope="own"
        pageSize={3}
        hideFilters
        hidePagination
        hideWhenEmpty
        title="Recent donation requests"
        showViewAll
      />
    </div>
  );
}

function AdminVolunteerHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [range, setRange] = useState<ChartRange>("daily");

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((data) => {
        if (!active) return;
        setStats(data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setStats(null);
        setError(err instanceof Error ? err.message : "Could not load statistics");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const retryStats = async () => {
    setLoading(true);
    setError("");
    try {
      setStats(await fetchStats());
    } catch (err) {
      setStats(null);
      setError(err instanceof Error ? err.message : "Could not load statistics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner />;

  if (error || !stats) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-sm text-red-600">{error || "Could not load statistics."}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={retryStats}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const cards = [
    { icon: Users, title: "Total Donors", value: stats.totalDonors.toLocaleString("en-US") },
    { icon: HandCoins, title: "Total Funding", value: formatCurrency(stats.totalFunding) },
    { icon: Droplets, title: "Total Donation Requests", value: stats.totalRequests.toLocaleString("en-US") },
  ];

  const chartData = stats.chart[range] || [];
  const currentTab = CHART_TABS.find((tab) => tab.key === range)?.label || "Daily";

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-0 bg-gradient-to-br from-red-600 via-red-600 to-rose-600 text-white shadow-md">
        <CardContent className="py-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-red-100">
            {user?.role === "admin" ? "Admin dashboard" : "Volunteer dashboard"}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome, {user?.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-red-50">
            Here is an overview of donors, funding, and blood donation requests across LifeDrop.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((item) => (
          <Card key={item.title} className="h-full">
            <CardContent className="flex h-full items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <item.icon size={24} />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-slate-500">{item.title}</p>
                <p className="truncate text-2xl font-bold text-slate-900">{item.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Donation requests — {currentTab}</CardTitle>
            <p className="mt-1 text-sm text-slate-500">Requests created over time.</p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1" role="tablist" aria-label="Chart range">
            {CHART_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={range === tab.key}
                onClick={() => setRange(tab.key)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  range === tab.key
                    ? "bg-white text-red-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip cursor={{ fill: "rgba(220, 38, 38, 0.06)" }} />
                <Bar dataKey="count" name="Requests" fill="#dc2626" radius={[6, 6, 0, 0]} maxBarSize={46} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
