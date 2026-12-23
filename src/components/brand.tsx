import Link from "next/link";
import { Droplet } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({
  href = "/",
  className,
  dark = false,
}: {
  href?: string;
  className?: string;
  dark?: boolean;
}) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
        <Droplet size={20} fill="currentColor" />
      </span>
      <span className={cn("text-xl font-bold tracking-tight", dark ? "text-white" : "text-slate-900")}>
        Life<span className={dark ? "text-red-400" : "text-red-600"}>Drop</span>
      </span>
    </Link>
  );
}
