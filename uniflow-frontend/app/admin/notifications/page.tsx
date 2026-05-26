"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Plus, X, Send, Image as ImageIcon, Megaphone, Target } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  ADMIN_NAV,
  Card,
  Button,
  Input,
  Select,
  Textarea,
  Badge,
  PageHeader,
  SkeletonScreen,
  useToast,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;
const NIVEAUX = ["L1", "L2", "L3"];

type Filiere = { id: string; nom: string };
type Notification = {
  id: string;
  titre: string;
  contenu: string;
  type: string;
  filiere?: string;
  niveau?: string;
  createdAt: string;
};

const typeLabels: Record<string, { label: string; tone: "sky" | "amber" | "red" | "blue" | "neutral" }> = {
  INFORMATION: { label: "Information", tone: "sky" },
  CHANGEMENT_SALLE: { label: "Changement de salle", tone: "amber" },
  ABSENCE: { label: "Absence", tone: "red" },
  ANNONCE: { label: "Annonce", tone: "blue" },
  URGENT: { label: "Urgent", tone: "red" },
};

export default function AdminNotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const { success, error: toastError } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [FILIERES, setFILIERES] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [form, setForm] = useState({
    titre: "",
    contenu: "",
    type: "INFORMATION",
    filieres: [] as string[],
    niveaux: [] as string[],
    imageName: "",
  });

  const fetchFilieres = useCallback(async () => {
    try {
      const res = await api.get<Filiere[]>("/filieres");
      if (res.data) setFILIERES(res.data.map((f) => f.nom));
    } catch {
      // silent
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get<Notification[]>("/notifications/all");
      if (res.data) setNotifications(res.data);
    } catch {
      // silent
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!user) return;
    if (user.role !== "ADMIN") {
      window.location.href = "/dashboard";
      return;
    }
    fetchNotifications();
    fetchFilieres();
  }, [user, fetchNotifications, fetchFilieres]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const toggleFiliere = (f: string) =>
    setForm((prev) => ({
      ...prev,
      filieres: prev.filieres.includes(f) ? prev.filieres.filter((x) => x !== f) : [...prev.filieres, f],
    }));

  const toggleNiveau = (n: string) =>
    setForm((prev) => ({
      ...prev,
      niveaux: prev.niveaux.includes(n) ? prev.niveaux.filter((x) => x !== n) : [...prev.niveaux, n],
    }));

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toastError("Format invalide", "Choisis un fichier image (jpg, png...).");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
      setForm((p) => ({ ...p, imageName: file.name }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!form.titre || !form.contenu) {
      toastError("Champs manquants", "Remplis le titre et le contenu.");
      return;
    }
    setSending(true);
    const contenuFinal = form.imageName
      ? form.contenu + "\n\n[Image jointe : " + form.imageName + "]"
      : form.contenu;
    const base = { titre: form.titre, contenu: contenuFinal, type: form.type };

    try {
      if (form.filieres.length === 0 && form.niveaux.length === 0) {
        await api.post("/notifications", base);
      } else if (form.filieres.length === 0) {
        for (const niveau of form.niveaux) await api.post("/notifications", { ...base, niveau });
      } else if (form.niveaux.length === 0) {
        for (const filiere of form.filieres) await api.post("/notifications", { ...base, filiere });
      } else {
        for (const filiere of form.filieres)
          for (const niveau of form.niveaux) await api.post("/notifications", { ...base, filiere, niveau });
      }

      const total =
        form.filieres.length === 0 && form.niveaux.length === 0
          ? 1
          : form.filieres.length === 0
          ? form.niveaux.length
          : form.niveaux.length === 0
          ? form.filieres.length
          : form.filieres.length * form.niveaux.length;
      success(total + " notification" + (total > 1 ? "s" : "") + " envoyée" + (total > 1 ? "s" : ""));
      setForm({ titre: "", contenu: "", type: "INFORMATION", filieres: [], niveaux: [], imageName: "" });
      setImagePreview(null);
      setShowForm(false);
      fetchNotifications();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Envoi impossible.");
    }
    setSending(false);
  };

  const nbCibles =
    form.filieres.length === 0 && form.niveaux.length === 0
      ? "Tous les étudiants"
      : form.filieres.length === 0
      ? form.niveaux.length + " niveau(x) — toutes filières"
      : form.niveaux.length === 0
      ? form.filieres.length + " filière(s) — tous niveaux"
      : form.filieres.length * form.niveaux.length + " groupe(s)";

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="admin" items={ADMIN_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <PageHeader
          eyebrow={
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 tracking-wider uppercase">
              <Megaphone className="w-3.5 h-3.5" /> Communication
            </span>
          }
          title="Notifications"
          description="Envoie des annonces ciblées aux étudiants — par filière, niveau, ou à toute la communauté."
          actions={
            <Button
              onClick={() => setShowForm(!showForm)}
              leftIcon={showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            >
              {showForm ? "Annuler" : "Nouvelle notification"}
            </Button>
          }
        />

        <AnimatePresence initial={false}>
          {showForm && (
            <motion.div
              key="form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease }}
              className="overflow-hidden"
            >
              <Card className="p-6 md:p-8">
                <h2 className="text-base font-extrabold text-slate-900 mb-5">Nouvelle notification</h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <Input
                    label="Titre"
                    required
                    value={form.titre}
                    onChange={(e) => setForm({ ...form, titre: e.target.value })}
                    placeholder="Ex: Changement de salle"
                  />

                  <div>
                    <Textarea
                      label="Contenu"
                      required
                      rows={5}
                      value={form.contenu}
                      onChange={(e) => setForm({ ...form, contenu: e.target.value })}
                      placeholder="Détails de la notification..."
                    />
                    {imagePreview && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mt-3 relative inline-block"
                      >
                        <Image
                          src={imagePreview}
                          alt="Aperçu"
                          width={240}
                          height={160}
                          unoptimized
                          className="max-h-40 w-auto rounded-xl border border-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreview(null);
                            setForm((p) => ({ ...p, imageName: "" }));
                          }}
                          className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-md"
                          aria-label="Supprimer l'image"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </motion.div>
                    )}
                    <div className="mt-2">
                      <label
                        htmlFor="notif-image"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 hover:border-sky-300 px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        {imagePreview ? "Changer l'image" : "Ajouter une image"}
                      </label>
                      <input id="notif-image" type="file" accept="image/*" onChange={handleImage} className="hidden" />
                    </div>
                  </div>

                  <Select
                    label="Type"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="INFORMATION">Information (publique)</option>
                    <option value="ANNONCE">Annonce</option>
                    <option value="CHANGEMENT_SALLE">Changement de salle</option>
                    <option value="ABSENCE">Absence</option>
                    <option value="URGENT">Urgent</option>
                  </Select>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-bold text-slate-800">
                        Filières ciblées{" "}
                        <span className="font-medium text-slate-500">({form.filieres.length})</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            filieres: p.filieres.length === FILIERES.length ? [] : [...FILIERES],
                          }))
                        }
                        className="text-xs font-bold text-sky-600 hover:text-sky-700"
                      >
                        {form.filieres.length === FILIERES.length ? "Tout désélectionner" : "Tout sélectionner"}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {FILIERES.map((f) => {
                        const active = form.filieres.includes(f);
                        return (
                          <button
                            key={f}
                            type="button"
                            onClick={() => toggleFiliere(f)}
                            className={`flex items-center justify-between px-3 py-2.5 rounded-xl border-2 transition-all ${
                              active
                                ? "border-sky-500 bg-sky-50 text-blue-950"
                                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                            }`}
                          >
                            <span className="text-sm font-bold">{f}</span>
                            {active && (
                              <span className="w-5 h-5 rounded-full bg-sky-500 flex items-center justify-center">
                                <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-bold text-slate-800">
                        Niveaux ciblés{" "}
                        <span className="font-medium text-slate-500">({form.niveaux.length})</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            niveaux: p.niveaux.length === NIVEAUX.length ? [] : [...NIVEAUX],
                          }))
                        }
                        className="text-xs font-bold text-sky-600 hover:text-sky-700"
                      >
                        {form.niveaux.length === NIVEAUX.length ? "Tout désélectionner" : "Tout sélectionner"}
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {NIVEAUX.map((n) => {
                        const active = form.niveaux.includes(n);
                        return (
                          <button
                            key={n}
                            type="button"
                            onClick={() => toggleNiveau(n)}
                            className={`flex items-center justify-between px-3 py-2.5 rounded-xl border-2 transition-all ${
                              active
                                ? "border-sky-500 bg-sky-50 text-blue-950"
                                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                            }`}
                          >
                            <span className="text-sm font-bold">
                              {n === "L1" ? "Licence 1" : n === "L2" ? "Licence 2" : "Licence 3"}
                            </span>
                            {active && (
                              <span className="w-5 h-5 rounded-full bg-sky-500 flex items-center justify-center">
                                <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-br from-sky-50 to-white border border-sky-200">
                    <div className="w-9 h-9 rounded-lg bg-white border border-sky-200 flex items-center justify-center text-sky-600 flex-shrink-0">
                      <Target className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-extrabold text-blue-950">Cible : {nbCibles}</p>
                      {form.filieres.length === 0 && form.niveaux.length === 0 && (
                        <p className="text-xs text-sky-800 mt-0.5">
                          Aucun filtre = notification publique pour TOUS les étudiants.
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="secondary"
                    size="lg"
                    loading={sending}
                    rightIcon={!sending ? <Send className="w-4 h-4" /> : undefined}
                    className="w-full"
                  >
                    {sending ? "Envoi en cours..." : "Envoyer la notification"}
                  </Button>
                </form>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
              Notifications envoyées
            </h2>
            <span className="text-xs font-bold text-slate-500">{notifications.length} au total</span>
          </div>
          {loading ? (
            <div className="p-6 text-sm text-slate-500">Chargement...</div>
          ) : notifications.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
                <Bell className="w-7 h-7 text-slate-400" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">Aucune notification envoyée</h3>
              <p className="text-sm text-slate-500 mt-1">Crée la première pour informer tes étudiants.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              <AnimatePresence initial={false}>
                {notifications.map((n, i) => {
                  const conf = typeLabels[n.type] || { label: n.type, tone: "neutral" as const };
                  return (
                    <motion.div
                      key={n.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: Math.min(i * 0.02, 0.15), duration: 0.25, ease }}
                      className="p-5 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap mb-2">
                            <Badge tone={conf.tone} size="xs">
                              {conf.label}
                            </Badge>
                            {n.filiere && <Badge tone="blue" size="xs">{n.filiere}</Badge>}
                            {n.niveau && <Badge tone="purple" size="xs">{n.niveau}</Badge>}
                            {!n.filiere && !n.niveau && <Badge tone="green" size="xs">Tous</Badge>}
                          </div>
                          <h3 className="text-base font-extrabold text-slate-900 leading-tight">{n.titre}</h3>
                          <p className="text-sm text-slate-700 mt-1 leading-relaxed whitespace-pre-wrap">
                            {n.contenu}
                          </p>
                        </div>

                        <div className="text-right flex-shrink-0">
                          <div className="text-xs font-bold text-slate-700 tabular-nums">
                            {new Date(n.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                          </div>
                          <div className="text-[10px] text-slate-500 font-bold tabular-nums">
                            {new Date(n.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
