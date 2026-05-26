"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Check,
  Smartphone,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Users,
  MessageCircle,
  Bell,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  STUDENT_NAV,
  Card,
  Button,
  Input,
  Badge,
  SkeletonScreen,
  useToast,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;

type InitiateResponse = { payment?: { reference: string }; reference?: string };

const PROVIDERS = [
  { id: "MTN", label: "MTN MoMo", color: "bg-amber-400 text-amber-950" },
  { id: "Moov", label: "Moov Money", color: "bg-sky-400 text-sky-950" },
  { id: "Orange", label: "Orange Money", color: "bg-orange-400 text-orange-950" },
];

const PERKS = [
  { icon: Users, title: "Mentors débloqués", desc: "Accède à tous les mentors de ta filière" },
  { icon: MessageCircle, title: "Chat illimité", desc: "Échange sans limite avec les mentors" },
  { icon: Bell, title: "Notifs prioritaires", desc: "Reçois les annonces importantes en temps réel" },
  { icon: Sparkles, title: "Badge Premium", desc: "Visible sur ton profil et auprès des mentors" },
];

export default function Premium() {
  const { user, loading: authLoading } = useAuth();
  const { success, error: toastError } = useToast();
  const [loading, setLoading] = useState(false);
  const [paymentStarted, setPaymentStarted] = useState(false);
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [provider, setProvider] = useState("MTN");

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const handlePayment = async () => {
    if (!phone || phone.length < 8) {
      toastError("Numéro invalide", "Entre un numéro de téléphone valide (8 chiffres minimum).");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post<InitiateResponse>("/payments/initiate", { phone, provider });
      const ref = res.data?.payment?.reference || res.data?.reference;
      if (ref) {
        setReference(ref);
        setPaymentStarted(true);
      } else {
        toastError("Erreur", "Référence de paiement absente.");
      }
    } catch (err) {
      toastError("Paiement impossible", err instanceof ApiError ? err.message : "Erreur de connexion.");
    }
    setLoading(false);
  };

  const handleSimulatePayment = async () => {
    setLoading(true);
    try {
      await api.get("/payments/simulate/" + reference);
      success("Paiement confirmé !", "Tu es maintenant Premium. Redirection en cours...");
      setTimeout(() => (window.location.href = "/dashboard"), 1200);
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Impossible de valider le paiement.");
    }
    setLoading(false);
  };

  if (authLoading || !user) return <SkeletonScreen />;

  if (user.isPremium) return <AlreadyPremium name={user.name} onLogout={handleLogout} user={user} />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="student" items={STUDENT_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-sky-600 transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au dashboard
        </Link>

        <AnimatePresence mode="wait">
          {!paymentStarted ? (
            <motion.div
              key="pricing"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease }}
              className="grid md:grid-cols-[1.05fr_1fr] gap-6"
            >
              <BenefitsPanel />
              <PaymentForm
                phone={phone}
                setPhone={setPhone}
                provider={provider}
                setProvider={setProvider}
                loading={loading}
                onSubmit={handlePayment}
              />
            </motion.div>
          ) : (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, ease }}
            >
              <PaymentPending
                reference={reference}
                phone={phone}
                provider={provider}
                loading={loading}
                onConfirm={handleSimulatePayment}
                onCancel={() => setPaymentStarted(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function BenefitsPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 p-7 md:p-9 text-white"
    >
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 w-96 h-96 bg-sky-400/20 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-20 w-80 h-80 bg-blue-600/25 rounded-full blur-3xl"
      />
      <div className="relative space-y-6">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-black bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md shadow-amber-500/30">
          <Sparkles className="w-3 h-3" />
          Élève Premium
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
          Passe au niveau supérieur
        </h1>
        <p className="text-sky-100/90 leading-relaxed max-w-md">
          Débloque tout le potentiel d&apos;UniFlow avec un abonnement annuel au prix d&apos;un sandwich.
        </p>

        <div className="space-y-3 pt-2">
          {PERKS.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.4, ease }}
              className="flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-sky-400/15 border border-sky-300/25 flex items-center justify-center flex-shrink-0">
                <p.icon className="w-4 h-4 text-sky-200" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-white">{p.title}</p>
                <p className="text-xs text-sky-100/80 leading-relaxed mt-0.5">{p.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center gap-2 pt-4 text-xs text-sky-100/80 font-medium">
          <ShieldCheck className="w-4 h-4 text-sky-300" />
          Paiement sécurisé via Mobile Money
        </div>
      </div>
    </motion.div>
  );
}

