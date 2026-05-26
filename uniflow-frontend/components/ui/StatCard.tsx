"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "./cn";

type StatCardProps = {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  tone?: "default" | "sky" | "blue" | "amber" | "green" | "red" | "purple";
  delay?: number;
  className?: string;
};

const toneStyles = {
  default: "bg-white border border-slate-200 text-slate-900",
  sky: "bg-sky-500 text-white border border-sky-600/50 shadow-md shadow-sky-500/20",
  blue: "bg-blue-950 text-white border border-blue-900/50 shadow-md shadow-blue-950/20",
  amber: "bg-amber-500 text-white border border-amber-600/50 shadow-md shadow-amber-500/20",
  green: "bg-green-500 text-white border border-green-600/50 shadow-md shadow-green-500/20",
  red: "bg-red-500 text-white border border-red-600/50 shadow-md shadow-red-500/20",
  purple: "bg-purple-500 text-white border border-purple-600/50 shadow-md shadow-purple-500/20",
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
  delay = 0,
  className,
}: StatCardProps) {
  const prefersReduced = useReducedMotion();
  const isColored = tone !== "default";

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={cn("rounded-2xl p-5 relative overflow-hidden", toneStyles[tone], className)}
    >
      {icon && (
        <div
          className={cn(
            "absolute -right-2 -top-2 opacity-10 text-[6rem] leading-none pointer-events-none",
            isColored ? "text-white" : "text-slate-900"
          )}
        >
          {icon}
        </div>
      )}
      <div className="relative">
        <div className={cn("text-3xl font-black tabular-nums", isColored ? "text-white" : "text-slate-900")}>
          {value}
        </div>
        <div
          className={cn(
            "text-[11px] uppercase tracking-wider font-bold mt-1",
            isColored ? "text-white/85" : "text-slate-600"
          )}
        >
          {label}
        </div>
        {hint && (
          <div className={cn("text-xs mt-2", isColored ? "text-white/75" : "text-slate-500")}>{hint}</div>
        )}
      </div>
    </motion.div>
  );
}
