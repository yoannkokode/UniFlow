"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

type AuthShellProps = {
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

export function AuthShell({ title, subtitle, footer, children }: AuthShellProps) {
  const prefersReduced = useReducedMotion();

  return (
    <main className="min-h-dvh bg-slate-50 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(14,165,233,0.10),transparent_70%),radial-gradient(40%_40%_at_100%_100%,rgba(15,23,42,0.06),transparent_70%)]"
      />

      <div className="min-h-dvh grid lg:grid-cols-[1fr_1.1fr]">
        <aside className="hidden lg:flex relative flex-col justify-between p-12 bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 text-white overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-[28rem] h-[28rem] bg-sky-400/20 rounded-full blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-32 -left-20 w-96 h-96 bg-sky-500/15 rounded-full blur-3xl"
          />

          <Link href="/" className="relative inline-flex items-center gap-2.5 group w-max">
            <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center shadow-lg shadow-sky-500/30 group-hover:scale-105 transition-transform">
              <span className="text-white font-black text-lg">U</span>
            </div>
            <span className="text-2xl font-extrabold tracking-tight">UniFlow</span>
          </Link>

          <div className="relative space-y-6 max-w-md">
            <motion.h2
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
              className="text-4xl font-extrabold leading-tight tracking-tight"
            >
              Ton parcours étudiant,{" "}
              <span className="bg-gradient-to-r from-sky-300 to-white bg-clip-text text-transparent">
                simplifié.
              </span>
            </motion.h2>
            <motion.p
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
              className="text-sky-100/90 leading-relaxed"
            >
              Emploi du temps, mentors, notifications ciblées, et communauté à portée de clic — toute
              la vie de campus à Pigier Bénin réunie dans un seul outil.
            </motion.p>
            <motion.ul
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-3 pt-2"
            >
              {[
                "Emploi du temps personnalisé par filière",
                "Mentors disponibles pour les Premium",
                "Notifications officielles en temps réel",
              ].map((item, i) => (
                <motion.li
                  key={item}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.25 + i * 0.08 }}
                  className="flex items-center gap-3 text-sm text-white/90"
                >
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-sky-400/20 border border-sky-300/40 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-sky-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  {item}
                </motion.li>
              ))}
            </motion.ul>
          </div>

          <p className="relative text-xs text-sky-200/70 font-medium">
            © {new Date().getFullYear()} UniFlow · Pigier Bénin
          </p>
        </aside>

        <section className="flex items-center justify-center px-6 py-10 lg:py-12">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            className="w-full max-w-md"
          >
            <Link
              href="/"
              className="lg:hidden inline-flex items-center gap-2 mb-8"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center shadow-md shadow-sky-500/30">
                <span className="text-white font-black text-base">U</span>
              </div>
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">UniFlow</span>
            </Link>

            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
              {subtitle && <p className="text-slate-600 text-sm mt-2">{subtitle}</p>}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 md:p-8">
              {children}
            </div>

            {footer && <div className="text-center text-sm text-slate-600 mt-6">{footer}</div>}
          </motion.div>
        </section>
      </div>
    </main>
  );
}

type AlertProps = {
  variant?: "error" | "success" | "info";
  children: React.ReactNode;
};

export function AuthAlert({ variant = "error", children }: AlertProps) {
  const styles = {
    error: "bg-red-50 border-red-200 text-red-800",
    success: "bg-green-50 border-green-200 text-green-800",
    info: "bg-sky-50 border-sky-200 text-sky-800",
  }[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      role={variant === "error" ? "alert" : "status"}
      className={`border text-sm font-medium rounded-xl p-3 ${styles}`}
    >
      {children}
    </motion.div>
  );
}
