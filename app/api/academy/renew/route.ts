import { requestRenewal } from "@/lib/academy/server";
import { academyError } from "@/app/api/academy/_shared";

export async function POST(request: Request): Promise<Response> {
  try {
    await requestRenewal(request);
    return Response.json({ data: { ok: true } });
  } catch (error) {
    return academyError(error);
  }
}
