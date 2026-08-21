import { createReferral } from "@/lib/academy/server";
import { academyError } from "@/app/api/academy/_shared";

export async function POST(request: Request): Promise<Response> {
  try {
    const input = await request.json();
    return Response.json({
      data: await createReferral({
        referralCode: String(input.referralCode ?? ""),
        studentName: String(input.studentName ?? ""),
        studentEmail: String(input.studentEmail ?? ""),
        studentPhone: input.studentPhone ? String(input.studentPhone) : undefined,
      }),
    });
  } catch (error) {
    return academyError(error);
  }
}