function PaymentForm(props: {
  phone: string;
  setPhone: (v: string) => void;
  provider: string;
  setProvider: (v: string) => void;
  loading: boolean;
  onSubmit: () => void;
}) {
  return (
    <Card delay={0.1} className="p-6 md:p-8">
      <div className="text-center mb-6">
        <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
          Abonnement annuel
        </div>
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-5xl md:text-6xl font-black text-slate-900 tabular-nums">5 000</span>
          <span className="text-base font-bold text-slate-600">FCFA</span>
        </div>
        <div className="text-xs text-slate-500 font-medium mt-1">soit ~417 FCFA / mois</div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-slate-800 mb-2">Opérateur Mobile Money</label>
          <div className="grid grid-cols-3 gap-2">
            {PROVIDERS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => props.setProvider(p.id)}
                className={`relative py-2.5 rounded-xl text-xs font-bold transition-all border-2 ${
                  props.provider === p.id
                    ? "bg-blue-950 text-white border-blue-950 shadow-md shadow-blue-950/20"
                    : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                }`}
              >
                {p.label}
                {props.provider === p.id && (
                  <motion.span
                    layoutId="provider-check"
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-sky-500 border-2 border-white flex items-center justify-center"
                  >
                    <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                  </motion.span>
                )}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Numéro de téléphone"
          type="tel"
          value={props.phone}
          onChange={(e) => props.setPhone(e.target.value)}
          placeholder="Ex: 97123456"
          leftIcon={<Smartphone className="w-4 h-4" />}
          hint="Tu recevras une notification pour confirmer le paiement."
          autoComplete="tel"
        />

        <Button
          type="button"
          size="lg"
          loading={props.loading}
          onClick={props.onSubmit}
          className="w-full"
        >
          {props.loading ? "Traitement..." : "Payer 5 000 FCFA"}
        </Button>

        <div className="flex items-center justify-center gap-2 pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[11px] text-slate-500 font-semibold">Paiement 100% sécurisé</span>
        </div>
      </div>
    </Card>
  );
}

function PaymentPending(props: {
  reference: string;
  phone: string;
  provider: string;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Card className="p-8 md:p-10 max-w-lg mx-auto text-center">
      <motion.div
        animate={{ rotate: [0, 0, 0] }}
        className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Clock className="w-8 h-8 text-amber-950" />
        </motion.div>
      </motion.div>

      <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Paiement en attente</h2>
      <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
        Vérifie ton téléphone{" "}
        <strong className="text-slate-900 font-extrabold">{props.phone}</strong> ({props.provider}) et
        confirme le paiement de <strong className="text-slate-900 font-extrabold">5 000 FCFA</strong>.
      </p>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 my-6">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Référence</div>
        <div className="text-sm font-mono font-black text-slate-900 mt-1">{props.reference}</div>
      </div>

      <div className="space-y-3">
        <Button
          variant="secondary"
          size="lg"
          loading={props.loading}
          onClick={props.onConfirm}
          className="w-full"
          leftIcon={!props.loading ? <CheckCircle2 className="w-4 h-4" /> : undefined}
        >
          {props.loading ? "Vérification..." : "J'ai payé — Confirmer"}
        </Button>
        <button
          type="button"
          onClick={props.onCancel}
          className="text-sm text-slate-600 hover:text-slate-900 font-semibold transition-colors"
        >
          Annuler et changer d&apos;opérateur
        </button>
      </div>

      <Badge tone="sky" size="xs" className="mt-6">
        Mode démo · clique « Confirmer » pour simuler
      </Badge>
    </Card>
  );
}

function AlreadyPremium({
  name,
  onLogout,
  user,
}: {
  name: string;
  onLogout: () => void;
  user: { name: string; role?: string; isPremium?: boolean };
}) {
  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="student" items={STUDENT_NAV} user={user} onLogout={onLogout} />

      <div className="max-w-2xl mx-auto px-4 md:px-6 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 p-10 md:p-12 text-white text-center"
        >
          <div
            aria-hidden="true"
            className="absolute -top-32 -right-32 w-96 h-96 bg-sky-400/20 rounded-full blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-20 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl"
          />
          <div className="relative">
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 220, damping: 16 }}
              className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center shadow-xl shadow-amber-500/40"
            >
              <Sparkles className="w-10 h-10 text-amber-950" />
            </motion.div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 px-3 py-1 rounded-full uppercase tracking-wider mb-4 shadow-md shadow-amber-500/30">
              <Sparkles className="w-3 h-3" />
              Élève Premium
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">
              Tu es déjà Premium, {name.split(" ")[0]} !
            </h1>
            <p className="text-sky-100/90 max-w-md mx-auto mb-7 leading-relaxed">
              Profite de tous les avantages d&apos;UniFlow : mentors, chat illimité et notifications
              prioritaires.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/dashboard">
                <Button className="bg-white hover:bg-slate-100 text-blue-950 shadow-lg">
                  Retour au dashboard
                </Button>
              </Link>
              <Link href="/mentors">
                <Button
                  variant="ghost"
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/20"
                >
                  Voir les mentors
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
