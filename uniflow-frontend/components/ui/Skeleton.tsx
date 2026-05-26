import * as React from "react";
import { cn } from "./cn";

type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export function Skeleton({ className, ...rest }: SkeletonProps) {
  return <div className={cn("shimmer rounded-lg", className)} {...rest} />;
}

export function SkeletonScreen({ className }: { className?: string }) {
  return (
    <div className={cn("min-h-screen flex items-center justify-center bg-slate-50", className)}>
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
          <div className="absolute inset-0 rounded-full border-4 border-sky-500 border-t-transparent animate-spin" />
        </div>
        <p className="text-sm font-semibold text-slate-600">Chargement...</p>
      </div>
    </div>
  );
}
