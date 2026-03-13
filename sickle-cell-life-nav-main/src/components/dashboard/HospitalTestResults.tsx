import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { format } from "date-fns";
import { Loader2, Send, FlaskConical, ChevronDown, ChevronUp } from "lucide-react";

const TEST_TYPES = [
  { value: "genotype_test", label: "Genotype Test" },
  { value: "hemoglobin_electrophoresis", label: "Hemoglobin Electrophoresis" },
  { value: "cbc", label: "Complete Blood Count (CBC)" },
  { value: "blood_smear", label: "Blood Smear" },
  { value: "other", label: "Other" },
];

const HospitalTestResults = () => {
  const { user } = useAuth();
  const [hospitalId, setHospitalId] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  const [results, setResults] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ appointment_id: "", test_type: "genotype_test", result_value: "", result_details: "", notes: "" });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data: h } = await supabase.from("hospitals").select("id").eq("submitted_by", user.id).single();
      if (!h) return;
      setHospitalId(h.id);

      const [apptRes, resultsRes] = await Promise.all([
        supabase.from("appointments").select("*").eq("hospital_id", h.id).order("created_at", { ascending: false }),
        supabase.from("patient_test_results").select("*").eq("hospital_id", h.id).order("created_at", { ascending: false }),
      ]);

      const appts = apptRes.data || [];
      setAppointments(appts);
      setResults(resultsRes.data || []);

      // Fetch patient profiles
      const patientIds = [...new Set(appts.map((a: any) => a.patient_id))];
      if (patientIds.length) {
        const { data: profs } = await supabase.from("profiles").select("user_id, full_name, email, genotype").in("user_id", patientIds);
        const map: Record<string, any> = {};
        (profs || []).forEach((p: any) => { map[p.user_id] = p; });
        setProfiles(map);
      }
    };
    load();
  }, [user]);

  const handleSubmit = async (appointmentId: string, patientId: string) => {
    if (!hospitalId || !user || !form.result_value.trim()) {
      toast.error("Please fill in the test result value");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("patient_test_results").insert({
      appointment_id: appointmentId,
      hospital_id: hospitalId,
      patient_id: patientId,
      submitted_by: user.id,
      test_type: form.test_type,
      result_value: form.result_value,
      result_details: form.result_details || null,
      notes: form.notes || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Test result shared successfully");
      setForm({ appointment_id: "", test_type: "genotype_test", result_value: "", result_details: "", notes: "" });
      // Refresh results
      const { data } = await supabase.from("patient_test_results").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
      setResults(data || []);
      setExpandedId(null);
    }
  };

  const getResultsForAppointment = (appointmentId: string) => results.filter((r) => r.appointment_id === appointmentId);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Patient Test Results</h2>
      <p className="text-sm text-muted-foreground mb-6">Submit test results for patients. Results are shared with the admin for review.</p>

      {appointments.length === 0 ? (
        <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">No appointments available.</div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => {
            const patient = profiles[a.patient_id];
            const apptResults = getResultsForAppointment(a.id);
            return (
              <div key={a.id} className="bg-card rounded-xl border overflow-hidden">
                <button
                  className="w-full flex justify-between items-center p-4 text-left hover:bg-muted/50 transition-colors"
                  onClick={() => setExpandedId(expandedId === a.id ? null : a.id)}
                >
                  <div>
                    <span className="font-medium text-sm">{patient?.full_name || "Patient"}</span>
                    <span className="text-xs text-muted-foreground ml-2">{patient?.email}</span>
                    {a.scheduled_date && (
                      <span className="text-xs text-muted-foreground ml-2">• {format(new Date(a.scheduled_date), "PP")}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {apptResults.length > 0 && (
                      <Badge variant="secondary" className="text-xs">{apptResults.length} result{apptResults.length > 1 ? "s" : ""}</Badge>
                    )}
                    <Badge variant="outline">{a.status}</Badge>
                    {expandedId === a.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {expandedId === a.id && (
                  <div className="px-4 pb-4 border-t pt-4 space-y-4">
                    {/* Existing results */}
                    {apptResults.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-muted-foreground">Previous Results</h4>
                        {apptResults.map((r) => (
                          <div key={r.id} className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
                            <div className="flex justify-between items-center">
                              <Badge variant="outline">{TEST_TYPES.find((t) => t.value === r.test_type)?.label || r.test_type}</Badge>
                              <span className="text-xs text-muted-foreground">{format(new Date(r.created_at), "PPp")}</span>
                            </div>
                            <p className="font-medium">Result: {r.result_value}</p>
                            {r.result_details && <p className="text-muted-foreground">{r.result_details}</p>}
                            {r.notes && <p className="text-muted-foreground italic">Note: {r.notes}</p>}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* New result form */}
                    <div className="space-y-3 bg-muted/30 rounded-lg p-4">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <FlaskConical className="w-4 h-4 text-primary" /> Submit New Result
                      </h4>
                      <div>
                        <Label>Test Type</Label>
                        <Select value={form.test_type} onValueChange={(v) => setForm({ ...form, test_type: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {TEST_TYPES.map((t) => (
                              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                            ))
                            }
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Result Value *</Label>
                        <Input
                          value={form.result_value}
                          onChange={(e) => setForm({ ...form, result_value: e.target.value })}
                          placeholder="e.g. AS, SS, AC, SC..."
                        />
                      </div>
                      <div>
                        <Label>Details</Label>
                        <Textarea
                          value={form.result_details}
                          onChange={(e) => setForm({ ...form, result_details: e.target.value })}
                          placeholder="Additional details about the result..."
                          rows={2}
                        />
                      </div>
                      <div>
                        <Label>Notes for Admin</Label>
                        <Textarea
                          value={form.notes}
                          onChange={(e) => setForm({ ...form, notes: e.target.value })}
                          placeholder="Any notes or observations..."
                          rows={2}
                        />
                      </div>
                      <Button onClick={() => handleSubmit(a.id, a.patient_id)} disabled={submitting}>
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                        Share Result
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HospitalTestResults;
