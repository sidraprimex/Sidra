import { requireFirebaseServices } from "@/services/firebaseClient";

export async function downloadAcademyFile(url: string, filename: string): Promise<void> {
  const { auth } = requireFirebaseServices();
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in first.");

  const response = await fetch(url, {
    headers: { authorization: `Bearer ${await user.getIdToken()}` },
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(typeof payload?.error === "string" ? payload.error : "Download failed.");
  }

  const blob = await response.blob();
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(href);
}
