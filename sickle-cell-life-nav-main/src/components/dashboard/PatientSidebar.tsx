import { LayoutDashboard, User, Activity, FileText, PlusCircle, Download, LogOut, Heart } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";

const items = [
  { id: "overview", title: "Overview", icon: LayoutDashboard },
  { id: "profile", title: "My Profile", icon: User },
  { id: "screening", title: "Screening History", icon: Activity },
  { id: "reports", title: "Reports & Downloads", icon: Download },
  { id: "referrals", title: "My Referrals", icon: FileText },
  { id: "new-referral", title: "Request Referral", icon: PlusCircle },
  { id: "counseling", title: "Counseling Access", icon: Heart },
];

interface Props {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const PatientSidebar = ({ activeTab, onTabChange }: Props) => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{!collapsed && "Menu"}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => onTabChange(item.id)}
                    className={activeTab === item.id ? "bg-primary/10 text-primary" : ""}
                  >
                    <item.icon className="h-4 w-4 mr-2" />
                    {!collapsed && <span>{item.title}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton onClick={handleSignOut} className="text-destructive hover:text-destructive">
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

export default PatientSidebar;
