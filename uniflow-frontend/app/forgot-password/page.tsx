"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, ApiError } from "@/lib/api";
import { Button, Input } from "@/components/ui";
import { AuthShell, AuthAlert } from "@/components/auth/AuthShell";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.post("/auth/forgot-password", { email });
      setSuccess(true);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Erreur de connexion au serveur";
      setError(message);
    }
    setLoading(false);
  };

  return (
    <AuthShell
      title="Mot de passe oublié ?"
      subtitle="Pas de panique. Indique-nous ton email et on t'envoie un lien de réinitialisation."
      footer={
        <Link href="/login" className="font-semibold text-sky-600 hover:text-sky-700 transition-colors">
          ← Retour à la connexion
        </Link>
      }
    >
      {success ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center py-4"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 18 }}
            className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5"
          >
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
          <h2 className="text-xl font-extrabold text-slate-900 mb-2">Email envoyé !</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Si un compte existe avec <strong className="text-slate-900">{email}</strong>, tu recevras un
            email avec un lien pour réinitialiser ton mot de passe.
          </p>
          <p className="text-xs text-slate-500 mt-3">
            Pense à vérifier tes spams. Le lien est valable 1 heure.
          </p>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <AnimatePresence initial={false}>
            {error && <AuthAlert key="err">{error}</AuthAlert>}
          </AnimatePresence>

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ton.email@pigier.com"
            autoComplete="email"
            required
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            }
          />

          <Button type="submit" variant="secondary" size="lg" loading={loading} className="w-full">
            {loading ? "Envoi en cours..." : "Envoyer le lien"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
