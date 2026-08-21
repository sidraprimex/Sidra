"use client";

import { useEffect, useState } from "react";
import { AccountShell } from "@/components/account/AccountShell";
import { academyApi } from "@/lib/academy/client";

type Row={id:string;academyName?:string;amountPaise:number;method:string;destination:string;status:string};

export default function AdminAcademyWithdrawalsPage():React.JSX.Element{
  const[rows,setRows]=useState<Row[]>([]);
  const[message,setMessage]=useState("");
  async function load(){try{setRows(await academyApi<Row[]>("/api/admin/academy-withdrawals"));}catch(error){setMessage(error instanceof Error?error.message:"Unable to load.");}}
  useEffect(()=>{void load();},[]);
  return <AccountShell mode="admin" eyebrow="SIDRA ADMIN" title="Academy Withdrawals">
    <section className="overflow-x-auto rounded-[1.75rem] border border-black/10 bg-white/80 p-5">
      <table className="min-w-[900px] w-full text-left text-sm"><thead className="text-black/45"><tr><th className="p-3">Academy</th><th className="p-3">Amount</th><th className="p-3">Destination</th><th className="p-3">Status</th><th className="p-3">Controls</th></tr></thead><tbody>
      {rows.map((x)=><tr key={x.id} className="border-t border-black/10"><td className="p-3">{x.academyName||x.id}</td><td className="p-3">₹{(x.amountPaise/100).toLocaleString("en-IN")}</td><td className="p-3">{x.method.toUpperCase()} · {x.destination}</td><td className="p-3 capitalize">{x.status}</td><td className="p-3">{x.status==="pending"?<div className="flex gap-2"><button onClick={async()=>{const paymentReference=window.prompt("Payment reference / UTR")??"";await academyApi("/api/admin/academy-withdrawals",{method:"POST",body:JSON.stringify({withdrawalId:x.id,status:"paid",paymentReference})});await load();}} className="rounded-full bg-[var(--color-deep-plum)] px-3 py-2 text-xs font-semibold text-white">Mark paid</button><button onClick={async()=>{const adminNote=window.prompt("Reason")??"";await academyApi("/api/admin/academy-withdrawals",{method:"POST",body:JSON.stringify({withdrawalId:x.id,status:"rejected",adminNote})});await load();}} className="rounded-full border border-red-300 px-3 py-2 text-xs text-red-700">Reject</button></div>:null}</td></tr>)}
      </tbody></table>
      {message?<p className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{message}</p>:null}
    </section>
  </AccountShell>;
}
