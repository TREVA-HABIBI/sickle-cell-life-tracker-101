import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const statusLabels: Record<string, string> = {
  pending: "Pending", patient_arrived: "Arrived", consultation_completed: "Completed", follow_up_needed: "Follow-up",
};
const statusColors: Record<string, string> = {
  pending: "bg-warning/10 text-warning border-warning/20",
  patient_arrived: "bg-info/10 text-info border-info/20",
  consultation_completed: "bg-success/10 text-success border-success/20",
  follow_up_needed: "bg-accent/10 text-accent border-accent/20",
};

const AdminReferrals = () => {
  const [referrals, setReferrals] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("referrals")
      .select("*, hospitals(name)")
      .order("created_at", { ascending: false })
      .then(({ data }) => setReferrals(data || []));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">All Referrals ({referrals.length})</h2>
      <div className="bg-card rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-3 font-medium">Code</th>
                <th className="text-left p-3 font-medium">Hospital</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {referrals.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-3 font-mono text-primary font-medium">{r.referral_code}</td>
                  <td className="p-3">{r.hospitals?.name || "—"}</td>
                  <td className="p-3"><Badge variant="outline" className={statusColors[r.status]}>{statusLabels[r.status]}</Badge></td>
                  <td className="p-3 text-muted-foreground">{format(new Date(r.created_at), "PP")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReferrals;
