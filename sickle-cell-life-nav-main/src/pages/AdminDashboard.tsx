import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useState } from "react";
import AdminSidebar from "@/components/dashboard/AdminSidebar";
import AdminOverview from "@/components/dashboard/AdminOverview";
import AdminUsers from "@/components/dashboard/AdminUsers";
import AdminHospitals from "@/components/dashboard/AdminHospitals";
import AdminReferrals from "@/components/dashboard/AdminReferrals";
import AdminCommunity from "@/components/dashboard/AdminCommunity";
import AdminArticles from "@/components/dashboard/AdminArticles";
import AdminBilling from "@/components/dashboard/AdminBilling";
import AdminInvitations from "@/components/dashboard/AdminInvitations";
import AdminTestResults from "@/components/dashboard/AdminTestResults";

const AdminDashboard = () => {
  const { user, loading, userRole } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (userRole !== "admin") return <Navigate to="/dashboard" />;

  const renderContent = () => {
    switch (activeTab) {
      case "users": return <AdminUsers />;
      case "hospitals": return <AdminHospitals />;
      case "referrals": return <AdminReferrals />;
      case "community": return <AdminCommunity />;
      case "articles": return <AdminArticles />;
      case "test-results": return <AdminTestResults />;
      case "billing": return <AdminBilling />;
      case "invitations": return <AdminInvitations />;
      default: return <AdminOverview />;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center border-b px-4 bg-card">
            <SidebarTrigger className="mr-4" />
            <h1 className="font-display text-lg font-bold">Admin Dashboard</h1>
          </header>
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">{renderContent()}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminDashboard;
