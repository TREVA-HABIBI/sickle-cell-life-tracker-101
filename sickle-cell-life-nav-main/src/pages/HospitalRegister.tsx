import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Building2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const HospitalRegister = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", address: "", city: "", country: "",
    contact_email: "", contact_phone: "",
    services_offered: "", available_counselors: "1",
  });

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to submit your registration.");
      navigate("/login");
      return;
    }
    if (!form.name.trim()) { toast.error("Hospital name is required"); return; }
    setSubmitting(true);

    const { error } = await supabase.from("hospitals").insert({
      name: form.name,
      address: form.address || null,
      city: form.city || null,
      country: form.country || null,
      contact_email: form.contact_email || null,
      contact_phone: form.contact_phone || null,
      services_offered: form.services_offered ? form.services_offered.split(",").map((s) => s.trim()) : null,
      available_counselors: parseInt(form.available_counselors) || 1,
      submitted_by: user!.id,
    });

    if (error) {
      setSubmitting(false);
      toast.error(error.message);
      return;
    }

    // Switch role from patient to hospital_staff
    try {
      // First insert hospital_staff role
      const { error: insertRoleError } = await supabase
        .from("user_roles")
        .upsert(
          { user_id: user!.id, role: "hospital_staff" as const },
          { onConflict: "user_id,role" }
        );

      if (insertRoleError) {
        console.error("Failed to assign hospital_staff role:", insertRoleError);
        toast.error("Hospital registered but role assignment failed. Please contact support.");
        setSubmitting(false);
        return;
      }

      // Then remove patient role (only after hospital_staff is confirmed)
      const { error: deleteRoleError } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", user!.id)
        .eq("role", "patient" as const);

      if (deleteRoleError) {
        console.error("Failed to remove patient role:", deleteRoleError);
        // Non-critical: hospital_staff role is already set, AuthContext priority handles this
      }

      toast.success("Hospital registered! An admin will review and verify your registration.");
      // Force a page reload to refresh the auth context with the new role
      window.location.href = "/hospital-dashboard";
    } catch (err) {
      console.error("Role transition error:", err);
      toast.error("Hospital registered but there was an issue updating your role. Please log out and back in.");
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-lg">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Register Your Hospital</h1>
            <p className="text-muted-foreground text-sm">Partner with us to provide sickle cell counseling services. Your registration will be reviewed by our admin team.</p>
          </div>
          <form onSubmit={handleSubmit} className="bg-card rounded-xl border p-6 space-y-4 shadow-[var(--card-shadow)]">
            <div>
              <Label>Hospital Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. City General Hospital" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Kampala" /></div>
              <div><Label>Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Uganda" /></div>
            </div>
            <div><Label>Address</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="123 Main Street" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Contact Email</Label><Input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} placeholder="info@hospital.com" /></div>
              <div><Label>Contact Phone</Label><Input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} placeholder="+256..." /></div>
            </div>
            <div>
              <Label>Services Offered (comma-separated)</Label>
              <Textarea value={form.services_offered} onChange={(e) => setForm({ ...form, services_offered: e.target.value })} placeholder="Genetic counseling, Blood tests, Prenatal screening" />
            </div>
            <div>
              <Label>Available Counselors</Label>
              <Input type="number" min="0" value={form.available_counselors} onChange={(e) => setForm({ ...form, available_counselors: e.target.value })} />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Submit Registration
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default HospitalRegister;
