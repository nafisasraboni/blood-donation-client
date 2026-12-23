"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogIn, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Brand } from "@/components/brand";
import { Avatar, ButtonLink, DropdownMenu } from "@/components/ui";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    router.push("/");
  };

  const desktopLinks = [
    { href: "/donation-requests", label: "Donation Requests" },
    { href: "/search", label: "Search Donors" },
    ...(user ? [{ href: "/funding", label: "Funding" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Brand />

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {desktopLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-red-600",
                pathname === link.href ? "text-red-600" : "text-slate-600"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {loading ? (
            <div className="h-9 w-9 animate-pulse rounded-full bg-slate-100" aria-hidden="true" />
          ) : user ? (
            <DropdownMenu
              label="Account menu"
              trigger={
                <>
                  <Avatar src={user.avatar} name={user.name} className="h-9 w-9" />
                  <span className="hidden max-w-[9rem] truncate text-sm font-medium text-slate-700 lg:inline">
                    {user.name}
                  </span>
                  <ChevronDown size={15} className="text-slate-400" aria-hidden="true" />
                </>
              }
              items={[
                { label: "Dashboard", onClick: () => router.push("/dashboard") },
                { label: "Profile", onClick: () => router.push("/dashboard/profile") },
                { label: "Logout", onClick: handleLogout, danger: true },
              ]}
            />
          ) : (
            <ButtonLink href="/login" size="sm" className="hidden sm:inline-flex">
              <LogIn size={15} /> Login
            </ButtonLink>
          )}

          <button
            type="button"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" className="border-t border-slate-200 bg-white px-4 py-3 shadow-sm md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {desktopLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  pathname === link.href ? "bg-red-50 text-red-700" : "text-slate-700 hover:bg-slate-50"
                )}
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-2 border-t border-slate-100 pt-3">
              {user ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-3 px-3 pb-2">
                    <Avatar src={user.avatar} name={user.name} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    Dashboard
                  </Link>
                  <Link href="/dashboard/profile" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <ButtonLink href="/login" className="w-full" onClick={() => setMobileOpen(false)}>
                  <LogIn size={15} /> Login
                </ButtonLink>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
