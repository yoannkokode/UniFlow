"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "./cn";

type Variant = "default" | "gradient" | "outline" | "elevated";

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  variant?: Variant;
  interactive?: boolean;
  delay?: number;
};

const variantStyles: Record<Variant, string> = {
  default: "bg-white border border-slate-200 shadow-sm",
  gradient: "bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 text-white border border-blue-900/40 shadow-xl shadow-blue-950/20",
  outline: "bg-white border-2 border-slate-200",
  elevated: "bg-white border border-slate-200 shadow-md shadow-slate-900/5",
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = "default", interactive = false, delay = 0, className, children, ...rest },
  ref
) {
  const prefersReduced = useReducedMotion();

  const initial = prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 };
  const animate = { opacity: 1, y: 0 };

  return (
    <motion.div
      ref={ref}
      initial={initial}
      animate={animate}
      transition={{ duration: 0.5, delay, ease: [0.25, 0.1, 0.25, 1] }}
      whileHover={
        interactive && !prefersReduced
          ? { y: -2, transition: { duration: 0.2 } }
          : undefined
      }
      className={cn(
        "rounded-2xl",
        variantStyles[variant],
        interactive && "cursor-pointer hover:border-sky-300 hover:shadow-md transition-colors",
        className
      )}
      {...(rest as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
});

export function CardHeader({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-6 py-5 border-b border-slate-200", className)} {...rest} />;
}

export function CardBody({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-6 py-5", className)} {...rest} />;
}

export function CardFooter({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-6 py-4 border-t border-slate-200 bg-slate-50/50 rounded-b-2xl", className)} {...rest} />;
}
