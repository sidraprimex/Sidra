"use client";

import { useEffect, useState } from "react";
import { AcademyShell } from "@/components/academy/AcademyShell";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { academyApi } from "@/lib/academy/client";

type Earnings = {
  settledEarnedPaise:number;
  withdrawablePaise:number;
  withdrawals:Array<{id:string;amountPaise:number;method:string;destination:string;status:string;paymentReference?:string;createdAt:string}>;
};

export default function AcademyEarningsPage(): React.JSX.Element {
  const [data,setData]=useState<Earnings|null>(null);
  const [amount,setAmount]=useState("");
  const [method,setMethod]=useState<"upi"|"bank">("upi");
  const [destination,setDestination]=useState("");
  const [message,setMessage]=useState("");

  async function load() {
    try { setData(await academyApi<Earnings>("/api/academy/withdrawals")); setMessage(""); }
    catch(error){ setMessage(error instanceof Error?error.message:"Unable to load earnings."); }
  }
  useEffect(()=>{void load();},[]);

  return <AcademyShell title="Earnings & Withdrawals">
    {!data ? <AcademyStatusMessage message={message} tone="error" /> : <div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-black/10 bg-white/80 p-6"><p className="text-xs uppercase tracking-[.16em] text-black/45">Settled earnings</p><p className="mt-3 text-3xl font-semibold text-[var(--color-deep-plum)]">₹{(data.settledEarnedPaise/100).toLocaleString("en-IN")}</p></div>
        <div className="rounded-2xl border border-black/10 bg-white/80 p-6"><p className="text-xs uppercase tracking-[.16em] text-black/45">Available</p><p className="mt-3 text-3xl font-semibold text-[var(--color-deep-plum)]">₹{(data.withdrawablePaise/100).toLocaleString("en-IN")}</p></div>
      </section>

      <section className="rounded-[1.75rem] border border-black/10 bg-white/80 p-6">
        <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Request withdrawal</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <input type="number" value={amount} onChange={(e)=>setAmount(e.target.value)} placeholder="Amount ₹" className="rounded-2xl border border-black/10 bg-white px-4 py-3"/>
          <select value={method} onChange={(e)=>setMethod(e.target.value as "upi"|"bank")} className="rounded-2xl border border-black/10 bg-white px-4 py-3"><option value="upi">UPI</option><option value="bank">Bank</option></select>
          <input value={destination} onChange={(e)=>setDestination(e.target.value)} placeholder={method==="upi"?"UPI ID":"Bank destination"} className="rounded-2xl border border-black/10 bg-white px-4 py-3"/>
        </div>
        <button onClick={async()=>{try{await academyApi("/api/academy/withdrawals",{method:"POST",body:JSON.stringify({amountPaise:Math.round(Number(amount||0)*100),method,destination})});setAmount("");setDestination("");await load();setMessage("Withdrawal request submitted.");}catch(error){setMessage(error instanceof Error?error.message:"Withdrawal failed.");}}} className="mt-4 rounded-full bg-[var(--color-deep-plum)] px-6 py-3 font-semibold text-white">Submit withdrawal request</button>
      </section>

      <section className="overflow-x-auto rounded-[1.75rem] border border-black/10 bg-white/80 p-5">
        <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Withdrawal history</h2>
        <table className="mt-5 min-w-[760px] w-full text-left text-sm"><thead className="text-black/45"><tr><th className="p-3">Date</th><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Status</th><th className="p-3">Reference</th></tr></thead><tbody>{data.withdrawals.map((x)=><tr key={x.id} className="border-t border-black/10"><td className="p-3">{x.createdAt.slice(0,10)}</td><td className="p-3">₹{(x.amountPaise/100).toLocaleString("en-IN")}</td><td className="p-3 uppercase">{x.method}</td><td className="p-3 capitalize">{x.status}</td><td className="p-3">{x.paymentReference||"—"}</td></tr>)}</tbody></table>
      </section>
      <AcademyStatusMessage message={message} tone={message.includes("submitted")?"success":"error"} />
    </div>}
  </AcademyShell>;
}
