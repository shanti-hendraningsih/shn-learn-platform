"use client";

import React from "react";
import { useAuth } from "@/components/providers/auth-provider";

interface PermissionGateProps {
  permission?: string;
  permissions?: string[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function PermissionGate({
  permission,
  permissions,
  fallback = null,
  children,
}: PermissionGateProps) {
  const { can, canAny } = useAuth();

  if (permission && !can(permission)) {
    return <>{fallback}</>;
  }

  if (permissions && permissions.length > 0 && !canAny(permissions)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
