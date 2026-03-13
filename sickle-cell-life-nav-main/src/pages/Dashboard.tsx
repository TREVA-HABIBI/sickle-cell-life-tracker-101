import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import PatientSidebar from "@/components/dashboard/PatientSidebar";
import { useState } from "react";
import PatientOverview from "@/components/dashboard/PatientOverview";
import PatientProfile from "@/components/dashboard/PatientProfile";
import PatientScreeningHistory from "@/components/dashboard/PatientScreeningHistory";
import PatientReportPDF from "@/components/dashboard/PatientReportPDF";
import PatientReferrals from "@/components/dashboard/PatientReferrals";
import PatientNewReferral from "@/components/dashboard/PatientNewReferral";
import PatientCounseling from "@/components/dashboard/PatientCounseling";

const Dashboard = () => {
  const { user, loading, userRole } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  // Redirect based on role
  if (userRole === "admin") return <Navigate to="/admin" />;
  if (userRole === "hospital_staff") return <Navigate to="/hospital" />;

  const renderContent = () => {
    switch (activeTab) {
      case "profile": return <PatientProfile />;
      case "screening": return <PatientScreeningHistory />;
      case "reports": return <PatientReportPDF />;
      case "referrals": return <PatientReferrals />;
      case "new-referral": return <PatientNewReferral onComplete={() => setActiveTab("referrals")} />;
      case "counseling": return <PatientCounseling />;
      default: return <PatientOverview onNavigate={setActiveTab} />;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <PatientSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center border-b px-4 bg-card">
            <SidebarTrigger className="mr-4" />
            <h1 className="font-display text-lg font-bold">Patient Dashboard</h1>
          </header>
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">{renderContent()}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;
