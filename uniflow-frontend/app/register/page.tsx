"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { api, ApiError } from "@/lib/api";
import { Button, Input, Select } from "@/components/ui";
import { AuthShell, AuthAlert } from "@/components/auth/AuthShell";

type Filiere = { id: string; nom: string; description?: string };

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    filiere: "",
    niveau: "",
  });
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<Filiere[]>("/filieres");
        if (res.data) setFilieres(res.data);
      } catch {
        // silent
      }
    })();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.post("/auth/register", form);
      window.location.href = "/dashboard";
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Erreur de connexion au serveur";
      setError(message);
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Rejoins UniFlow"
      subtitle="Crée ton compte en quelques secondes pour débloquer l'expérience étudiante complète."
      footer={
        <>
          Tu as déjà un compte ?{" "}
          <Link href="/login" className="font-semibold text-sky-600 hover:text-sky-700 transition-colors">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <AnimatePresence initial={false}>
          {error && <AuthAlert key="err">{error}</AuthAlert>}
        </AnimatePresence>

        <Input
          label="Nom complet"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          placeholder="Jean Dupont"
          autoComplete="name"
          required
        />

        <Input
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="ton.email@pigier.com"
          autoComplete="email"
          required
        />

        <Input
          label="Mot de passe"
          name="password"
          type={showPassword ? "text" : "password"}
          value={form.password}
          onChange={handleChange}
          placeholder="Minimum 6 caractères"
          autoComplete="new-password"
          minLength={6}
          required
          hint="Choisis un mot de passe d'au moins 6 caractères."
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              tabIndex={-1}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              className="pointer-events-auto text-slate-400 hover:text-slate-700 transition-colors"
            >
              {showPassword ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          }
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Filière"
            name="filiere"
            value={form.filiere}
            onChange={handleChange}
            required
          >
            <option value="">Choisir</option>
            {filieres.map((f) => (
              <option key={f.id} value={f.nom} title={f.description}>
                {f.nom}
              </option>
            ))}
          </Select>

          <Select
            label="Niveau"
            name="niveau"
            value={form.niveau}
            onChange={handleChange}
            required
          >
            <option value="">Choisir</option>
            <option value="L1">Licence 1</option>
            <option value="L2">Licence 2</option>
            <option value="L3">Licence 3</option>
          </Select>
        </div>

        <Button type="submit" variant="secondary" size="lg" loading={loading} className="w-full">
          {loading ? "Inscription..." : "Créer mon compte"}
        </Button>

        <p className="text-xs text-slate-500 text-center leading-relaxed">
          En créant un compte, tu acceptes les conditions d&apos;utilisation d&apos;UniFlow.
        </p>
      </form>
    </AuthShell>
  );
}
