import * as React from "react";
import { cn } from "./cn";

type Tone =
  | "neutral"
  | "sky"
  | "blue"
  | "purple"
  | "amber"
  | "green"
  | "red"
  | "premium"
  | "admin"
  | "delegue";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  tone?: Tone;
  size?: "xs" | "sm";
  icon?: React.ReactNode;
};

const toneStyles: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-700 border border-slate-200",
  sky: "bg-sky-50 text-sky-700 border border-sky-100",
  blue: "bg-blue-50 text-blue-800 border border-blue-100",
  purple: "bg-purple-50 text-purple-700 border border-purple-100",
  amber: "bg-amber-50 text-amber-800 border border-amber-200",
  green: "bg-green-50 text-green-700 border border-green-200",
  red: "bg-red-50 text-red-700 border border-red-200",
  premium:
    "bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 border border-amber-500/50 shadow-sm shadow-amber-500/30",
  admin: "bg-red-100 text-red-800 border border-red-200",
  delegue: "bg-sky-100 text-sky-800 border border-sky-200",
};

const sizeStyles = {
  xs: "text-[10px] px-2 py-0.5 gap-1",
  sm: "text-xs px-2.5 py-1 gap-1.5",
};

export function Badge({
  tone = "neutral",
  size = "xs",
  icon,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-bold uppercase tracking-wider rounded-full whitespace-nowrap",
        toneStyles[tone],
        sizeStyles[size],
        className
      )}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
}
