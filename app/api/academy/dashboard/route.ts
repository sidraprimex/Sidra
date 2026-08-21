import { academyDashboard } from "@/lib/academy/server";
import { academyError } from "@/app/api/academy/_shared";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  try {
    return Response.json({ data: await academyDashboard(request) });
  } catch (error) {
    return academyError(error);
  }
}
