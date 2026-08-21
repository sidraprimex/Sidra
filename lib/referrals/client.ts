import { requireFirebaseServices } from "@/services/firebaseClient";

export async function referralApi<T>(url: string, init?: RequestInit): Promise<T> {
  const { auth } = requireFirebaseServices();
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in first.");

  const response = await fetch(url, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
      authorization: `Bearer ${await user.getIdToken()}`,
    },
  });

  const payload = (await response.json().catch(() => null)) as
    | (T & { error?: string })
    | null;

  if (!response.ok || !payload) {
    throw new Error(payload?.error ?? "Referral request failed.");
  }

  return payload;
}
