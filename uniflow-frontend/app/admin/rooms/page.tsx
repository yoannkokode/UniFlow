"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, Plus, Pencil, Trash2, X } from "lucide-react";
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

type Room = { id: string; nom: string; batiment?: string };

export default function AdminRoomsPage() {
  const { user, loading: authLoading } = useAuth();
  const { success, error: toastError } = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ nom: "", batiment: "" });

  const fetchRooms = useCallback(async () => {
    try {
      const res = await api.get<Room[]>("/rooms");
      if (res.data) setRooms(res.data);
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
    fetchRooms();
  }, [user, fetchRooms]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const resetForm = () => {
    setForm({ nom: "", batiment: "" });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (room: Room) => {
    setForm({ nom: room.nom, batiment: room.batiment || "" });
    setEditingId(room.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nom) {
      toastError("Champ manquant", "Le nom de la salle est obligatoire.");
      return;
    }
    setSaving(true);
    const payload = { nom: form.nom, batiment: form.batiment || null };
    try {
      if (editingId) await api.put("/rooms/" + editingId, payload);
      else await api.post("/rooms", payload);
      success(editingId ? "Salle modifiée" : "Salle créée", "Opération effectuée.");
      resetForm();
      fetchRooms();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Enregistrement impossible.");
    }
    setSaving(false);
  };

  const handleDelete = async (id: string, nom: string) => {
    if (!confirm(`Supprimer la salle "${nom}" ?`)) return;
    try {
      await api.delete("/rooms/" + id);
      success("Salle supprimée");
      fetchRooms();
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
              <Building2 className="w-3.5 h-3.5" /> Ressources
            </span>
          }
          title="Salles"
          description="Gère les salles de cours de Pigier Bénin."
          actions={
            <Button
              onClick={() => {
                if (showForm) resetForm();
                else {
                  setEditingId(null);
                  setForm({ nom: "", batiment: "" });
                  setShowForm(true);
                }
              }}
              leftIcon={showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            >
              {showForm ? "Annuler" : "Nouvelle salle"}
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
                  {editingId ? "Modifier la salle" : "Nouvelle salle"}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Nom de la salle"
                      required
                      value={form.nom}
                      onChange={(e) => setForm({ ...form, nom: e.target.value })}
                      placeholder="Ex: B204"
                    />
                    <Input
                      label="Bâtiment"
                      value={form.batiment}
                      onChange={(e) => setForm({ ...form, batiment: e.target.value })}
                      placeholder="Ex: Bâtiment B"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button type="button" variant="outline" onClick={resetForm} className="flex-1">
                      Annuler
                    </Button>
                    <Button type="submit" variant="secondary" loading={saving} className="flex-1">
                      {editingId ? "Modifier" : "Créer la salle"}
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
              Salles enregistrées
            </h2>
            <span className="text-xs font-bold text-slate-500">{rooms.length} au total</span>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-slate-500">Chargement...</div>
          ) : rooms.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
                <Building2 className="w-7 h-7 text-slate-400" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">Aucune salle</h3>
              <p className="text-sm text-slate-500 mt-1">Clique « Nouvelle salle » pour commencer.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              <AnimatePresence initial={false}>
                {rooms.map((room, i) => (
                  <motion.div
                    key={room.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: Math.min(i * 0.03, 0.2), duration: 0.3, ease }}
                    whileHover={{ y: -2 }}
                    className="group bg-gradient-to-br from-sky-50/60 to-white border border-slate-200 hover:border-sky-300 rounded-2xl p-4 transition-colors"
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-950 text-white flex items-center justify-center font-black text-sm flex-shrink-0 shadow-md shadow-blue-950/20">
                        {room.nom.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-extrabold text-slate-900 truncate">{room.nom}</h3>
                        {room.batiment && (
                          <p className="text-xs text-slate-600 font-semibold mt-0.5 truncate">{room.batiment}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<Pencil className="w-3.5 h-3.5" />}
                        className="flex-1"
                        onClick={() => handleEdit(room)}
                      >
                        Modifier
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                        className="flex-1"
                        onClick={() => handleDelete(room.id, room.nom)}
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
