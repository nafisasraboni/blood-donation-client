"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, User, HeartHandshake, Plus, Users, ListChecks, LogOut, Menu, X, Droplet } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/require-auth";
import { Avatar, Badge, Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
}

const common: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

const roleLinks: Record<string, NavItem[]> = {
  donor: [
    { href: "/dashboard/my-donation-requests", label: "My Donation Requests", icon: ListChecks },
    { href: "/dashboard/create-donation-request", label: "Create Donation Request", icon: Plus },
  ],
  volunteer: [
    { href: "/dashboard/all-blood-donation-request", label: "All Blood Donation Requests", icon: ListChecks },
    { href: "/dashboard/create-donation-request", label: "Create Donation Request", icon: Plus },
  ],
  admin: [
    { href: "/dashboard/all-users", label: "All Users", icon: Users },
    { href: "/dashboard/all-blood-donation-request", label: "All Blood Donation Requests", icon: ListChecks },
    { href: "/dashboard/create-donation-request", label: "Create Donation Request", icon: Plus },
  ],
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const links = user ? [...common, ...(roleLinks[user.role] || [])] : common;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white">
          <Droplet size={20} />
        </span>
        <span className="text-lg font-bold text-white">
          Life<span className="text-red-400">Drop</span>
        </span>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {links.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-red-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-800 p-4">
        <div className="mb-3 flex items-center gap-3">
          <Avatar src={user?.avatar} name={user?.name || "?"} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <Badge variant={user?.role === "admin" ? "default" : "inprogress"} className="mt-0.5">
              {user?.role}
            </Badge>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800"
          onClick={() => logout().then(() => router.push("/"))}
        >
          <LogOut size={15} /> Logout
        </Button>
      </div>
    </div>
  );

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-100">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-slate-900 lg:block">{sidebar}</aside>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-64 bg-slate-900">{sidebar}</aside>
          </div>
        )}

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
            <button onClick={() => setOpen(true)} className="text-slate-600" aria-label="Open menu">
              <Menu size={22} />
            </button>
            <span className="font-semibold text-slate-900">LifeDrop Dashboard</span>
            <span className="w-6" />
          </header>
          <main className="p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </RequireAuth>
  );
}
