import type { RouteRole, UserRole } from "@/types/api.types";
import { USER_ROLE_TO_ROUTE_ROLE } from "@/types/api.types";

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
}

export const ROUTE_PERMISSIONS: Record<RouteRole, string[]> = {
  SUPER_ADMIN: ["/admin"],
  CUSTOMER: ["/customer"],
  VENDOR: ["/vendor"],
  EMPLOYEE: ["/employee"],
};

const NAVIGATION: Record<UserRole, NavigationItem[]> = {
  admin: [
    { id: "admin-home", label: "Overview", href: "/admin" },
    { id: "admin-customers", label: "Customers", href: "/admin/customers" },
    { id: "admin-vendors", label: "Vendors", href: "/admin/vendors" },
    { id: "admin-jobs", label: "Jobs", href: "/admin/jobs" },
    { id: "admin-analytics", label: "Analytics", href: "/admin/analytics" },
    { id: "admin-messages", label: "Messages", href: "/admin/messages" },
    { id: "admin-subscriptions", label: "Subscriptions", href: "/admin/subscriptions" },
    { id: "admin-settings", label: "Settings", href: "/admin/settings" },
  ],
  customer: [
    { id: "customer-home", label: "Overview", href: "/customer" },
    { id: "customer-post-job", label: "Post job", href: "/customer/post-job" },
    { id: "customer-jobs", label: "Jobs", href: "/customer/jobs" },
    { id: "customer-orders", label: "Orders", href: "/customer/orders" },
    { id: "customer-messages", label: "Messages", href: "/customer/messages" },
  ],
  vendor: [
    { id: "vendor-home", label: "Overview", href: "/vendor" },
    { id: "vendor-jobs", label: "Jobs", href: "/vendor/jobs" },
    { id: "vendor-quotes", label: "Quotes", href: "/vendor/quotes" },
    { id: "vendor-services", label: "Services", href: "/vendor/services" },
    { id: "vendor-subscription", label: "Subscription", href: "/vendor/subscription" },
    { id: "vendor-messages", label: "Messages", href: "/vendor/messages" },
  ],
  employee: [
    { id: "employee-home", label: "Overview", href: "/employee" },
    { id: "employee-jobs", label: "Jobs", href: "/employee/jobs" },
    { id: "employee-customers", label: "Customers", href: "/employee/customers" },
    { id: "employee-disputes", label: "Disputes", href: "/employee/disputes" },
  ],
};

const DASHBOARD_PATHS: Record<UserRole, string> = {
  admin: "/admin",
  customer: "/customer",
  vendor: "/vendor",
  employee: "/employee",
};

export function toRouteRole(role: UserRole | RouteRole | null | undefined): RouteRole | null {
  if (!role) {
    return null;
  }

  if (role in ROUTE_PERMISSIONS) {
    return role as RouteRole;
  }

  return USER_ROLE_TO_ROUTE_ROLE[role as UserRole] ?? null;
}

export function canAccess(role: UserRole | RouteRole, pathname: string): boolean {
  const normalizedRole = toRouteRole(role);

  if (!normalizedRole) {
    return false;
  }

  return ROUTE_PERMISSIONS[normalizedRole].some((prefix) => pathname.startsWith(prefix));
}

export function getDashboardNavigation(role: UserRole) {
  return NAVIGATION[role];
}

export function getDashboardPath(role: UserRole | RouteRole) {
  const normalizedRole = toRouteRole(role);

  switch (normalizedRole) {
    case "SUPER_ADMIN":
      return DASHBOARD_PATHS.admin;
    case "CUSTOMER":
      return DASHBOARD_PATHS.customer;
    case "VENDOR":
      return DASHBOARD_PATHS.vendor;
    case "EMPLOYEE":
      return DASHBOARD_PATHS.employee;
    default:
      return "/login";
  }
}