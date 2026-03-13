import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, CheckCircle2 } from "lucide-react";

interface Props {
  onComplete: () => void;
}

const PatientNewReferral = ({ onComplete }: Props) => {
  const { user } = useAuth();
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [hospitalId, setHospitalId] = useState("");
  const [questions, setQuestions] = useState("");
  const [loading, setLoading] = useState(false);
  const [referralCode, setReferralCode] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("hospitals")
      .select("id, name, city")
      .eq("is_verified", true)
      .eq("is_active", true)
      .then(({ data }) => setHospitals(data || []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !hospitalId) return;
    setLoading(true);

    // Generate referral code
    const { data: codeData } = await supabase.rpc("generate_referral_code");
    const code = codeData || `SCLT-XX-${Math.floor(Math.random() * 100000)}`;

    const { error } = await supabase.from("referrals").insert({
      referral_code: code,
      patient_id: user.id,
      hospital_id: hospitalId,
      health_questions: questions || null,
      status: "pending",
    });

    setLoading(false);
    if (error) toast.error(error.message);
    else {
      setReferralCode(code);
      toast.success("Referral created!");
    }
  };

  if (referralCode) {
    return (
      <div className="max-w-md">
        <div className="bg-card rounded-xl border p-8 text-center shadow-[var(--card-shadow)]">
          <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Referral Created!</h2>
          <p className="text-muted-foreground text-sm mb-4">Show this code at the hospital:</p>
          <code className="text-2xl font-mono font-bold text-primary block mb-6">{referralCode}</code>
          <Button onClick={onComplete}>View My Referrals</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md">
      <h2 className="text-2xl font-bold mb-6">Request Hospital Referral</h2>
      <form onSubmit={handleSubmit} className="bg-card rounded-xl border p-6 space-y-4 shadow-[var(--card-shadow)]">
        <div>
          <Label>Select Hospital</Label>
          <select
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={hospitalId}
            onChange={(e) => setHospitalId(e.target.value)}
            required
          >
            <option value="">Choose a hospital...</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>{h.name}{h.city ? ` — ${h.city}` : ""}</option>
            ))}
          </select>
          {hospitals.length === 0 && (
            <p className="text-xs text-muted-foreground mt-1">No verified hospitals available yet.</p>
          )}
        </div>
        <div>
          <Label>Health Questions (optional)</Label>
          <Textarea
            value={questions}
            onChange={(e) => setQuestions(e.target.value)}
            placeholder="Any questions or concerns you'd like to discuss..."
            rows={4}
          />
        </div>
        <Button type="submit" className="w-full" disabled={loading || !hospitalId}>
          {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          Generate Referral Code
        </Button>
      </form>
    </div>
  );
};

export default PatientNewReferral;
