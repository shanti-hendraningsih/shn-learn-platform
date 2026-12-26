export type UserStatusType = "ACTIVE" | "INACTIVE" | "SUSPENDED";
export type ItemStatusType = "DRAFT" | "ACTIVE" | "ARCHIVED";
export type ItemPriorityType = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  status: UserStatusType;
  role: {
    id: string;
    name: string;
    slug: string;
    isSystem: boolean;
  };
  permissions: string[];
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface PublicAppSettings {
  site_name: string;
  site_description: string;
  support_email: string;
  allow_registration: boolean;
  maintenance_mode: boolean;
  items_per_page: number;
  primary_accent: string;
}

export interface DashboardStatsResponse {
  summary: {
    totalUsers: number;
    activeUsers: number;
    totalRoles: number;
    totalItems: number;
    activeItems: number;
    totalAmount: number;
  };
  categoryGroups: Array<{
    category: string;
    count: number;
    totalAmount: number;
  }>;
  recentLogs: Array<{
    id: string;
    action: string;
    entity: string;
    createdAt: string;
    user: {
      name: string;
      email: string;
    } | null;
  }>;
}
