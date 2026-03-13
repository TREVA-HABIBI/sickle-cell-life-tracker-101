import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";

const ICONS = ["BookOpen", "HeartPulse", "Baby", "Stethoscope", "Shield", "Brain"];
const CATEGORIES = ["general", "genotype", "prevention", "counseling", "sickle-cell"];

const AdminArticles = () => {
  const [articles, setArticles] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", summary: "", content: "", icon: "BookOpen", category: "general", is_published: false });

  const fetchArticles = async () => {
    const { data } = await supabase.from("articles").select("*").order("created_at", { ascending: false });
    setArticles(data || []);
  };

  useEffect(() => { fetchArticles(); }, []);

  const resetForm = () => {
    setForm({ title: "", summary: "", content: "", icon: "BookOpen", category: "general", is_published: false });
    setEditingId(null);
  };

  const openEdit = (a: any) => {
    setForm({ title: a.title, summary: a.summary, content: a.content || "", icon: a.icon, category: a.category, is_published: a.is_published });
    setEditingId(a.id);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.summary.trim()) { toast.error("Title and summary required"); return; }
    setSaving(true);
    const payload = { ...form, content: form.content || null };
    let error;
    if (editingId) {
      ({ error } = await supabase.from("articles").update(payload).eq("id", editingId));
    } else {
      ({ error } = await supabase.from("articles").insert(payload));
    }
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success(editingId ? "Updated!" : "Created!"); setDialogOpen(false); resetForm(); fetchArticles(); }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("articles").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); fetchArticles(); }
  };

  const togglePublish = async (id: string, published: boolean) => {
    const { error } = await supabase.from("articles").update({ is_published: published }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success(published ? "Published" : "Unpublished"); fetchArticles(); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Articles ({articles.length})</h2>
        <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />New Article</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>{editingId ? "Edit Article" : "New Article"}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div><Label>Summary *</Label><Textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} rows={2} /></div>
              <div><Label>Full Content</Label><Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={5} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Icon</Label>
                  <Select value={form.icon} onValueChange={(v) => setForm({ ...form, icon: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{ICONS.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} id="published" className="rounded" />
                <Label htmlFor="published">Publish immediately</Label>
              </div>
              <Button onClick={handleSave} disabled={saving} className="w-full">
                {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                {editingId ? "Update" : "Create"} Article
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="space-y-3">
        {articles.map((a) => (
          <div key={a.id} className="bg-card rounded-xl border p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{a.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{a.summary}</p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline">{a.category}</Badge>
                  <Badge variant="outline" className={a.is_published ? "bg-success/10 text-success" : "bg-muted"}>
                    {a.is_published ? "Published" : "Draft"}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-1 ml-4 shrink-0">
                <Button size="sm" variant="outline" onClick={() => togglePublish(a.id, !a.is_published)}>
                  {a.is_published ? "Unpublish" : "Publish"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => openEdit(a)}><Pencil className="w-4 h-4" /></Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => handleDelete(a.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          </div>
        ))}
        {articles.length === 0 && (
          <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">No articles yet. Create your first one!</div>
        )}
      </div>
    </div>
  );
};

export default AdminArticles;
