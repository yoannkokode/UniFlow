"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Plus, X, Pencil, Trash2, MapPin, User } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  ADMIN_NAV,
  Card,
  Button,
  Input,
  Select,
  Badge,
  PageHeader,
  SkeletonScreen,
  useToast,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;
const NIVEAUX = ["L1", "L2", "L3"];
const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

type Schedule = {
  id: string;
  matiere: string;
  professeur?: string;
  filiere: string;
  niveau: string;
  jour: string;
  heureDebut: string;
  heureFin: string;
  roomId?: string;
  room?: { id: string; nom: string };
};
type Room = { id: string; nom: string };
type Filiere = { id: string; nom: string };

type SchedulePayload = {
  matiere: string;
  professeur: string | null;
  filiere: string;
  niveau: string;
  jour: string;
  heureDebut: string;
  heureFin: string;
  roomId: string | null;
};

const emptyForm = {
  matiere: "",
  professeur: "",
  filiere: "",
  niveau: "",
  jour: "",
  heureDebut: "",
  heureFin: "",
  roomId: "",
};

export default function AdminSchedulesPage() {
  const { user, loading: authLoading } = useAuth();
  const { success, error: toastError } = useToast();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [FILIERES, setFILIERES] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [filterFiliere, setFilterFiliere] = useState("");
  const [filterNiveau, setFilterNiveau] = useState("");
  const [filterJour, setFilterJour] = useState("");

  const [form, setForm] = useState(emptyForm);

  const fetchData = useCallback(async () => {
    try {
      const [sRes, rRes, fRes] = await Promise.all([
        api.get<Schedule[]>("/schedules"),
        api.get<Room[]>("/rooms"),
        api.get<Filiere[]>("/filieres"),
      ]);
      if (sRes.data) setSchedules(sRes.data);
      if (rRes.data) setRooms(rRes.data);
      if (fRes.data) setFILIERES(fRes.data.map((f) => f.nom));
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
    fetchData();
  }, [user, fetchData]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (s: Schedule) => {
    setForm({
      matiere: s.matiere,
      professeur: s.professeur || "",
      filiere: s.filiere,
      niveau: s.niveau,
      jour: s.jour,
      heureDebut: s.heureDebut,
      heureFin: s.heureFin,
      roomId: s.roomId || "",
    });
    setEditingId(s.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.matiere || !form.filiere || !form.niveau || !form.jour || !form.heureDebut || !form.heureFin) {
      toastError("Champs manquants", "Remplis tous les champs obligatoires (*).");
      return;
    }
    setSaving(true);
    const payload: SchedulePayload = {
      matiere: form.matiere,
      professeur: form.professeur || null,
      filiere: form.filiere,
      niveau: form.niveau,
      jour: form.jour,
      heureDebut: form.heureDebut,
      heureFin: form.heureFin,
      roomId: form.roomId || null,
    };
    try {
      if (editingId) await api.put("/schedules/" + editingId, payload);
      else await api.post("/schedules", payload);
      success(editingId ? "Cours modifié" : "Cours ajouté");
      resetForm();
      fetchData();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Enregistrement impossible.");
    }
    setSaving(false);
  };

  const handleDelete = async (id: string, matiere: string) => {
    if (!confirm(`Supprimer "${matiere}" ?`)) return;
    try {
      await api.delete("/schedules/" + id);
      success("Cours supprimé");
      fetchData();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Suppression impossible.");
    }
  };

  const filtered = schedules.filter(
    (s) =>
      (!filterFiliere || s.filiere === filterFiliere) &&
      (!filterNiveau || s.niveau === filterNiveau) &&
      (!filterJour || s.jour === filterJour)
  );

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="admin" items={ADMIN_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <PageHeader
          eyebrow={
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 tracking-wider uppercase">
              <Calendar className="w-3.5 h-3.5" /> Planning
            </span>
          }
          title="Emploi du temps"
          description="Gère les cours, les horaires et les affectations de salles."
          actions={
            <Button
              onClick={() => {
                if (showForm) resetForm();
                else {
                  setEditingId(null);
                  setForm(emptyForm);
                  setShowForm(true);
                }
              }}
              leftIcon={showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            >
              {showForm ? "Annuler" : "Nouveau cours"}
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
                  {editingId ? "Modifier le cours" : "Nouveau cours"}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Matière"
                      required
                      value={form.matiere}
                      onChange={(e) => setForm({ ...form, matiere: e.target.value })}
                      placeholder="Ex: Algorithmique"
                    />
                    <Input
                      label="Professeur"
                      value={form.professeur}
                      onChange={(e) => setForm({ ...form, professeur: e.target.value })}
                      placeholder="Ex: Dr. Kouassi"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Select
                      label="Filière"
                      required
                      value={form.filiere}
                      onChange={(e) => setForm({ ...form, filiere: e.target.value })}
                    >
                      <option value="">Choisir</option>
                      {FILIERES.map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </Select>
                    <Select
                      label="Niveau"
                      required
                      value={form.niveau}
                      onChange={(e) => setForm({ ...form, niveau: e.target.value })}
                    >
                      <option value="">Choisir</option>
                      {NIVEAUX.map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="grid md:grid-cols-4 gap-4">
                    <Select
                      label="Jour"
                      required
                      value={form.jour}
                      onChange={(e) => setForm({ ...form, jour: e.target.value })}
                    >
                      <option value="">Choisir</option>
                      {JOURS.map((j) => (
                        <option key={j} value={j}>{j}</option>
                      ))}
                    </Select>
                    <Input
                      label="Début"
                      type="time"
                      required
                      value={form.heureDebut}
                      onChange={(e) => setForm({ ...form, heureDebut: e.target.value })}
                    />
                    <Input
                      label="Fin"
                      type="time"
                      required
                      value={form.heureFin}
                      onChange={(e) => setForm({ ...form, heureFin: e.target.value })}
                    />
                    <Select
                      label="Salle"
                      value={form.roomId}
                      onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                    >
                      <option value="">Aucune</option>
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>{r.nom}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button type="button" variant="outline" onClick={resetForm} className="flex-1">
                      Annuler
                    </Button>
                    <Button type="submit" variant="secondary" loading={saving} className="flex-1">
                      {editingId ? "Modifier" : "Créer le cours"}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="p-5">
          <div className="grid md:grid-cols-3 gap-4">
            <Select
              label="Filière"
              value={filterFiliere}
              onChange={(e) => setFilterFiliere(e.target.value)}
            >
              <option value="">Toutes les filières</option>
              {FILIERES.map((f) => <option key={f} value={f}>{f}</option>)}
            </Select>
            <Select
              label="Niveau"
              value={filterNiveau}
              onChange={(e) => setFilterNiveau(e.target.value)}
            >
              <option value="">Tous les niveaux</option>
              {NIVEAUX.map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
            <Select
              label="Jour"
              value={filterJour}
              onChange={(e) => setFilterJour(e.target.value)}
            >
              <option value="">Tous les jours</option>
              {JOURS.map((j) => <option key={j} value={j}>{j}</option>)}
            </Select>
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Cours</h2>
            <span className="text-xs font-bold text-slate-500">{filtered.length} résultat{filtered.length > 1 ? "s" : ""}</span>
          </div>
          {loading ? (
            <div className="p-6 text-sm text-slate-500">Chargement...</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
                <Calendar className="w-7 h-7 text-slate-400" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">Aucun cours</h3>
              <p className="text-sm text-slate-500 mt-1">Ajoute un cours ou change les filtres.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              <AnimatePresence initial={false}>
                {filtered.map((s, i) => (
                  <motion.div
                    key={s.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ delay: Math.min(i * 0.02, 0.2), duration: 0.25, ease }}
                    className="group p-4 hover:bg-sky-50/40 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-1.5 h-14 rounded-full bg-gradient-to-b from-sky-400 to-sky-500 flex-shrink-0" />

                      <div className="w-20 flex flex-col items-center flex-shrink-0 text-center">
                        <span className="text-xs font-black text-slate-900">{s.jour.slice(0, 3)}</span>
                        <span className="text-[10px] text-slate-500 font-bold tabular-nums mt-0.5">{s.heureDebut}</span>
                        <span className="text-[10px] text-slate-400 font-bold tabular-nums">{s.heureFin}</span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-extrabold text-slate-900 truncate">{s.matiere}</h3>
                        {s.professeur && (
                          <p className="text-xs text-slate-600 font-medium mt-0.5 flex items-center gap-1 truncate">
                            <User className="w-3 h-3" /> {s.professeur}
                          </p>
                        )}
                        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                          <Badge tone="blue" size="xs">{s.filiere}</Badge>
                          <Badge tone="purple" size="xs">{s.niveau}</Badge>
                          {s.room && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded-full">
                              <MapPin className="w-2.5 h-2.5" />
                              {s.room.nom}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 flex-shrink-0">
                        <Button size="sm" variant="outline" leftIcon={<Pencil className="w-3.5 h-3.5" />} onClick={() => handleEdit(s)}>
                          Modifier
                        </Button>
                        <Button size="sm" variant="danger" leftIcon={<Trash2 className="w-3.5 h-3.5" />} onClick={() => handleDelete(s.id, s.matiere)}>
                          Supp.
                        </Button>
                      </div>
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
