export function AcademyStatusMessage({
  message,
  tone = "info",
}: {
  readonly message?: string;
  readonly tone?: "error" | "info" | "success";
}): React.JSX.Element | null {
  if (!message) return null;
  const cls =
    tone === "error"
      ? "border-red-300 bg-red-50 text-red-800"
      : tone === "success"
        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
        : "border-black/10 bg-white/80 text-[var(--color-deep-plum)]";
  return <p role={tone === "error" ? "alert" : "status"} className={`rounded-2xl border px-4 py-3 text-sm leading-6 ${cls}`}>{message}</p>;
}
