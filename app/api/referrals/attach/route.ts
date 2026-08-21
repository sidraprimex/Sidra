import { attachPartnerReferral } from "@/lib/referrals/server";

export async function POST(request: Request): Promise<Response> {
  try {
    const input = (await request.json()) as { applicationId?: string; referralCode?: string };
    return Response.json(
      await attachPartnerReferral(request, {
        applicationId: String(input.applicationId ?? ""),
        referralCode: String(input.referralCode ?? ""),
      }),
    );
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "REFERRAL_ERROR" },
      { status: 400 },
    );
  }
}
