import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FileText, CheckCircle2, Clock, Users } from "lucide-react";

const HospitalOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, arrived: 0, completed: 0, followUp: 0 });

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data: hospitals } = await supabase.from("hospitals").select("id").eq("submitted_by", user.id);
      if (!hospitals?.length) return;
      const hospitalIds = hospitals.map((h) => h.id);
      const { data: refs } = await supabase.from("referrals").select("status").in("hospital_id", hospitalIds);
      const all = refs || [];
      setStats({
        total: all.length,
        arrived: all.filter((r) => r.status === "patient_arrived").length,
        completed: all.filter((r) => r.status === "consultation_completed").length,
        followUp: all.filter((r) => r.status === "follow_up_needed").length,
      });
    };
    fetch();
  }, [user]);

  const cards = [
    { label: "Total Referrals", value: stats.total, icon: FileText },
    { label: "Patients Arrived", value: stats.arrived, icon: Users },
    { label: "Consultations Completed", value: stats.completed, icon: CheckCircle2 },
    { label: "Follow-ups Needed", value: stats.followUp, icon: Clock },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Hospital Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-card rounded-xl border p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <c.icon className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">{c.label}</span>
            </div>
            <p className="text-3xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HospitalOverview;
