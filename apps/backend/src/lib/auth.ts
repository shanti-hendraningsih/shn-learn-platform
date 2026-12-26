import type { AuthUser } from "@app/shared";
import { prisma } from "./prisma";

export async function findActiveAuthUser(
  userId: string
): Promise<AuthUser | null> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user || user.status !== "ACTIVE") {
      return null;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      status: user.status,
      role: {
        id: user.role.id,
        name: user.role.name,
        slug: user.role.slug,
        isSystem: user.role.isSystem,
      },
      permissions: user.role.permissions.map((rp) => rp.permission.key),
    };
  } catch {
    return null;
  }
}

export function hasPermission(
  user: Pick<AuthUser, "permissions" | "role"> | null | undefined,
  permissionKey: string
): boolean {
  if (!user) return false;
  if (user.role.slug === "super-admin") return true;
  return user.permissions.includes(permissionKey);
}

export function hasAnyPermission(
  user: Pick<AuthUser, "permissions" | "role"> | null | undefined,
  permissionKeys: string[]
): boolean {
  if (!user) return false;
  if (user.role.slug === "super-admin") return true;
  return permissionKeys.some((key) => user.permissions.includes(key));
}
