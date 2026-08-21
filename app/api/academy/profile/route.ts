import { academyError } from "@/app/api/academy/_shared";
import { updateAcademyProfile } from "@/lib/academy/server";

export const dynamic = "force-dynamic";

export async function PUT(request: Request): Promise<Response> {
  try {
    const input = (await request.json()) as {
      academyName?: string;
      contactName?: string;
      phone?: string;
      country?: string;
      city?: string;
      website?: string;
      instagram?: string;
      studentStrength?: string;
      profilePhotoUrl?: string;
    };

    const academy = await updateAcademyProfile(request, {
      academyName: String(input.academyName ?? ""),
      contactName: String(input.contactName ?? ""),
      phone: String(input.phone ?? ""),
      country: String(input.country ?? ""),
      city: String(input.city ?? ""),
      website: String(input.website ?? ""),
      instagram: String(input.instagram ?? ""),
      studentStrength: String(input.studentStrength ?? ""),
      profilePhotoUrl: String(input.profilePhotoUrl ?? ""),
    });

    return Response.json({ academy });
  } catch (error) {
    return academyError(error);
  }
}
