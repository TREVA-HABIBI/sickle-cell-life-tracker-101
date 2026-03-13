import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { Heart, MessageCircle, Flag, Plus, Send, X, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type PostType = "discussion" | "testimony" | "question";

const postTypeColors: Record<PostType, string> = {
  discussion: "bg-primary/10 text-primary border-primary/20",
  testimony: "bg-success/10 text-success border-success/20",
  question: "bg-warning/10 text-warning border-warning/20",
};

const Community = () => {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [filter, setFilter] = useState<PostType | "all">("all");
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, any[]>>({});
  const [newComment, setNewComment] = useState("");
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [showNewPost, setShowNewPost] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newType, setNewType] = useState<PostType>("discussion");
  const [posting, setPosting] = useState(false);
  const [reportPostId, setReportPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");

  const fetchPosts = async () => {
    const { data } = await supabase
      .from("community_posts")
      .select("*")
      .eq("is_hidden", false)
      .order("created_at", { ascending: false });
    setPosts(data || []);
  };

  const fetchLikes = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("community_likes")
      .select("post_id")
      .eq("user_id", user.id);
    setLikedPosts(new Set((data || []).map((l) => l.post_id)));
  };

  useEffect(() => {
    fetchPosts();
    fetchLikes();
  }, [user]);

  const fetchComments = async (postId: string) => {
    const { data } = await supabase
      .from("community_comments")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });
    setComments((prev) => ({ ...prev, [postId]: data || [] }));
  };

  const togglePost = (postId: string) => {
    if (expandedPost === postId) {
      setExpandedPost(null);
    } else {
      setExpandedPost(postId);
      fetchComments(postId);
    }
  };

  const handleLike = async (postId: string) => {
    if (!user) { toast.error("Please log in to like posts"); return; }
    if (likedPosts.has(postId)) {
      await supabase.from("community_likes").delete().eq("post_id", postId).eq("user_id", user.id);
      setLikedPosts((prev) => { const s = new Set(prev); s.delete(postId); return s; });
    } else {
      await supabase.from("community_likes").insert({ post_id: postId, user_id: user.id });
      setLikedPosts((prev) => new Set(prev).add(postId));
    }
    fetchPosts();
  };

  const handleComment = async (postId: string) => {
    if (!user || !newComment.trim()) return;
    const avatarName = profile?.avatar_name || profile?.full_name || "Anonymous";
    const { error } = await supabase.from("community_comments").insert({
      post_id: postId,
      user_id: user.id,
      avatar_name: avatarName,
      content: newComment.trim(),
    });
    if (error) toast.error(error.message);
    else { setNewComment(""); fetchComments(postId); fetchPosts(); }
  };

  const handleNewPost = async () => {
    if (!user || !newTitle.trim() || !newContent.trim()) return;
    setPosting(true);
    const avatarName = profile?.avatar_name || profile?.full_name || "Anonymous";
    const { error } = await supabase.from("community_posts").insert({
      user_id: user.id,
      avatar_name: avatarName,
      title: newTitle.trim(),
      content: newContent.trim(),
      post_type: newType,
    });
    setPosting(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Post published!");
      setNewTitle(""); setNewContent(""); setNewType("discussion"); setShowNewPost(false);
      fetchPosts();
    }
  };

  const handleReport = async () => {
    if (!user || !reportPostId || !reportReason.trim()) return;
    const { error } = await supabase.from("community_reports").insert({
      post_id: reportPostId,
      user_id: user.id,
      reason: reportReason.trim(),
    });
    if (error) {
      if (error.code === "23505") toast.info("You've already reported this post");
      else toast.error(error.message);
    } else toast.success("Report submitted. Thank you.");
    setReportPostId(null); setReportReason("");
  };

  const filtered = filter === "all" ? posts : posts.filter((p) => p.post_type === filter);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">Community</h1>
              <p className="text-muted-foreground text-sm mt-1">Share experiences anonymously & support each other</p>
            </div>
            {user && (
              <Button onClick={() => setShowNewPost(true)}>
                <Plus className="w-4 h-4 mr-2" /> New Post
              </Button>
            )}
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {(["all", "discussion", "testimony", "question"] as const).map((t) => (
              <Button
                key={t}
                size="sm"
                variant={filter === t ? "default" : "outline"}
                onClick={() => setFilter(t)}
              >
                {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1) + "s"}
              </Button>
            ))}
          </div>

          {/* New Post Form */}
          {showNewPost && (
            <div className="bg-card rounded-xl border p-6 mb-6 shadow-[var(--card-shadow)]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">Create Post</h3>
                <Button variant="ghost" size="sm" onClick={() => setShowNewPost(false)}><X className="w-4 h-4" /></Button>
              </div>
              <div className="space-y-4">
                <div className="flex gap-2">
                  {(["discussion", "testimony", "question"] as PostType[]).map((t) => (
                    <Button key={t} size="sm" variant={newType === t ? "default" : "outline"} onClick={() => setNewType(t)}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </Button>
                  ))}
                </div>
                <Input placeholder="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                <Textarea placeholder="Share your thoughts..." value={newContent} onChange={(e) => setNewContent(e.target.value)} rows={4} />
                <p className="text-xs text-muted-foreground">Posting as: <strong>{profile?.avatar_name || profile?.full_name || "Anonymous"}</strong></p>
                <Button onClick={handleNewPost} disabled={posting || !newTitle.trim() || !newContent.trim()} className="w-full">
                  Publish Post
                </Button>
              </div>
            </div>
          )}

          {!user && (
            <div className="bg-muted rounded-xl p-4 mb-6 text-center text-sm text-muted-foreground">
              <a href="/login" className="text-primary hover:underline">Log in</a> to post, comment, and like.
            </div>
          )}

          {/* Posts */}
          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="bg-card rounded-xl border p-8 text-center text-muted-foreground">No posts yet. Be the first to share!</div>
            ) : filtered.map((post) => (
              <article key={post.id} className="bg-card rounded-xl border p-5 shadow-[var(--card-shadow)]">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={postTypeColors[post.post_type as PostType]}>{post.post_type}</Badge>
                    <span className="text-xs text-muted-foreground">{format(new Date(post.created_at), "PPp")}</span>
                  </div>
                  {user && (
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={() => setReportPostId(post.id)}>
                      <Flag className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
                <h3 className="font-semibold text-lg mb-1">{post.title}</h3>
                <p className="text-sm text-muted-foreground mb-3 whitespace-pre-wrap">{post.content}</p>
                <p className="text-xs text-muted-foreground mb-3">— {post.avatar_name}</p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-1 text-sm transition-colors ${likedPosts.has(post.id) ? "text-destructive" : "text-muted-foreground hover:text-destructive"}`}
                  >
                    <Heart className={`w-4 h-4 ${likedPosts.has(post.id) ? "fill-current" : ""}`} />
                    {post.likes_count}
                  </button>
                  <button onClick={() => togglePost(post.id)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <MessageCircle className="w-4 h-4" /> {post.comments_count}
                  </button>
                </div>

                {/* Comments */}
                {expandedPost === post.id && (
                  <div className="mt-4 pt-4 border-t space-y-3">
                    {(comments[post.id] || []).map((c) => (
                      <div key={c.id} className="bg-muted rounded-lg p-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-medium">{c.avatar_name}</span>
                          <span className="text-xs text-muted-foreground">{format(new Date(c.created_at), "PPp")}</span>
                        </div>
                        <p className="text-sm">{c.content}</p>
                      </div>
                    ))}
                    {user && (
                      <div className="flex gap-2">
                        <Input placeholder="Add a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleComment(post.id)} />
                        <Button size="sm" onClick={() => handleComment(post.id)} disabled={!newComment.trim()}>
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </main>

      {/* Report Dialog */}
      <Dialog open={!!reportPostId} onOpenChange={(o) => { if (!o) { setReportPostId(null); setReportReason(""); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Report Post</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Reason for reporting</Label>
              <Textarea value={reportReason} onChange={(e) => setReportReason(e.target.value)} placeholder="Explain why this post is harmful..." rows={3} />
            </div>
            <Button onClick={handleReport} disabled={!reportReason.trim()} className="w-full">Submit Report</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default Community;
