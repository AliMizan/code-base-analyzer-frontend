import { BarChart3, Shield, AlertTriangle, Settings, Home } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Analysis", href: "/analysis", icon: BarChart3 },
  { name: "Issues", href: "/issues", icon: AlertTriangle },
  { name: "Security", href: "/security", icon: Shield },
];

export function AppSidebar() {
  const sidebar = useSidebar();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <Sidebar className="w-64 border-r border-border bg-card" collapsible="offcanvas">
      <div className="p-3 md:p-4 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg gradient-bg flex items-center justify-center">
            <Shield className="w-3 h-3 md:w-4 md:h-4 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-card-foreground text-sm md:text-base">Code Analyzer</h2>
            <p className="text-xs text-muted-foreground hidden md:block">Security Dashboard</p>
          </div>
        </div>
      </div>

      <SidebarContent className="bg-card">
        <SidebarGroup>
          <SidebarGroupLabel className="text-card-foreground font-semibold">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.href}
                      className={({ isActive: linkActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 w-full ${
                          linkActive || isActive(item.href)
                            ? "bg-primary text-primary-foreground shadow-md"
                            : "text-card-foreground hover:text-primary hover:bg-muted"
                        }`
                      }
                    >
                      <item.icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}