import {
  adminAcademySnapshot,
  adminUpdateAcademy,
  createAcademyInvite,
} from "@/lib/academy/server";
import { academyError } from "@/app/api/academy/_shared";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  try {
    return Response.json({ data: await adminAcademySnapshot(request) });
  } catch (error) {
    return academyError(error);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const input = await request.json();

    if (input.action === "create-invite") {
      return Response.json({
        data: await createAcademyInvite(request, {
          academyName: input.academyName ? String(input.academyName) : undefined,
          email: input.email ? String(input.email) : undefined,
          expiresInDays: Number(input.expiresInDays ?? 14),
        }),
      });
    }

    await adminUpdateAcademy(request, input);
    return Response.json({ data: { ok: true } });
  } catch (error) {
    return academyError(error);
  }
}
