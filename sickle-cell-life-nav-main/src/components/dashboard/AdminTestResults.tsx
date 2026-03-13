import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { FlaskConical, Building2, User } from "lucide-react";

const TEST_TYPES: Record<string, string> = {
  genotype_test: "Genotype Test",
  hemoglobin_electrophoresis: "Hemoglobin Electrophoresis",
  cbc: "Complete Blood Count (CBC)",
  blood_smear: "Blood Smear",
  other: "Other",
};

const AdminTestResults = () => {
  const [results, setResults] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<Record<string, string>>({});
  const [patients, setPatients] = useState<Record<string, any>>({});

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("patient_test_results")
        .select("*")
        .order("created_at", { ascending: false });

      const rows = data || [];
      setResults(rows);

      // Fetch hospital names
      const hospitalIds = [...new Set(rows.map((r: any) => r.hospital_id))];
      if (hospitalIds.length) {
        const { data: hosps } = await supabase.from("hospitals").select("id, name").in("id", hospitalIds);
        const map: Record<string, string> = {};
        (hosps || []).forEach((h: any) => { map[h.id] = h.name; });
        setHospitals(map);
      }

      // Fetch patient profiles
      const patientIds = [...new Set(rows.map((r: any) => r.patient_id))];
      if (patientIds.length) {
        const { data: profs } = await supabase.from("profiles").select("user_id, full_name, email, genotype").in("user_id", patientIds);
        const map: Record<string, any> = {};
        (profs || []).forEach((p: any) => { map[p.user_id] = p; });
        setPatients(map);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Patient Test Results</h2>
      <p className="text-sm text-muted-foreground mb-6">All test results submitted by hospital partners.</p>

      {results.length === 0 ? (
        <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">No test results submitted yet.</div>
      ) : (
        <div className="space-y-3">
          {results.map((r) => {
            const patient = patients[r.patient_id];
            return (
              <div key={r.id} className="bg-card rounded-xl border p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FlaskConical className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <Badge variant="outline">{TEST_TYPES[r.test_type] || r.test_type}</Badge>
                      <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(r.created_at), "PPp")}</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold">{r.result_value}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="w-3.5 h-3.5" />
                    <span>{patient?.full_name || "Unknown"} {patient?.email ? `(${patient.email})` : ""}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{hospitals[r.hospital_id] || "Unknown Hospital"}</span>
                  </div>
                </div>

                {r.result_details && <p className="text-sm">{r.result_details}</p>}
                {r.notes && <p className="text-sm text-muted-foreground italic">Note: {r.notes}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminTestResults;
