import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Activity, FileText, Clock, MessageCircle } from "lucide-react";

interface Props {
  onNavigate: (tab: string) => void;
}

const PatientOverview = ({ onNavigate }: Props) => {
  const navigate = useNavigate();
  const { profile, user } = useAuth();
  const [stats, setStats] = useState({ screenings: 0, referrals: 0, pendingReferrals: 0 });

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const [screenRes, refRes] = await Promise.all([
        supabase.from("screening_results").select("id", { count: "exact" }).eq("user_id", user.id),
        supabase.from("referrals").select("id, status").eq("patient_id", user.id),
      ]);
      const referrals = refRes.data || [];
      setStats({
        screenings: screenRes.count || 0,
        referrals: referrals.length,
        pendingReferrals: referrals.filter((r) => r.status === "pending").length,
      });
    };
    fetchStats();
  }, [user]);

  const cards = [
    { label: "Screenings Taken", value: stats.screenings, icon: Activity, action: () => onNavigate("screening") },
    { label: "Total Referrals", value: stats.referrals, icon: FileText, action: () => onNavigate("referrals") },
    { label: "Pending Referrals", value: stats.pendingReferrals, icon: Clock, action: () => onNavigate("referrals") },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">Welcome, {profile?.avatar_name || profile?.full_name || "there"}!</h2>
      <p className="text-muted-foreground text-sm mb-6">Here's a summary of your activity.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            onClick={c.action}
            className="bg-card rounded-xl border p-5 text-left hover:shadow-[var(--card-shadow-hover)] transition-shadow"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <c.icon className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">{c.label}</span>
            </div>
            <p className="text-3xl font-bold">{c.value}</p>
          </button>
        ))}
      </div>

      <button
        onClick={() => navigate("/community")}
        className="mt-6 w-full bg-primary/5 border border-primary/20 rounded-xl p-5 text-left hover:bg-primary/10 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <MessageCircle className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Share Your Story</h3>
            <p className="text-xs text-muted-foreground">Join the community — share experiences & support others anonymously</p>
          </div>
        </div>
      </button>
    </div>
  );
};

export default PatientOverview;
