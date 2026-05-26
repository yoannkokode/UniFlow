"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, Plus, Pencil, Trash2, X } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  ADMIN_NAV,
  Card,
  Button,
  Input,
  PageHeader,
  SkeletonScreen,
  useToast,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;

type Filiere = { id: string; nom: string; description?: string };

export default function AdminFilieresPage() {
  const { user, loading: authLoading } = useAuth();
  const { success, error: toastError } = useToast();
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ nom: "", description: "" });

  const fetchFilieres = useCallback(async () => {
    try {
      const res = await api.get<Filiere[]>("/filieres");
      if (res.data) setFilieres(res.data);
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
    fetchFilieres();
  }, [user, fetchFilieres]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const resetForm = () => {
    setForm({ nom: "", description: "" });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (f: Filiere) => {
    setForm({ nom: f.nom, description: f.description || "" });
    setEditingId(f.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nom) {
      toastError("Champ manquant", "Le sigle est obligatoire.");
      return;
    }
    setSaving(true);
    const payload = { nom: form.nom.toUpperCase(), description: form.description };
    try {
      if (editingId) await api.put("/filieres/" + editingId, payload);
      else await api.post("/filieres", payload);
      success(editingId ? "Filière modifiée" : "Filière créée");
      resetForm();
      fetchFilieres();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Enregistrement impossible.");
    }
    setSaving(false);
  };

  const handleDelete = async (id: string, nom: string) => {
    if (!confirm(`Supprimer la filière "${nom}" ?`)) return;
    try {
      await api.delete("/filieres/" + id);
      success("Filière supprimée");
      fetchFilieres();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Suppression impossible.");
    }
  };

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="admin" items={ADMIN_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <PageHeader
          eyebrow={
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 tracking-wider uppercase">
              <GraduationCap className="w-3.5 h-3.5" /> Référentiel
            </span>
          }
          title="Filières"
          description="Gère les filières proposées à Pigier Bénin."
          actions={
            <Button
              onClick={() => {
                if (showForm) resetForm();
                else {
                  setEditingId(null);
                  setForm({ nom: "", description: "" });
                  setShowForm(true);
                }
              }}
              leftIcon={showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            >
              {showForm ? "Annuler" : "Nouvelle filière"}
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
              <Card className="p-6">
                <h2 className="text-base font-extrabold text-slate-900 mb-4">
                  {editingId ? "Modifier la filière" : "Nouvelle filière"}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Sigle"
                    required
                    maxLength={10}
                    value={form.nom}
                    onChange={(e) => setForm({ ...form, nom: e.target.value })}
                    placeholder="Ex: RGL"
                    hint="Le sigle sera mis en majuscules automatiquement."
                    className="uppercase"
                  />
                  <Input
                    label="Description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Ex: Licence en Réseaux et Génie Logiciel"
                  />
                  <div className="flex gap-2 pt-2">
                    <Button type="button" variant="outline" onClick={resetForm} className="flex-1">
                      Annuler
                    </Button>
                    <Button type="submit" variant="secondary" loading={saving} className="flex-1">
                      {editingId ? "Modifier" : "Créer la filière"}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
              Filières enregistrées
            </h2>
            <span className="text-xs font-bold text-slate-500">{filieres.length} au total</span>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-slate-500">Chargement...</div>
          ) : filieres.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
                <GraduationCap className="w-7 h-7 text-slate-400" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">Aucune filière</h3>
              <p className="text-sm text-slate-500 mt-1">Crée la première filière pour commencer.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              <AnimatePresence initial={false}>
                {filieres.map((f, i) => (
                  <motion.div
                    key={f.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: Math.min(i * 0.03, 0.2), duration: 0.3, ease }}
                    whileHover={{ y: -2 }}
                    className="group bg-gradient-to-br from-sky-50/60 to-white border border-slate-200 hover:border-sky-300 rounded-2xl p-4 transition-colors"
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-950 text-white flex items-center justify-center font-black text-xs flex-shrink-0 shadow-md shadow-blue-950/20">
                        {f.nom}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-extrabold text-slate-900">{f.nom}</h3>
                        {f.description && (
                          <p className="text-xs text-slate-600 font-medium mt-0.5 line-clamp-2 leading-relaxed">
                            {f.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<Pencil className="w-3.5 h-3.5" />}
                        className="flex-1"
                        onClick={() => handleEdit(f)}
                      >
                        Modifier
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                        className="flex-1"
                        onClick={() => handleDelete(f.id, f.nom)}
                      >
                        Supprimer
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
