import { LayoutDashboard, Users, Building2, FileText, MessageSquare, BookOpen, LogOut, DollarSign, ShieldPlus, FlaskConical } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";

const items = [
  { id: "overview", title: "Overview", icon: LayoutDashboard },
  { id: "users", title: "Users", icon: Users },
  { id: "hospitals", title: "Hospitals", icon: Building2 },
  { id: "referrals", title: "Referrals", icon: FileText },
  { id: "community", title: "Community", icon: MessageSquare },
  { id: "articles", title: "Articles", icon: BookOpen },
  { id: "test-results", title: "Test Results", icon: FlaskConical },
  { id: "billing", title: "Billing", icon: DollarSign },
  { id: "invitations", title: "Invitations", icon: ShieldPlus },
];

interface Props { activeTab: string; onTabChange: (tab: string) => void; }

const AdminSidebar = ({ activeTab, onTabChange }: Props) => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{!collapsed && "Admin"}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton onClick={() => onTabChange(item.id)} className={activeTab === item.id ? "bg-primary/10 text-primary" : ""}>
                    <item.icon className="h-4 w-4 mr-2" />
                    {!collapsed && <span>{item.title}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton onClick={async () => { await signOut(); navigate("/"); }} className="text-destructive hover:text-destructive">
                  <LogOut className="h-4 w-4 mr-2" />
                  {!collapsed && <span>Sign Out</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default AdminSidebar;
