import { sellerReferralDashboard } from "@/lib/referrals/server";

export async function GET(request: Request): Promise<Response> {
  try {
    return Response.json(await sellerReferralDashboard(request));
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "REFERRAL_ERROR" },
      { status: 400 },
    );
  }
}
