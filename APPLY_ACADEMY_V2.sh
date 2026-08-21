#!/usr/bin/env bash
set -euo pipefail

python - <<'PY'
from pathlib import Path

# AccountShell Academy mode + menus
p=Path("components/account/AccountShell.tsx")
t=p.read_text()
t=t.replace('readonly mode?: "customer" | "seller" | "admin";','readonly mode?: "customer" | "seller" | "admin" | "academy";')
if "const academyLinks =" not in t:
    anchor='const adminLinks = '
    idx=t.index(anchor)
    t=t[:idx]+'const academyLinks = [["Overview","/academy/dashboard"],["Students & referrals","/academy/referrals"],["Earnings & withdrawals","/academy/earnings"],["Agreement","/academy/agreement"],["Certificate","/academy/certificate"],["Academy profile","/academy/profile"],["Sidra account profile","/account/profile"]] as const;\n'+t[idx:]
t=t.replace('const links = mode === "seller" ? sellerLinks : mode === "admin" ? adminLinks : customerLinks;','const links = mode === "seller" ? sellerLinks : mode === "admin" ? adminLinks : mode === "academy" ? academyLinks : customerLinks;')
t=t.replace('router.push(mode === "seller" ? "/studio-admin/overview" : mode === "admin" ? "/admin/control-center" : "/account/dashboard");','router.push(mode === "seller" ? "/studio-admin/overview" : mode === "admin" ? "/admin/control-center" : mode === "academy" ? "/academy/dashboard" : "/account/dashboard");')
t=t.replace('{mode === "admin" ? "Platform operating system" : mode === "seller" ? "Studio workspace" : "Your private space"}','{mode === "admin" ? "Platform operating system" : mode === "seller" ? "Studio workspace" : mode === "academy" ? "Academy partner workspace" : "Your private space"}')
t=t.replace('["Academy CMS","/admin/academy-cms"],["Business controls"','["Academy CMS","/admin/academy-cms"],["Academy withdrawals","/admin/academy-withdrawals"],["Business controls"')
p.write_text(t)
print("✅ components/account/AccountShell.tsx")

# Desktop Navigation Academy links
p=Path("components/layout/Navigation.tsx")
t=p.read_text()
anchor='''          <Link
            href="/sell-on-sidra"'''
if "Academy Partnership" not in t:
    block='''          <Link href="/academy-partnership" className="inline-flex min-h-10 items-center justify-center rounded-full border border-[color:rgba(213,189,159,0.35)] px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-porcelain)] transition hover:border-[var(--color-champagne)]">Academy Partnership</Link>
          <Link href="/academy/login" className="inline-flex min-h-10 items-center justify-center px-2 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-white/78 transition hover:text-[var(--color-porcelain)]">Academy Login</Link>

'''
    t=t.replace(anchor,block+anchor,1)
p.write_text(t)
print("✅ components/layout/Navigation.tsx")

# Mobile Navigation Academy links
p=Path("components/layout/MobileNavigation.tsx")
t=p.read_text()
anchor='''              <div className="mt-4 grid gap-3">'''
if "Academy partners" not in t:
    block='''              <div className="mt-4 rounded-[1.5rem] border border-[color:rgba(213,189,159,0.16)] bg-[color:rgba(59,30,53,0.46)] p-5">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-[var(--color-champagne)]">Academy partners</p>
                <p className="mt-3 text-sm leading-7 text-white/72">Join from a private Academy invitation or return to your Academy dashboard.</p>
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  <Link href="/academy-partnership" className="inline-flex min-h-11 items-center justify-center rounded-full border border-[color:rgba(213,189,159,0.35)] px-5 py-3 text-[0.78rem] font-semibold text-[var(--color-porcelain)]">Academy Partnership</Link>
                  <Link href="/academy/login" className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--color-champagne)] px-5 py-3 text-[0.78rem] font-semibold text-[var(--color-deep-onyx)]">Academy Login</Link>
                </div>
              </div>

'''
    t=t.replace(anchor,block+anchor,1)
p.write_text(t)
print("✅ components/layout/MobileNavigation.tsx")

# Admin Academies: detail link + readable error
p=Path("app/admin/academies/page.tsx")
t=p.read_text()
if 'import Link from "next/link";' not in t:
    t=t.replace('"use client";\n','"use client";\n\nimport Link from "next/link";\n',1)
anchor='''                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => void action({ action: "academy-status"'''
if "View profile" not in t and anchor in t:
    t=t.replace(anchor,'''                    <div className="flex flex-wrap gap-2">
                      <Link href={`/admin/academies/${academy.id}`} className="rounded-full border border-[var(--color-deep-plum)] px-3 py-1.5 text-[var(--color-deep-plum)]">View profile</Link>
                      <button onClick={() => void action({ action: "academy-status"''',1)
t=t.replace('className="mt-5 text-sm text-[#E1D5BE]"','className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"')
p.write_text(t)
print("✅ app/admin/academies/page.tsx")
PY

echo
echo "Academy V2 applied."
echo "Run: npx tsc --noEmit"
echo "Then: npm run build"
