"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Search,
  Ban,
  UnlockKeyhole,
  Trash2,
  Crown,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { logout } from "@/lib/auth";
import {
  NavBar,
  ADMIN_NAV,
  Card,
  Button,
  Input,
  Select,
  Badge,
  PageHeader,
  StatCard,
  SkeletonScreen,
  useToast,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN" | "DELEGUE";
  filiere?: string;
  niveau?: string;
  isPremium?: boolean;
  isBlocked?: boolean;
  mentorProfile?: unknown;
  createdAt: string;
};

export default function AdminUsersPage() {
  const { user, loading: authLoading } = useAuth();
  const { success, error: toastError } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [filterFiliere, setFilterFiliere] = useState("");
  const [filterPremium, setFilterPremium] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get<AdminUser[]>("/admin/users");
      if (res.data) setUsers(res.data);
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
    fetchUsers();
  }, [user, fetchUsers]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Supprimer "${name}" ? Cette action est irréversible.`)) return;
    try {
      await api.delete("/admin/users/" + id);
      success("Utilisateur supprimé");
      fetchUsers();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Suppression impossible.");
    }
  };

  const handleBlock = async (id: string, name: string, blocked: boolean) => {
    const action = blocked ? "débloquer" : "bloquer";
    if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} "${name}" ?`)) return;
    try {
      const res = await api.put<{ isBlocked?: boolean }>("/admin/users/" + id + "/block");
      success(res.message || "Action effectuée");
      fetchUsers();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Action impossible.");
    }
  };

  const handleChangeRole = async (id: string, newRole: string) => {
    if (!confirm(`Changer le rôle en ${newRole} ?`)) return;
    try {
      await api.put("/admin/users/" + id, { role: newRole });
      success("Rôle modifié");
      fetchUsers();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Modification impossible.");
    }
  };

  const filieresUnique: string[] = useMemo(
    () => Array.from(new Set(users.map((u) => u.filiere).filter((f): f is string => Boolean(f)))),
    [users]
  );

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        const s = search.trim().toLowerCase();
        if (s && !u.name?.toLowerCase().includes(s) && !u.email?.toLowerCase().includes(s)) return false;
        if (filterRole && u.role !== filterRole) return false;
        if (filterFiliere && u.filiere !== filterFiliere) return false;
        if (filterPremium === "yes" && !u.isPremium) return false;
        if (filterPremium === "no" && u.isPremium) return false;
        if (filterStatus === "blocked" && !u.isBlocked) return false;
        if (filterStatus === "active" && u.isBlocked) return false;
        return true;
      }),
    [users, search, filterRole, filterFiliere, filterPremium, filterStatus]
  );

  const stats = useMemo(
    () => ({
      total: users.length,
      students: users.filter((u) => u.role === "STUDENT").length,
      mentors: users.filter((u) => u.mentorProfile).length,
      premium: users.filter((u) => u.isPremium).length,
      blocked: users.filter((u) => u.isBlocked).length,
    }),
    [users]
  );

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="admin" items={ADMIN_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <PageHeader
          eyebrow={
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 tracking-wider uppercase">
              <Users className="w-3.5 h-3.5" /> Communauté
            </span>
          }
          title="Utilisateurs"
          description="Gère tous les comptes de la plateforme et modère les accès."
        />

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <StatCard label="Total" value={stats.total} tone="blue" delay={0.05} />
          <StatCard label="Étudiants" value={stats.students} tone="sky" delay={0.1} />
          <StatCard label="Mentors" value={stats.mentors} tone="purple" delay={0.15} />
          <StatCard label="Premium" value={stats.premium} tone="amber" delay={0.2} />
          <StatCard label="Bloqués" value={stats.blocked} tone="red" delay={0.25} />
        </div>

        <Card className="p-5">
          <div className="grid md:grid-cols-5 gap-3">
            <div className="md:col-span-2">
              <Input
                label="Recherche"
                placeholder="Nom ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>
            <Select label="Rôle" value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
              <option value="">Tous</option>
              <option value="STUDENT">Étudiants</option>
              <option value="ADMIN">Admins</option>
              <option value="DELEGUE">Délégués</option>
            </Select>
            <Select label="Filière" value={filterFiliere} onChange={(e) => setFilterFiliere(e.target.value)}>
              <option value="">Toutes</option>
              {filieresUnique.map((f) => <option key={f} value={f}>{f}</option>)}
            </Select>
            <Select label="Statut" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">Tous</option>
              <option value="active">Actifs</option>
              <option value="blocked">Bloqués</option>
            </Select>
          </div>
          <div className="mt-3">
            <Select
              label="Premium"
              value={filterPremium}
              onChange={(e) => setFilterPremium(e.target.value)}
              wrapperClassName="md:max-w-xs"
            >
              <option value="">Tous</option>
              <option value="yes">Premium uniquement</option>
              <option value="no">Non premium</option>
            </Select>
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
              {filtered.length} utilisateur{filtered.length > 1 ? "s" : ""}
            </h2>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-slate-500">Chargement...</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-semibold text-slate-600">Aucun utilisateur trouvé.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              <AnimatePresence initial={false}>
                {filtered.map((u, i) => (
                  <motion.div
                    key={u.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ delay: Math.min(i * 0.015, 0.15), duration: 0.25, ease }}
                    className={`p-4 transition-colors ${u.isBlocked ? "bg-red-50/40" : "hover:bg-sky-50/40"}`}
                  >
                    <div className="flex items-center gap-4 flex-wrap">
                      <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-black text-sm flex-shrink-0 ${
                          u.isBlocked
                            ? "bg-slate-400"
                            : u.role === "ADMIN"
                            ? "bg-gradient-to-br from-red-500 to-red-600"
                            : u.mentorProfile
                            ? "bg-gradient-to-br from-purple-500 to-purple-600"
                            : "bg-gradient-to-br from-blue-950 to-sky-700"
                        }`}
                      >
                        {u.name?.charAt(0).toUpperCase()}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className={`text-sm font-extrabold truncate ${u.isBlocked ? "text-slate-500 line-through" : "text-slate-900"}`}>
                            {u.name}
                          </h3>
                          {u.isBlocked && <Badge tone="red" size="xs">Bloqué</Badge>}
                          {u.isPremium && !u.isBlocked && <Badge tone="premium" size="xs">Premium</Badge>}
                          {u.role === "ADMIN" && <Badge tone="admin" size="xs">Admin</Badge>}
                          {Boolean(u.mentorProfile) && <Badge tone="purple" size="xs">Mentor</Badge>}
                          {u.role === "DELEGUE" && <Badge tone="delegue" size="xs">Délégué</Badge>}
                        </div>
                        <p className="text-xs text-slate-600 font-medium mt-0.5 truncate">{u.email}</p>
                        {u.filiere && (
                          <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                            {u.filiere} · {u.niveau}
                          </p>
                        )}
                      </div>

                      <div className="hidden lg:flex flex-col items-end text-[10px] font-semibold text-slate-500 flex-shrink-0">
                        <span>Inscrit le</span>
                        <span className="font-bold text-slate-700 tabular-nums">
                          {new Date(u.createdAt).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      {u.id !== user?.id && (
                        <div className="flex gap-1.5 flex-wrap flex-shrink-0">
                          {u.role !== "ADMIN" && !u.isBlocked && (
                            <Button
                              size="sm"
                              variant="secondary"
                              leftIcon={<Crown className="w-3.5 h-3.5" />}
                              onClick={() => handleChangeRole(u.id, "ADMIN")}
                              title="Promouvoir Admin"
                            >
                              Admin
                            </Button>
                          )}
                          {u.role !== "ADMIN" && (
                            <Button
                              size="sm"
                              variant={u.isBlocked ? "primary" : "outline"}
                              leftIcon={
                                u.isBlocked ? (
                                  <UnlockKeyhole className="w-3.5 h-3.5" />
                                ) : (
                                  <Ban className="w-3.5 h-3.5" />
                                )
                              }
                              onClick={() => handleBlock(u.id, u.name, Boolean(u.isBlocked))}
                            >
                              {u.isBlocked ? "Débloquer" : "Bloquer"}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="danger"
                            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                            onClick={() => handleDelete(u.id, u.name)}
                          >
                            Suppr.
                          </Button>
                        </div>
                      )}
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
