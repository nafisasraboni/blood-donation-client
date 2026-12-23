"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  User,
  Plus,
  Users,
  ListChecks,
  LogOut,
  Menu,
  X,
  HandCoins,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/require-auth";
import { Brand } from "@/components/brand";
import { Avatar, Badge, Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
}

const commonLinks: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/funding", label: "Funding", icon: HandCoins },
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

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const links = user ? [...commonLinks, ...(roleLinks[user.role] || [])] : commonLinks;

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">
      <div className="flex items-center justify-between px-5 py-5">
        <Brand href="/" dark />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard navigation">
        {links.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-red-600 text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-900 hover:text-white"
              )}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <Link
          href="/dashboard/profile"
          onClick={() => setOpen(false)}
          className="mb-3 flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-slate-900"
        >
          <Avatar src={user?.avatar} name={user?.name || "User"} className="h-10 w-10" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <Badge
              variant={user?.role === "admin" ? "default" : user?.role === "volunteer" ? "inprogress" : "pending"}
              className="mt-0.5"
            >
              {user?.role}
            </Badge>
          </div>
        </Link>
        <Button
          variant="outline"
          size="sm"
          className="w-full border-slate-700 bg-transparent text-slate-300 hover:bg-slate-900 hover:text-white"
          onClick={handleLogout}
        >
          <LogOut size={15} /> Logout
        </Button>
      </div>
    </div>
  );

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-100">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-slate-950/60" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">{sidebar}</aside>
          </div>
        )}

        <div className="lg:pl-64">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="fixed left-4 top-4 z-20 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 lg:hidden"
            aria-label="Open dashboard menu"
          >
            <Menu size={21} />
          </button>

          <main className="min-h-screen w-full p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}
