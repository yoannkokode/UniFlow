"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg";

type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "ref"> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  asChild?: boolean;
};

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-sky-500 hover:bg-sky-600 text-white shadow-md shadow-sky-500/25 disabled:bg-sky-300 disabled:shadow-none",
  secondary:
    "bg-blue-950 hover:bg-blue-900 text-white shadow-md shadow-blue-950/25 disabled:bg-blue-950/40 disabled:shadow-none",
  ghost:
    "bg-transparent text-slate-700 hover:bg-slate-100 disabled:text-slate-400 disabled:hover:bg-transparent",
  outline:
    "bg-white text-slate-800 border border-slate-300 hover:border-sky-400 hover:text-sky-700 disabled:opacity-50",
  danger:
    "bg-red-500 hover:bg-red-600 text-white shadow-md shadow-red-500/25 disabled:bg-red-300 disabled:shadow-none",
};

const sizeStyles: Record<Size, string> = {
  sm: "h-9 px-3 text-xs font-bold rounded-lg gap-1.5",
  md: "h-11 px-5 text-sm font-bold rounded-xl gap-2",
  lg: "h-13 px-6 text-base font-bold rounded-xl gap-2.5",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    leftIcon,
    rightIcon,
    className,
    disabled,
    children,
    type = "button",
    ...rest
  },
  ref
) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      ref={ref}
      type={type}
      whileHover={prefersReduced || disabled || loading ? undefined : { scale: 1.02 }}
      whileTap={prefersReduced || disabled || loading ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...(rest as React.ComponentProps<typeof motion.button>)}
    >
      {loading ? (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
          <path
            d="M4 12a8 8 0 018-8"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        leftIcon
      )}
      {children}
      {!loading && rightIcon}
    </motion.button>
  );
});
