"use client";

import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { academyApi } from "@/lib/academy/client";
import { requireFirebaseServices } from "@/services/firebaseClient";
import type { AcademyDashboardData } from "@/types/academy";

export function useAcademyDashboard() {
  const [data, setData] = useState<AcademyDashboardData | null>(null);
  const [message, setMessage] = useState("Loading academy dashboard...");

  const load = useCallback(async () => {
    try {
      setData(await academyApi<AcademyDashboardData>("/api/academy/dashboard"));
      setMessage("");
    } catch (error) {
      setData(null);
      setMessage(error instanceof Error ? error.message : "Unable to load Academy dashboard.");
    }
  }, []);

  useEffect(() => {
    const { auth } = requireFirebaseServices();
    return onAuthStateChanged(auth, (user) => {
      if (!user) {
        setData(null);
        setMessage("Please sign in to your Academy Partner account.");
        return;
      }
      void load();
    });
  }, [load]);

  return { data, message, reload: load };
}
