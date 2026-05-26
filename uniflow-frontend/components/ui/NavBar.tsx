"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "./cn";
import { Badge } from "./Badge";

export type NavItem = {
  href: string;
  label: string;
  premiumOnly?: boolean;
};

type NavBarProps = {
  variant?: "student" | "admin";
  items: NavItem[];
  user: { name: string; role?: string; isPremium?: boolean } | null;
  onLogout?: () => void;
  rightSlot?: React.ReactNode;
};

export function NavBar({ variant = "student", items, user, onLogout, rightSlot }: NavBarProps) {
  const pathname = usePathname();
  const isAdmin = variant === "admin";

  const initials = user?.name?.charAt(0).toUpperCase() || "?";

  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className={cn(
        "sticky top-0 z-40 backdrop-blur-md border-b",
        isAdmin
          ? "bg-blue-950/95 border-blue-900/60 text-white"
          : "bg-white/90 border-slate-200 text-slate-900"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 md:gap-6 min-w-0">
          <Link href={isAdmin ? "/admin" : "/dashboard"} className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center shadow-md shadow-sky-500/30 group-hover:shadow-sky-500/50 transition-shadow">
              <span className="text-white font-black text-sm">U</span>
            </div>
            <span className={cn("text-lg font-extrabold tracking-tight", isAdmin ? "text-white" : "text-slate-900")}>
              UniFlow {isAdmin && <span className="text-sky-300 font-bold">Admin</span>}
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1 text-sm">
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              const disabled = item.premiumOnly && !user?.isPremium && !isAdmin && user?.role !== "DELEGUE";
              return (
                <Link
                  key={item.href}
                  href={disabled ? "/premium" : item.href}
                  className={cn(
                    "relative px-3 py-1.5 rounded-lg font-semibold transition-colors",
                    active
                      ? isAdmin
                        ? "bg-sky-500 text-white"
                        : "bg-sky-50 text-sky-700"
                      : isAdmin
                      ? "text-sky-100 hover:bg-white/10"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    disabled && "opacity-60"
                  )}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId={isAdmin ? "admin-nav-underline" : "student-nav-underline"}
                      className={cn(
                        "absolute inset-0 rounded-lg -z-10",
                        isAdmin ? "bg-sky-500" : "bg-sky-50"
                      )}
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
          {rightSlot}

          {!isAdmin && user?.isPremium && (
            <Badge tone="premium" size="xs">Premium</Badge>
          )}
          {!isAdmin && !user?.isPremium && (
            <Link
              href="/premium"
              className="hidden sm:inline-flex text-[10px] font-bold bg-sky-100 text-sky-800 hover:bg-sky-200 px-3 py-1 rounded-full uppercase tracking-wider transition-colors"
            >
              Passer Premium
            </Link>
          )}
          {isAdmin && <Badge tone="premium" size="xs">Admin</Badge>}

          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold",
                isAdmin ? "bg-sky-500" : "bg-blue-950"
              )}
            >
              {initials}
            </div>
            <div className="hidden md:block min-w-0">
              <div className={cn("text-sm font-bold leading-tight truncate", isAdmin ? "text-white" : "text-slate-900")}>
                {user?.name}
              </div>
            </div>
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className={cn(
                "text-sm font-semibold transition-colors rounded-lg px-3 py-1.5",
                isAdmin
                  ? "text-sky-100 hover:text-white hover:bg-white/10"
                  : "text-slate-600 hover:text-red-600 hover:bg-red-50"
              )}
            >
              Quitter
            </button>
          )}
        </div>
      </div>

      <div className="lg:hidden border-t border-inherit overflow-x-auto">
        <div className="flex items-center gap-1 px-4 py-2 min-w-max">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors",
                  active
                    ? isAdmin
                      ? "bg-sky-500 text-white"
                      : "bg-sky-50 text-sky-700"
                    : isAdmin
                    ? "text-sky-100 hover:bg-white/10"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}

export const STUDENT_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/mentors", label: "Mentors" },
  { href: "/chat", label: "Chat", premiumOnly: true },
  { href: "/notifications", label: "Notifications" },
];

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "Utilisateurs" },
  { href: "/admin/filieres", label: "Filières" },
  { href: "/admin/mentors", label: "Mentors" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/schedules", label: "Emploi du temps" },
  { href: "/admin/rooms", label: "Salles" },
];
