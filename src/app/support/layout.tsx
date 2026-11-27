import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { redirect } from "next/navigation";
import { getEnv } from "@/lib/env";

export default async function SupportLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const token = (await cookies()).get("ciap_session")?.value;
  if (!token) redirect("/login");
  try { const { payload } = await jwtVerify(token, new TextEncoder().encode(getEnv().JWT_SECRET)); if (payload.role !== "STUDENT" && payload.role !== "ADMIN") redirect("/login"); }
  catch { redirect("/login"); }
  return children;
}
