import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { jwtSecret } from "@/lib/config";

type UserRole = "doctor" | "patient";

type ProtectedRouteProps = {
  children: ReactNode;
  requiredRole: UserRole;
};

export default async function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const token = (await cookies()).get("accessToken")?.value;

  if (!token) {
    notFound();
  }

  let payload: string | JwtPayload;

  try {
    payload = jwt.verify(token, jwtSecret);
  } catch {
    notFound();
  }

  if (typeof payload === "string" || payload.role !== requiredRole) {
    notFound();
  }

  return children;
}
