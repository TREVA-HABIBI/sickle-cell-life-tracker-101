import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, ShieldCheck } from "lucide-react";

const genotypes = ["AA", "AS", "SS", "AC", "SC", "CC", "Unknown"];
const genders = ["Male", "Female", "Other", "Prefer not to say"];

const PatientProfile = () => {
  const { profile, user, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: profile?.full_name || "",
    avatar_name: profile?.avatar_name || "",
    age: profile?.age?.toString() || "",
    gender: profile?.gender || "",
    country: profile?.country || "",
    genotype: profile?.genotype || "",
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name,
        avatar_name: form.avatar_name,
        age: form.age ? parseInt(form.age) : null,
        gender: form.gender || null,
        country: form.country || null,
        genotype: form.genotype || null,
      })
      .eq("user_id", user.id);
    setLoading(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Profile updated!");
      await refreshProfile();
    }
  };

  return (
    <div className="max-w-xl">
      <h2 className="text-2xl font-bold mb-6">My Profile</h2>
      <form onSubmit={handleSave} className="bg-card rounded-xl border p-6 space-y-4 shadow-[var(--card-shadow)]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Full Name</Label>
            <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </div>
          <div>
            <Label>Avatar Name (for anonymity)</Label>
            <Input value={form.avatar_name} onChange={(e) => setForm({ ...form, avatar_name: e.target.value })} placeholder="Optional" />
          </div>
          <div>
            <Label>Age</Label>
            <Input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          </div>
          <div>
            <Label>Gender</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="">Select...</option>
              {genders.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <Label>Country</Label>
            <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
          <div>
            <Label>Genotype</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.genotype}
              onChange={(e) => setForm({ ...form, genotype: e.target.value })}
            >
              <option value="">Select...</option>
              {genotypes.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          Save Changes
        </Button>
      </form>

      <AdminInviteRedemption />
    </div>
  );
};

const AdminInviteRedemption = () => {
  const [code, setCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setRedeeming(true);
    try {
      const { data, error } = await supabase.rpc("redeem_admin_invitation", {
        invite_code: code.trim().toUpperCase(),
      });
      if (error) throw error;
      if (data) {
        toast.success("Admin role granted! Please refresh or log in again to access the Admin Dashboard.");
        setCode("");
      } else {
        toast.error("Invalid or expired invite code.");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to redeem code.");
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <form onSubmit={handleRedeem} className="mt-8 bg-card rounded-xl border p-6 space-y-4 shadow-[var(--card-shadow)]">
      <div className="flex items-center gap-2 mb-2">
        <ShieldCheck className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold">Redeem Admin Invite Code</h3>
      </div>
      <p className="text-sm text-muted-foreground">If you received an admin invitation code, enter it below to gain administrator access.</p>
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="ADM-XXXX-XXXX"
          className="uppercase"
        />
        <Button type="submit" disabled={redeeming || !code.trim()}>
          {redeeming && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          Redeem
        </Button>
      </div>
    </form>
  );
};

export default PatientProfile;
