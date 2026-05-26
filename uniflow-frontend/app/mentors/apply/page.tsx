"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Sparkles, Send, Lightbulb } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  STUDENT_NAV,
  Card,
  Button,
  Input,
  Textarea,
  Badge,
  SkeletonScreen,
  useToast,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;

export default function MentorApplyPage() {
  const { user, loading: authLoading } = useAuth();
  const { success, error: toastError } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    bio: "",
    competencesText: "",
    disponibilite: "",
    experience: "",
    message: "",
  });

  useEffect(() => {
    if (!user) return;
    if (user.niveau !== "L3") {
      toastError("Accès refusé", "Seuls les étudiants de Licence 3 peuvent devenir mentors.");
      setTimeout(() => (window.location.href = "/mentors"), 1500);
    }
  }, [user, toastError]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!form.bio || !form.competencesText || !form.disponibilite) {
      toastError("Champs manquants", "Bio, compétences et disponibilités sont obligatoires.");
      return;
    }

    setSubmitting(true);
    try {
      const competencesArray = form.competencesText
        .split(",")
        .map((c) => c.trim())
        .filter((c) => c.length > 0);

      await api.post("/mentors/apply", {
        bio: form.bio,
        competences: JSON.stringify(competencesArray),
        disponibilite: form.disponibilite,
        experience: form.experience,
        message: form.message,
      });
      success("Candidature envoyée !", "L'administration va examiner ton dossier.");
      setTimeout(() => (window.location.href = "/mentors"), 1200);
    } catch (err) {
      toastError("Envoi impossible", err instanceof ApiError ? err.message : "Vérifie ta connexion.");
      setSubmitting(false);
    }
  };

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="student" items={STUDENT_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <Link
          href="/mentors"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-sky-600 transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux mentors
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 p-7 md:p-9 text-white"
        >
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 w-80 h-80 bg-sky-400/20 rounded-full blur-3xl"
          />
          <div className="relative space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm shadow-amber-500/30">
              <Sparkles className="w-3 h-3" />
              Licence 3
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              Deviens mentor
            </h1>
            <p className="text-sky-100/90 max-w-xl leading-relaxed">
              Partage ton expérience, aide les L1 et L2 de ta filière, et obtiens le badge
              Premium automatiquement une fois ta candidature acceptée.
            </p>
          </div>
        </motion.div>

        <Card delay={0.1} className="p-5 md:p-6 bg-sky-50 border-sky-200">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-sky-200 flex items-center justify-center flex-shrink-0">
              <Lightbulb className="w-4 h-4 text-sky-600" />
            </div>
            <div className="text-sm text-slate-700">
              <p className="font-bold text-slate-900 mb-1">Comment faire une bonne candidature ?</p>
              <p className="leading-relaxed">
                Présente-toi simplement, liste clairement tes matières fortes, et explique ta motivation.
                L&apos;admin ne cherche pas la perfection — juste de la sincérité et de la disponibilité.
              </p>
            </div>
          </div>
        </Card>

        <Card delay={0.15} className="p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Textarea
              label="Bio / Présentation"
              required
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Ex: Je suis étudiant en L3 RGL, passionné par le développement web..."
              hint="Quelques phrases pour te présenter."
            />

            <Input
              label="Compétences / Matières enseignées"
              required
              value={form.competencesText}
              onChange={(e) => setForm({ ...form, competencesText: e.target.value })}
              placeholder="Ex: JavaScript, React, Base de données, Mathématiques"
              hint="Sépare tes compétences par des virgules."
            />

            <Input
              label="Disponibilités"
              required
              value={form.disponibilite}
              onChange={(e) => setForm({ ...form, disponibilite: e.target.value })}
              placeholder="Ex: Lundi et mercredi soir, week-ends"
            />

            <Textarea
              label="Expérience (optionnel)"
              rows={3}
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              placeholder="As-tu déjà aidé d'autres étudiants ? Stages, projets ?"
            />

            <Textarea
              label="Message à l'administration (optionnel)"
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Pourquoi veux-tu devenir mentor ? Ce qui te motive..."
            />

            <div className="relative rounded-2xl overflow-hidden border-2 border-sky-200 bg-gradient-to-br from-sky-50 to-white p-4">
              <p className="text-sm font-extrabold text-blue-950 mb-1 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-500" />
                Que se passe-t-il après ?
              </p>
              <p className="text-xs text-slate-700 leading-relaxed">
                L&apos;administration examine ta candidature et te notifie de sa décision. Si elle est
                acceptée, tu deviens mentor et Premium automatiquement !
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link href="/mentors" className="flex-1 order-2 sm:order-1">
                <Button type="button" variant="outline" size="lg" className="w-full">
                  Annuler
                </Button>
              </Link>
              <Button
                type="submit"
                variant="secondary"
                size="lg"
                loading={submitting}
                rightIcon={!submitting ? <Send className="w-4 h-4" /> : undefined}
                className="flex-1 order-1 sm:order-2"
              >
                {submitting ? "Envoi en cours..." : "Envoyer la candidature"}
              </Button>
            </div>
          </form>
        </Card>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <Badge tone="sky" size="xs">Info</Badge>
          Une seule candidature à la fois. Tu peux la suivre depuis la page Mentors.
        </div>
      </div>
    </main>
  );
}
