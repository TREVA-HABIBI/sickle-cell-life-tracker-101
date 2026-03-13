import { LayoutDashboard, FileText, Calendar, Building2, ClipboardList, LogOut, Wallet, MessageCircle, FlaskConical } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";

const items = [
  { id: "overview", title: "Overview", icon: LayoutDashboard },
  { id: "referrals", title: "Referrals", icon: FileText },
  { id: "appointments", title: "Appointments", icon: Calendar },
  { id: "chat", title: "Patient Messages", icon: MessageCircle },
  { id: "notes", title: "Consultation Notes", icon: ClipboardList },
  { id: "test-results", title: "Test Results", icon: FlaskConical },
  { id: "billing", title: "Billing", icon: Wallet },
  { id: "profile", title: "Hospital Profile", icon: Building2 },
];

interface Props { activeTab: string; onTabChange: (tab: string) => void; }

const HospitalSidebar = ({ activeTab, onTabChange }: Props) => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    
    const fetchUnreadCount = async () => {
      // Get hospital ID for this staff member
      const { data: hospital } = await supabase
        .from("hospitals")
        .select("id")
        .eq("submitted_by", user.id)
        .single();
      
      if (!hospital) return;

      // Get appointments for this hospital
      const { data: appointments } = await supabase
        .from("appointments")
        .select("id, patient_id")
        .eq("hospital_id", hospital.id);

      if (!appointments || appointments.length === 0) return;

      const appointmentIds = appointments.map(a => a.id);
      const patientIds = appointments.map(a => a.patient_id);

      // Count messages from patients (not from hospital staff)
      const { count } = await supabase
        .from("counseling_messages")
        .select("*", { count: "exact", head: true })
        .in("appointment_id", appointmentIds)
        .in("sender_id", patientIds);

      // For simplicity, show total patient messages as "unread" indicator
      // A more sophisticated approach would track last-read timestamps
      setUnreadCount(count || 0);
    };

    fetchUnreadCount();

    // Subscribe to new messages
    const channel = supabase
      .channel("hospital-messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "counseling_messages" },
        () => fetchUnreadCount()
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{!collapsed && "Hospital"}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton onClick={() => onTabChange(item.id)} className={activeTab === item.id ? "bg-primary/10 text-primary" : ""}>
                    <item.icon className="h-4 w-4 mr-2" />
                    {!collapsed && <span>{item.title}</span>}
                    {item.id === "chat" && unreadCount > 0 && !collapsed && (
                      <Badge variant="destructive" className="ml-auto text-xs h-5 min-w-5 flex items-center justify-center">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </Badge>
                    )}
                    {item.id === "chat" && unreadCount > 0 && collapsed && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
                    )}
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

export default HospitalSidebar;
