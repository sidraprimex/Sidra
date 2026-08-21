import { activateAcademy } from "@/lib/academy/server";
import { academyError } from "@/app/api/academy/_shared";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  try {
    const input = await request.json();
    return Response.json({
      data: await activateAcademy(request, {
        invite: String(input.invite ?? ""),
        academyName: String(input.academyName ?? ""),
        contactName: String(input.contactName ?? ""),
        phone: String(input.phone ?? ""),
        country: String(input.country ?? ""),
        city: String(input.city ?? ""),
        website: input.website ? String(input.website) : undefined,
        instagram: input.instagram ? String(input.instagram) : undefined,
        studentStrength: input.studentStrength ? String(input.studentStrength) : undefined,
        categories: Array.isArray(input.categories)
          ? input.categories.map(String)
          : [],
        agreementAccepted: input.agreementAccepted === true,
      }),
    });
  } catch (error) {
    return academyError(error);
  }
}
