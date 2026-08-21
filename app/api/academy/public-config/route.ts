import { academyCms } from "@/lib/academy/server";
import { academyError } from "@/app/api/academy/_shared";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    return Response.json({ data: await academyCms() });
  } catch (error) {
    return academyError(error);
  }
}
