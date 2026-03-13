import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useState } from "react";
import HospitalSidebar from "@/components/dashboard/HospitalSidebar";
import HospitalOverview from "@/components/dashboard/HospitalOverview";
import HospitalReferrals from "@/components/dashboard/HospitalReferrals";
import HospitalAppointments from "@/components/dashboard/HospitalAppointments";
import HospitalConsultationNotes from "@/components/dashboard/HospitalConsultationNotes";
import HospitalBilling from "@/components/dashboard/HospitalBilling";
import HospitalProfile from "@/components/dashboard/HospitalProfileForm";
import HospitalChat from "@/components/dashboard/HospitalChat";
import HospitalTestResults from "@/components/dashboard/HospitalTestResults";

const HospitalDashboard = () => {
  const { user, loading, userRole } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (userRole !== "hospital_staff" && userRole !== "admin") return <Navigate to="/dashboard" />;

  const renderContent = () => {
    switch (activeTab) {
      case "referrals": return <HospitalReferrals />;
      case "appointments": return <HospitalAppointments />;
      case "chat": return <HospitalChat />;
      case "notes": return <HospitalConsultationNotes />;
      case "test-results": return <HospitalTestResults />;
      case "billing": return <HospitalBilling />;
      case "profile": return <HospitalProfile />;
      default: return <HospitalOverview />;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <HospitalSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center border-b px-4 bg-card">
            <SidebarTrigger className="mr-4" />
            <h1 className="font-display text-lg font-bold">Hospital Dashboard</h1>
          </header>
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">{renderContent()}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default HospitalDashboard;
