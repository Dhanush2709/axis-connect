export type UserRole = "admin" | "customer" | "vendor" | "employee";
export type RouteRole = "SUPER_ADMIN" | "CUSTOMER" | "VENDOR" | "EMPLOYEE";
export type RegisterRole = Extract<RouteRole, "CUSTOMER" | "VENDOR">;

export const SERVICE_TYPES = [
  "POWDER_COATING",
  "ZINC_PLATING",
  "NICKEL_PLATING",
  "CHROME_PLATING",
  "COPPER_PLATING",
  "ANODIZING",
  "PHOSPHATING",
  "OTHER",
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number];

export const USER_ROLE_TO_ROUTE_ROLE: Record<UserRole, RouteRole> = {
  admin: "SUPER_ADMIN",
  customer: "CUSTOMER",
  vendor: "VENDOR",
  employee: "EMPLOYEE",
};

export type AsyncStatus = "idle" | "loading" | "success" | "error";

export interface BaseEntity {
  id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export interface ApiListResponse<T> {
  items: T[];
  pageInfo: PaginationState;
}

export interface SelectOption<T extends string = string> {
  label: string;
  value: T;
  description?: string;
}

export interface FileDescriptor {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  url?: string;
}

export interface TimelineItem {
  id: string;
  label: string;
  description?: string;
  occurredAt: string;
  status: "complete" | "current" | "upcoming";
}