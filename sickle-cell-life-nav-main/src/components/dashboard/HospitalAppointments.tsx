import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { format } from "date-fns";

const HospitalAppointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);

  const fetchAppointments = async () => {
    if (!user) return;
    const { data: hospitals } = await supabase.from("hospitals").select("id").eq("submitted_by", user.id);
    if (!hospitals?.length) return;
    const ids = hospitals.map((h) => h.id);
    const { data } = await supabase
      .from("appointments")
      .select("*")
      .in("hospital_id", ids)
      .order("created_at", { ascending: false });
    setAppointments(data || []);
  };

  useEffect(() => { fetchAppointments(); }, [user]);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Updated"); fetchAppointments(); }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Appointments</h2>
      {appointments.length === 0 ? (
        <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">No appointments yet.</div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <div key={a.id} className="bg-card rounded-xl border p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">{a.assigned_staff || "Unassigned"}</span>
                <Badge variant="outline">{a.status}</Badge>
              </div>
              {a.scheduled_date && <p className="text-xs text-muted-foreground">Scheduled: {format(new Date(a.scheduled_date), "PPp")}</p>}
              <div className="flex gap-2 mt-3">
                {a.status === "pending" && <Button size="sm" onClick={() => updateStatus(a.id, "confirmed")}>Confirm</Button>}
                {a.status === "confirmed" && <Button size="sm" onClick={() => updateStatus(a.id, "completed")}>Complete</Button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HospitalAppointments;
