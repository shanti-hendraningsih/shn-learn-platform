import { SignJWT, jwtVerify } from "jose";
import { env } from "../config/env";

export interface SessionPayload {
  userId: string;
  email: string;
  roleSlug: string;
}

function getSecretKey(): Uint8Array {
  return new TextEncoder().encode(env.authSecret);
}

export async function signAccessToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyAccessToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.roleSlug !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      roleSlug: payload.roleSlug,
    };
  } catch {
    return null;
  }
}
