import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, EyeOff, CheckCircle2, XCircle } from "lucide-react";

const AdminCommunity = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);

  const fetchReports = async () => {
    const { data } = await supabase
      .from("community_reports")
      .select("*, community_posts(title, avatar_name, is_hidden)")
      .order("created_at", { ascending: false });
    setReports(data || []);
  };

  const fetchPosts = async () => {
    const { data } = await supabase
      .from("community_posts")
      .select("*")
      .order("created_at", { ascending: false });
    setPosts(data || []);
  };

  useEffect(() => { fetchReports(); fetchPosts(); }, []);

  const toggleHide = async (postId: string, hide: boolean) => {
    const { error } = await supabase.from("community_posts").update({ is_hidden: hide }).eq("id", postId);
    if (error) toast.error(error.message);
    else { toast.success(hide ? "Post hidden" : "Post restored"); fetchPosts(); fetchReports(); }
  };

  const updateReportStatus = async (reportId: string, status: string) => {
    const { error } = await supabase.from("community_reports").update({ status }).eq("id", reportId);
    if (error) toast.error(error.message);
    else { toast.success("Report updated"); fetchReports(); }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Community Moderation</h2>
      <Tabs defaultValue="reports">
        <TabsList>
          <TabsTrigger value="reports">Reports ({reports.filter(r => r.status === "pending").length})</TabsTrigger>
          <TabsTrigger value="posts">All Posts ({posts.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="reports" className="mt-4 space-y-3">
          {reports.length === 0 ? (
            <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">No reports.</div>
          ) : reports.map((r) => (
            <div key={r.id} className="bg-card rounded-xl border p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-medium text-sm">Post: "{r.community_posts?.title}"</p>
                  <p className="text-xs text-muted-foreground">by {r.community_posts?.avatar_name}</p>
                </div>
                <Badge variant="outline" className={r.status === "pending" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground"}>
                  {r.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">Reason: {r.reason}</p>
              <p className="text-xs text-muted-foreground mb-3">{format(new Date(r.created_at), "PPp")}</p>
              {r.status === "pending" && (
                <div className="flex gap-2">
                  <Button size="sm" variant="destructive" onClick={() => { toggleHide(r.post_id, true); updateReportStatus(r.id, "reviewed"); }}>
                    <EyeOff className="w-3.5 h-3.5 mr-1" /> Hide Post
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => updateReportStatus(r.id, "dismissed")}>
                    <XCircle className="w-3.5 h-3.5 mr-1" /> Dismiss
                  </Button>
                </div>
              )}
            </div>
          ))}
        </TabsContent>
        <TabsContent value="posts" className="mt-4 space-y-3">
          {posts.map((p) => (
            <div key={p.id} className="bg-card rounded-xl border p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.avatar_name} · {format(new Date(p.created_at), "PP")} · {p.likes_count} likes · {p.comments_count} comments</p>
              </div>
              <div className="flex items-center gap-2">
                {p.is_hidden && <Badge variant="outline" className="bg-destructive/10 text-destructive">Hidden</Badge>}
                <Button size="sm" variant="outline" onClick={() => toggleHide(p.id, !p.is_hidden)}>
                  {p.is_hidden ? <><Eye className="w-3.5 h-3.5 mr-1" /> Restore</> : <><EyeOff className="w-3.5 h-3.5 mr-1" /> Hide</>}
                </Button>
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminCommunity;
