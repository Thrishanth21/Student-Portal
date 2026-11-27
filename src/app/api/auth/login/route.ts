import { z } from "zod";
import { compare } from "bcryptjs";
import { SignJWT } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getEnv } from "@/lib/env";
import { error, json } from "@/lib/http";
import { enforceRateLimit } from "@/lib/abuse";

const schema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) });
export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "login", 10); if (limited) return limited;
  let input; try { input = schema.parse(await request.json()); } catch (cause) { return error("VALIDATION_ERROR", "Enter a valid email and password.", 400, cause instanceof z.ZodError ? cause.issues : undefined); }
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!user || !(await compare(input.password, user.passwordHash))) return error("INVALID_CREDENTIALS", "Email or password is incorrect.", 401);
  const env = getEnv(); const token = await new SignJWT({ role: user.role, name: user.name }).setProtectedHeader({ alg: "HS256" }).setSubject(user.id).setIssuedAt().setExpirationTime("12h").sign(new TextEncoder().encode(env.JWT_SECRET));
  (await cookies()).set("ciap_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
  return json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
