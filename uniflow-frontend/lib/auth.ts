"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "./api";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN" | "DELEGUE";
  filiere: string | null;
  niveau: string | null;
  isPremium: boolean;
};

type MeResponse = { user: CurrentUser };

export async function fetchCurrentUser(): Promise<CurrentUser | null> {
  try {
    const res = await api.get<MeResponse>("/auth/me");
    return res.data?.user ?? null;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null;
    throw err;
  }
}

export async function logout(): Promise<void> {
  try {
    await api.post("/auth/logout");
  } catch {
    // cookie deja absent ou erreur reseau: on ignore
  }
}

type UseAuthOptions = { redirectTo?: string | null };

export function useAuth(options: UseAuthOptions = {}) {
  const { redirectTo = "/login" } = options;
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const current = await fetchCurrentUser();
      if (!mounted) return;
      if (!current && redirectTo) {
        window.location.href = redirectTo;
        return;
      }
      setUser(current);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [redirectTo]);

  return { user, loading, setUser };
}
