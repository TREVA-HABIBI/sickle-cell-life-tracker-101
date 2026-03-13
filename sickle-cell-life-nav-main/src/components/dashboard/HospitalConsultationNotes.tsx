import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { format } from "date-fns";
import { Loader2, Save, ChevronDown, ChevronUp } from "lucide-react";

const HospitalConsultationNotes = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, { consultation_summary: string; advice_given: string; follow_up_notes: string; assigned_staff: string }>>({});

  const fetchAppointments = async () => {
    if (!user) return;
    const { data: hospitals } = await supabase.from("hospitals").select("id").eq("submitted_by", user.id);
    if (!hospitals?.length) return;
    const { data } = await supabase
      .from("appointments")
      .select("*")
      .in("hospital_id", hospitals.map((h) => h.id))
      .order("created_at", { ascending: false });
    if (data) {
      setAppointments(data);
      const notesMap: typeof notes = {};
      data.forEach((a) => {
        notesMap[a.id] = {
          consultation_summary: a.consultation_summary || "",
          advice_given: a.advice_given || "",
          follow_up_notes: a.follow_up_notes || "",
          assigned_staff: a.assigned_staff || "",
        };
      });
      setNotes(notesMap);
    }
  };

  useEffect(() => { fetchAppointments(); }, [user]);

  const handleSave = async (id: string) => {
    setSaving(id);
    const { error } = await supabase.from("appointments").update(notes[id]).eq("id", id);
    setSaving(null);
    if (error) toast.error(error.message);
    else toast.success("Consultation notes saved");
  };

  const updateNote = (id: string, field: string, value: string) => {
    setNotes((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Consultation Notes</h2>
      <p className="text-sm text-muted-foreground mb-6">Record summaries, advice, and follow-up recommendations for patient appointments.</p>
      {appointments.length === 0 ? (
        <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">No appointments to add notes for.</div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <div key={a.id} className="bg-card rounded-xl border overflow-hidden">
              <button
                className="w-full flex justify-between items-center p-4 text-left hover:bg-muted/50 transition-colors"
                onClick={() => setExpandedId(expandedId === a.id ? null : a.id)}
              >
                <div>
                  <span className="font-medium text-sm">Patient Appointment</span>
                  {a.scheduled_date && (
                    <span className="text-xs text-muted-foreground ml-2">
                      {format(new Date(a.scheduled_date), "PPp")}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{a.status}</Badge>
                  {expandedId === a.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>
              {expandedId === a.id && notes[a.id] && (
                <div className="px-4 pb-4 space-y-4 border-t pt-4">
                  <div>
                    <Label>Assigned Staff</Label>
                    <Input
                      value={notes[a.id].assigned_staff}
                      onChange={(e) => updateNote(a.id, "assigned_staff", e.target.value)}
                      placeholder="Dr. / Nurse name"
                    />
                  </div>
                  <div>
                    <Label>Consultation Summary</Label>
                    <Textarea
                      value={notes[a.id].consultation_summary}
                      onChange={(e) => updateNote(a.id, "consultation_summary", e.target.value)}
                      placeholder="Summary of the consultation..."
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Advice Given</Label>
                    <Textarea
                      value={notes[a.id].advice_given}
                      onChange={(e) => updateNote(a.id, "advice_given", e.target.value)}
                      placeholder="Advice provided to the patient..."
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Follow-up Recommendations</Label>
                    <Textarea
                      value={notes[a.id].follow_up_notes}
                      onChange={(e) => updateNote(a.id, "follow_up_notes", e.target.value)}
                      placeholder="Any follow-up actions or recommendations..."
                      rows={3}
                    />
                  </div>
                  <Button onClick={() => handleSave(a.id)} disabled={saving === a.id}>
                    {saving === a.id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Notes
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HospitalConsultationNotes;
