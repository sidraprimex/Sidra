import { academyAgreementText } from "@/lib/academy/agreementText";
import { academyDashboard } from "@/lib/academy/server";
import { textPdf } from "@/lib/academy/simplePdf";
import { academyError } from "@/app/api/academy/_shared";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  try {
    const dashboard = await academyDashboard(request);
    const body =
      dashboard.academy.agreementSnapshot ||
      academyAgreementText(dashboard.cms, dashboard.academy);
    const pdf = textPdf(dashboard.cms.agreementTitle, body);

    const pdfBuffer = Uint8Array.from(pdf).buffer;

    return new Response(pdfBuffer, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition":
          'attachment; filename="Sidra-Academy-Partnership-Agreement.pdf"',
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return academyError(error);
  }
}
