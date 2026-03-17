import { redirect } from "next/navigation";

import { DashboardLayout } from "@components/layouts/DashboardLayout";
import { auth } from "@lib/auth/config";
import { getDashboardNavigation } from "@lib/auth/permissions";
import type { NavItem } from "@components/layouts/Sidebar";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import ChatOutlinedIcon from "@mui/icons-material/ChatOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";

export default async function AppDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (!session.user.isActive) {
    redirect("/login?error=inactive");
  }

  const roleNavItems: NavItem[] = getDashboardNavigation(session.user.role).map((item) => {
    const icon =
      item.href === "/admin"
        ? <DashboardOutlinedIcon />
        : item.href.startsWith("/admin/customers")
          ? <PeopleOutlinedIcon />
          : item.href.startsWith("/admin/vendors")
            ? <StorefrontOutlinedIcon />
            : item.href.startsWith("/admin/employees")
              ? <BadgeOutlinedIcon />
              : item.href.startsWith("/admin/jobs")
                ? <WorkOutlineOutlinedIcon />
                : item.href.startsWith("/admin/analytics")
                  ? <InsightsOutlinedIcon />
                  : item.href.startsWith("/admin/messages")
                    ? <ChatOutlinedIcon />
                    : item.href.startsWith("/admin/subscriptions")
                      ? <PaymentsOutlinedIcon />
                      : item.href.startsWith("/admin/settings")
                        ? <SettingsOutlinedIcon />
                        : <DashboardOutlinedIcon />;

    return {
      label: item.label,
      href: item.href,
      icon,
    };
  });

  return (
    <DashboardLayout navItems={roleNavItems}>
      {children}
    </DashboardLayout>
  );
}