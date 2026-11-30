import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import { getSessionSecret } from "@/lib/env";

export default async function ProfilePage() {
  const token = (await cookies()).get("ciap_session")?.value;
  if (!token) redirect("/login");

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(getSessionSecret()));
    if (typeof payload.name !== "string" || typeof payload.email !== "string" || typeof payload.sub !== "string") {
      redirect("/login");
    }
    return (
      <main className="mx-auto min-h-[70vh] max-w-4xl px-5 py-12">
        <p className="text-sm font-medium text-emerald-800">Your account</p>
        <h1 className="mt-2 text-4xl font-semibold text-emerald-950">Profile</h1>
        <section className="mt-8 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Personal details</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            <div><dt className="text-sm text-slate-500">Name</dt><dd className="mt-1 font-medium">{payload.name}</dd></div>
            <div><dt className="text-sm text-slate-500">Email</dt><dd className="mt-1 font-medium">{payload.email}</dd></div>
            <div><dt className="text-sm text-slate-500">Account type</dt><dd className="mt-1 font-medium">{payload.role === "ADMIN" ? "Administrator" : "Student"}</dd></div>
          </dl>
          <p className="mt-6 border-t pt-4 text-sm text-slate-600">You’ll stay signed in on this device until you log out.</p>
          <form className="mt-5" action="/api/auth/logout" method="post"><button className="rounded-lg bg-emerald-900 px-4 py-2 font-medium text-white">Log out</button></form>
        </section>
      </main>
    );
  } catch {
    redirect("/login");
  }
}
