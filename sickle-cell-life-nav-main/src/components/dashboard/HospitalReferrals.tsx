import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { format } from "date-fns";
import { Search } from "lucide-react";

const statusLabels: Record<string, string> = {
  pending: "Pending",
  patient_arrived: "Patient Arrived",
  consultation_completed: "Completed",
  follow_up_needed: "Follow-up",
};

const statusColors: Record<string, string> = {
  pending: "bg-warning/10 text-warning border-warning/20",
  patient_arrived: "bg-info/10 text-info border-info/20",
  consultation_completed: "bg-success/10 text-success border-success/20",
  follow_up_needed: "bg-accent/10 text-accent border-accent/20",
};

const nextStatus: Record<string, string> = {
  pending: "patient_arrived",
  patient_arrived: "consultation_completed",
  consultation_completed: "follow_up_needed",
};

const HospitalReferrals = () => {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [hospitalIds, setHospitalIds] = useState<string[]>([]);

  const fetchReferrals = async () => {
    if (!user) return;
    const { data: hospitals } = await supabase.from("hospitals").select("id").eq("submitted_by", user.id);
    if (!hospitals?.length) return;
    const ids = hospitals.map((h) => h.id);
    setHospitalIds(ids);
    const { data: refs } = await supabase
      .from("referrals")
      .select("*")
      .in("hospital_id", ids)
      .order("created_at", { ascending: false });
    if (!refs?.length) { setReferrals([]); return; }
    // Fetch patient profiles separately since there's no FK
    const patientIds = [...new Set(refs.map((r) => r.patient_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("user_id, full_name, avatar_name")
      .in("user_id", patientIds);
    const profileMap = new Map((profiles || []).map((p) => [p.user_id, p]));
    setReferrals(refs.map((r) => ({ ...r, profiles: profileMap.get(r.patient_id) || null })));
  };

  useEffect(() => { fetchReferrals(); }, [user]);

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase.from("referrals").update({ status: newStatus }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Status updated"); fetchReferrals(); }
  };

  const filtered = referrals.filter((r) =>
    r.referral_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Incoming Referrals</h2>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search referral code..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>
      {filtered.length === 0 ? (
        <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">No referrals found.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div key={r.id} className="bg-card rounded-xl border p-4">
              <div className="flex items-center justify-between mb-2">
                <code className="text-sm font-mono font-bold text-primary">{r.referral_code}</code>
                <Badge variant="outline" className={statusColors[r.status]}>{statusLabels[r.status]}</Badge>
              </div>
              <p className="text-sm">Patient: {r.profiles?.avatar_name || r.profiles?.full_name || "Anonymous"}</p>
              {r.health_questions && <p className="text-xs text-muted-foreground mt-1">Questions: {r.health_questions}</p>}
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-muted-foreground">{format(new Date(r.created_at), "PPp")}</span>
                {nextStatus[r.status] && (
                  <Button size="sm" onClick={() => updateStatus(r.id, nextStatus[r.status])}>
                    Mark as {statusLabels[nextStatus[r.status]]}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HospitalReferrals;
