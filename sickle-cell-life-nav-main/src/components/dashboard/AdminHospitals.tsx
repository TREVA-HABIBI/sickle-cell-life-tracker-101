import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Trash2, Pencil } from "lucide-react";

interface EditForm {
  name: string;
  address: string;
  city: string;
  country: string;
  contact_email: string;
  contact_phone: string;
}

const AdminHospitals = () => {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [editingHospital, setEditingHospital] = useState<any | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({ name: "", address: "", city: "", country: "", contact_email: "", contact_phone: "" });
  const [saving, setSaving] = useState(false);

  const fetchHospitals = async () => {
    const { data } = await supabase.from("hospitals").select("*").order("created_at", { ascending: false });
    setHospitals(data || []);
  };

  useEffect(() => { fetchHospitals(); }, []);

  const toggleVerification = async (id: string, verified: boolean) => {
    const { error } = await supabase.from("hospitals").update({ is_verified: verified, is_active: verified }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success(verified ? "Hospital approved!" : "Hospital deactivated"); fetchHospitals(); }
  };

  const removeHospital = async (id: string) => {
    const { error } = await supabase.from("hospitals").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Hospital removed successfully"); fetchHospitals(); }
  };

  const openEdit = (h: any) => {
    setEditingHospital(h);
    setEditForm({
      name: h.name || "",
      address: h.address || "",
      city: h.city || "",
      country: h.country || "",
      contact_email: h.contact_email || "",
      contact_phone: h.contact_phone || "",
    });
  };

  const saveEdit = async () => {
    if (!editingHospital) return;
    const trimmed = {
      name: editForm.name.trim(),
      address: editForm.address.trim() || null,
      city: editForm.city.trim() || null,
      country: editForm.country.trim() || null,
      contact_email: editForm.contact_email.trim() || null,
      contact_phone: editForm.contact_phone.trim() || null,
    };
    if (!trimmed.name) { toast.error("Hospital name is required"); return; }
    if (trimmed.name.length > 200) { toast.error("Name must be under 200 characters"); return; }
    if (trimmed.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.contact_email)) {
      toast.error("Invalid email address"); return;
    }
    setSaving(true);
    const { error } = await supabase.from("hospitals").update(trimmed).eq("id", editingHospital.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success("Hospital updated"); setEditingHospital(null); fetchHospitals(); }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Hospitals ({hospitals.length})</h2>
      <div className="space-y-3">
        {hospitals.map((h) => (
          <div key={h.id} className="bg-card rounded-xl border p-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{h.name}</h3>
                <p className="text-sm text-muted-foreground">{[h.city, h.country].filter(Boolean).join(", ") || "No location"}</p>
                <p className="text-xs text-muted-foreground mt-1">{h.contact_email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={h.is_verified ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}>
                  {h.is_verified ? "Verified" : "Pending"}
                </Badge>
                {!h.is_verified ? (
                  <Button size="sm" onClick={() => toggleVerification(h.id, true)}>Approve</Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => toggleVerification(h.id, false)}>Deactivate</Button>
                )}
                <Button size="sm" variant="outline" className="gap-1" onClick={() => openEdit(h)}>
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="destructive" className="gap-1">
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Remove {h.name}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete this hospital and cannot be undone. Associated referrals and commissions may be affected.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => removeHospital(h.id)}>Remove</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        ))}
        {hospitals.length === 0 && (
          <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">No hospitals registered.</div>
        )}
      </div>

      <Dialog open={!!editingHospital} onOpenChange={(open) => { if (!open) setEditingHospital(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Hospital</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {([
              { key: "name", label: "Hospital Name", required: true },
              { key: "address", label: "Address" },
              { key: "city", label: "City" },
              { key: "country", label: "Country" },
              { key: "contact_email", label: "Email" },
              { key: "contact_phone", label: "Phone" },
            ] as { key: keyof EditForm; label: string; required?: boolean }[]).map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label htmlFor={field.key}>{field.label}{field.required && " *"}</Label>
                <Input
                  id={field.key}
                  value={editForm[field.key]}
                  onChange={(e) => setEditForm((f) => ({ ...f, [field.key]: e.target.value }))}
                  maxLength={200}
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingHospital(null)}>Cancel</Button>
            <Button onClick={saveEdit} disabled={saving}>{saving ? "Saving…" : "Save Changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminHospitals;
