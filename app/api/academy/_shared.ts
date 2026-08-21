export function academyError(error: unknown): Response {
  const message =
    error instanceof Error ? error.message : "ACADEMY_REQUEST_FAILED";
  const status =
    message.includes("AUTH") || message.includes("SESSION")
      ? 401
      : message.includes("PERMISSION") ||
          message.includes("ACCESS_DENIED")
        ? 403
        : 400;

  return Response.json({ error: message }, { status });
}
