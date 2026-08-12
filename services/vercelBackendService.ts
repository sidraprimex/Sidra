import { requireFirebaseServices } from "@/services/firebaseClient";

export async function callVercelBackend<Request,Result>(action:string,payload:Request):Promise<Result>{
  const user=requireFirebaseServices().auth.currentUser;
  if(!user) throw new Error("Sign in again to continue.");
  const token=await user.getIdToken();
  let response: globalThis.Response;
  try {
    response=await fetch(`/api/backend/${encodeURIComponent(action)}`,{method:"POST",headers:{authorization:`Bearer ${token}`,"content-type":"application/json"},body:JSON.stringify(payload),cache:"no-store"});
  } catch {
    throw new Error("Sidra Vercel backend could not be reached. Check the latest Vercel deployment.");
  }
  const raw=await response.text();
  let result:{data?:Result;error?:string}={};
  try { result=raw ? JSON.parse(raw) as {data?:Result;error?:string} : {}; }
  catch {
    throw new Error(response.ok
      ? "Sidra server returned an invalid response. Please try again."
      : `Sidra Vercel backend returned HTTP ${response.status}. Check Vercel Function logs and environment variables.`);
  }
  if(!response.ok){
    const code=result.error??"SIDRA_SERVER_REQUEST_FAILED";
    if(code.includes("FIREBASE_ADMIN_CREDENTIALS_MISSING")) throw new Error("Vercel Firebase Admin credentials are missing. Add FIREBASE_SERVICE_ACCOUNT_JSON in Vercel Production environment variables and redeploy.");
    if(response.status===401) throw new Error("Your session expired. Sign in again.");
    if(response.status===403) throw new Error("This account does not have permission for this action.");
    throw new Error(code);
  }
  if(result.data===undefined) throw new Error("Sidra server returned an incomplete response.");
  return result.data;
}
