import { ChatWidget } from "@/components/chat-widget";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { getSessionSecret } from "@/lib/env";
import Link from "next/link";

async function getSignedInUser() {
  const token = (await cookies()).get("ciap_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(getSessionSecret()));
    if (typeof payload.sub !== "string" || typeof payload.name !== "string") return null;
    return { name: payload.name, role: payload.role };
  } catch {
    return null;
  }
}

export default async function Home() {
  const user = await getSignedInUser();
  return (
    <main className="min-h-screen">
      <header className="border-b border-emerald-950/10 bg-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5"><Link className="font-bold tracking-tight text-emerald-950" href="/">NORTHSTAR <span className="font-normal text-emerald-700">UNIVERSITY</span></Link><nav aria-label="Main navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"><Link href="/info">College info</Link><Link href="/chat">Ask a question</Link><Link href="/support">Student support</Link>{user ? <><span className="text-slate-600">Hi, {user.name}</span>{user.role === "ADMIN" && <Link href="/admin">Admin dashboard</Link>}<form action="/api/auth/logout" method="post"><button className="font-medium text-emerald-800 underline">Sign out</button></form></> : <><Link href="/login">Sign in</Link><Link className="rounded-md bg-emerald-900 px-3 py-2 font-medium text-white hover:bg-emerald-800" href="/signup">Create student account</Link></>}</nav></div></header>
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-[1.2fr_.8fr] md:items-center"><div><p className="mb-4 text-sm font-semibold uppercase tracking-[.2em] text-emerald-700">Your campus, connected</p><h1 className="max-w-2xl text-5xl font-semibold leading-tight tracking-tight text-emerald-950 md:text-6xl">Find your next answer. Get the support you need.</h1><p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Explore programs, fees and campus services, or get help from the student support team—all in one place.</p><div className="mt-9 flex flex-wrap gap-3"><Link className="rounded-md bg-emerald-900 px-5 py-3 font-medium text-white" href="/chat">Ask Northstar</Link><Link className="rounded-md border border-emerald-900/20 bg-white px-5 py-3 font-medium text-emerald-950" href="/info">Explore the university</Link></div></div><aside className="rounded-xl border border-emerald-900/10 bg-white p-7 shadow-sm"><p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">Student services</p><ul className="mt-5 divide-y divide-slate-100">{[["Admissions & programs","/info"],["Fees & scholarships","/info"],["Academic calendar","/info"],["Raise a support request","/support"]].map(([label, href]) => <li key={label}><Link className="flex justify-between py-4 font-medium" href={href}>{label}<span aria-hidden="true">↗</span></Link></li>)}</ul></aside></section>
      <footer className="border-t border-emerald-950/10 bg-white py-6 text-center text-sm text-slate-500">Northstar University · Student information and support</footer><ChatWidget />
    </main>
  );
}
