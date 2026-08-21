import { academyCms, requireAcademyAdmin, saveAcademyCms } from "@/lib/academy/server";
import { academyError } from "@/app/api/academy/_shared";
import type { AcademyCmsConfig } from "@/types/academy";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  try {
    await requireAcademyAdmin(request);
    return Response.json({ data: await academyCms() });
  } catch (error) {
    return academyError(error);
  }
}

export async function PUT(request: Request): Promise<Response> {
  try {
    const input = (await request.json()) as AcademyCmsConfig;
    await saveAcademyCms(request, input);
    return Response.json({ data: { ok: true } });
  } catch (error) {
    return academyError(error);
  }
}
