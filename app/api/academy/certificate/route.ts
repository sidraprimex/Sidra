import { academyDashboard } from "@/lib/academy/server";
import { textPdf } from "@/lib/academy/simplePdf";
import { academyError } from "@/app/api/academy/_shared";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  try {
    const { academy, cms } = await academyDashboard(request);
    if (academy.status !== "active") {
      throw new Error("CERTIFICATE_REQUIRES_ACTIVE_PARTNER");
    }

    const body = [
      cms.certificateSubtitle,
      "",
      cms.certificateBody,
      "",
      `Academy: ${academy.academyName}`,
      `Authorized contact: ${academy.contactName}`,
      `Partner code: ${academy.referralCode}`,
      `Agreement version: ${academy.agreementVersion}`,
      `Valid from: ${academy.agreementStartedAt.slice(0, 10)}`,
      `Valid until: ${academy.agreementExpiresAt.slice(0, 10)}`,
      "",
      "This certificate remains valid only while the academy partnership is active and within the approved agreement period.",
    ].join("\n");

    const certificatePdf = textPdf(cms.certificateTitle, body);
    const certificateBuffer = Uint8Array.from(certificatePdf).buffer;

    return new Response(certificateBuffer, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition":
          'attachment; filename="Sidra-Academy-Partner-Certificate.pdf"',
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return academyError(error);
  }
}
