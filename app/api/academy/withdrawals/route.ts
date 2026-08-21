import { academyError } from "@/app/api/academy/_shared";
import { academyEarnings, requestAcademyWithdrawal } from "@/lib/academy/finance";

export async function GET(request: Request): Promise<Response> {
  try { return Response.json(await academyEarnings(request)); }
  catch (error) { return academyError(error); }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const input = await request.json() as { amountPaise:number; method:"upi"|"bank"; destination:string };
    return Response.json(await requestAcademyWithdrawal(request,input));
  } catch (error) { return academyError(error); }
}
