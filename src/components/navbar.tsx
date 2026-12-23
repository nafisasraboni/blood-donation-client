"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { DropdownMenu, Avatar, Button } from "@/components/ui";
import { Droplet } from "lucide-react";

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white">
            <Droplet size={20} />
          </span>
          <span className="text-xl font-bold text-slate-900">
            Life<span className="text-red-600">Drop</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/donation-requests" className="text-sm font-medium text-slate-600 hover:text-red-600">
            Donation Requests
          </Link>
          <Link href="/search" className="text-sm font-medium text-slate-600 hover:text-red-600">
            Search Donors
          </Link>
          {user && (
            <Link href="/funding" className="text-sm font-medium text-slate-600 hover:text-red-600">
              Funding
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <DropdownMenu
              items={[
                { label: "Dashboard", onClick: () => router.push("/dashboard") },
                { label: "Profile", onClick: () => router.push("/dashboard/profile") },
                { label: "Logout", onClick: () => logout().then(() => router.push("/")), danger: true },
              ]}
            />
          ) : (
            <Link href="/login">
              <Button variant="outline" size="sm">
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
