import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { getSessionSecret } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bharat University Guide | Student Support",
  description: "Indian university admissions, scholarships and student support guide",
};

async function sessionUser() {
  const token = (await cookies()).get("ciap_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(getSessionSecret()));
    if (typeof payload.sub !== "string" || typeof payload.name !== "string" || (payload.role !== "ADMIN" && payload.role !== "STUDENT")) return null;
    return { name: payload.name, email: typeof payload.email === "string" ? payload.email : "", role: payload.role };
  } catch {
    return null;
  }
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await sessionUser();
  return <html lang="en-IN"><body><header className="border-b border-emerald-950/10 bg-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4"><Link className="font-bold tracking-tight text-emerald-950" href="/">BHARAT <span className="font-normal text-emerald-700">UNIVERSITY GUIDE</span></Link><nav aria-label="Main navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"><Link href="/info">Indian universities</Link><Link href="/chat">Ask a question</Link>{user ? <><Link href="/profile">{user.name}</Link><Link href={user.role === "ADMIN" ? "/admin" : "/support"}>{user.role === "ADMIN" ? "Admin dashboard" : "My support"}</Link><form action="/api/auth/logout" method="post"><button className="font-medium text-emerald-800 underline">Log out</button></form></> : <><Link href="/login">Sign in</Link><Link href="/signup">Create account</Link></>}</nav></div></header>{children}</body></html>;
}
