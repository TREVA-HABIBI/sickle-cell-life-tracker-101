import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const statusColors: Record<string, string> = {
  pending: "bg-warning/10 text-warning border-warning/20",
  patient_arrived: "bg-info/10 text-info border-info/20",
  consultation_completed: "bg-success/10 text-success border-success/20",
  follow_up_needed: "bg-accent/10 text-accent border-accent/20",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  patient_arrived: "Patient Arrived",
  consultation_completed: "Completed",
  follow_up_needed: "Follow-up Needed",
};

const PatientReferrals = () => {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("referrals")
      .select("*, hospitals(name, city)")
      .eq("patient_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setReferrals(data || []));
  }, [user]);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">My Referrals</h2>
      {referrals.length === 0 ? (
        <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">
          <p>No referrals yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {referrals.map((r) => (
            <div key={r.id} className="bg-card rounded-xl border p-4">
              <div className="flex items-center justify-between mb-2">
                <code className="text-sm font-mono font-bold text-primary">{r.referral_code}</code>
                <Badge variant="outline" className={statusColors[r.status] || ""}>{statusLabels[r.status] || r.status}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {r.hospitals?.name ? `${r.hospitals.name}${r.hospitals.city ? `, ${r.hospitals.city}` : ""}` : "Hospital not assigned"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{format(new Date(r.created_at), "PPp")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientReferrals;
