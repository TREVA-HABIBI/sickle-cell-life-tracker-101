import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const HospitalProfileForm = () => {
  const { user } = useAuth();
  const [hospital, setHospital] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", address: "", city: "", country: "", contact_email: "", contact_phone: "",
    services_offered: "", available_counselors: "0",
  });

  useEffect(() => {
    if (!user) return;
    supabase.from("hospitals").select("*").eq("submitted_by", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setHospital(data);
        setForm({
          name: data.name || "", address: data.address || "", city: data.city || "",
          country: data.country || "", contact_email: data.contact_email || "",
          contact_phone: data.contact_phone || "",
          services_offered: (data.services_offered || []).join(", "),
          available_counselors: (data.available_counselors || 0).toString(),
        });
      }
    });
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    const payload = {
      name: form.name,
      address: form.address || null,
      city: form.city || null,
      country: form.country || null,
      contact_email: form.contact_email || null,
      contact_phone: form.contact_phone || null,
      services_offered: form.services_offered ? form.services_offered.split(",").map((s) => s.trim()) : null,
      available_counselors: parseInt(form.available_counselors) || 0,
      submitted_by: user.id,
    };

    let error;
    if (hospital) {
      ({ error } = await supabase.from("hospitals").update(payload).eq("id", hospital.id));
    } else {
      ({ error } = await supabase.from("hospitals").insert(payload));
    }
    setLoading(false);
    if (error) toast.error(error.message);
    else toast.success(hospital ? "Updated!" : "Hospital registered! Awaiting admin approval.");
  };

  return (
    <div className="max-w-xl">
      <h2 className="text-2xl font-bold mb-6">Hospital Profile</h2>
      {hospital && !hospital.is_verified && (
        <div className="bg-warning/10 text-warning rounded-lg p-3 text-sm mb-4">Pending admin verification.</div>
      )}
      <form onSubmit={handleSave} className="bg-card rounded-xl border p-6 space-y-4 shadow-[var(--card-shadow)]">
        <div>
          <Label>Hospital Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><Label>City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <div><Label>Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
        </div>
        <div><Label>Address</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><Label>Contact Email</Label><Input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} /></div>
          <div><Label>Contact Phone</Label><Input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} /></div>
        </div>
        <div><Label>Services Offered (comma-separated)</Label><Textarea value={form.services_offered} onChange={(e) => setForm({ ...form, services_offered: e.target.value })} placeholder="Genetic counseling, Blood tests, ..." /></div>
        <div><Label>Available Counselors</Label><Input type="number" value={form.available_counselors} onChange={(e) => setForm({ ...form, available_counselors: e.target.value })} /></div>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          {hospital ? "Update Profile" : "Register Hospital"}
        </Button>
      </form>
    </div>
  );
};

export default HospitalProfileForm;
