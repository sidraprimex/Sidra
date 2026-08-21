import { academyError } from "@/app/api/academy/_shared";
import { adminAcademyWithdrawals, settleAcademyWithdrawal } from "@/lib/academy/finance";

export async function GET(request: Request): Promise<Response> {
  try { return Response.json(await adminAcademyWithdrawals(request)); }
  catch (error) { return academyError(error); }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const input = await request.json() as { withdrawalId:string; status:"paid"|"rejected"; paymentReference?:string; adminNote?:string };
    await settleAcademyWithdrawal(request,input);
    return Response.json({ok:true});
  } catch (error) { return academyError(error); }
}
