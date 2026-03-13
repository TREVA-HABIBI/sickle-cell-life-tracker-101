import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const PatientScreeningHistory = () => {
  const { user } = useAuth();
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("screening_results")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setResults(data || []));
  }, [user]);

  const riskColor = (level: string) => {
    if (level === "Low Risk") return "bg-success/10 text-success border-success/20";
    if (level === "Moderate Risk") return "bg-warning/10 text-warning border-warning/20";
    return "bg-destructive/10 text-destructive border-destructive/20";
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Screening History</h2>
      {results.length === 0 ? (
        <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">
          <p>No screening results yet.</p>
          <a href="/screening" className="text-primary hover:underline text-sm mt-2 inline-block">Take a screening</a>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((r) => (
            <div key={r.id} className="bg-card rounded-xl border p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Score: {r.score} / {r.max_score}</p>
                <p className="text-xs text-muted-foreground">{format(new Date(r.created_at), "PPp")}</p>
              </div>
              <Badge variant="outline" className={riskColor(r.risk_level)}>{r.risk_level}</Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientScreeningHistory;
