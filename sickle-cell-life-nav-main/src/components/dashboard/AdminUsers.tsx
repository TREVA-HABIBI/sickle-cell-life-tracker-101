import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { toast } from "sonner";
import { Ban, CheckCircle, Loader2, Shield, FileText, Users } from "lucide-react";

const eventLabels: Record<string, string> = {
  post_created: "Created a post",
  post_deleted: "Deleted a post",
  screening_created: "Completed screening",
  referral_created: "Created referral",
  user_suspended: "Suspended a user",
  user_unsuspended: "Unsuspended a user",
};

const AdminUsers = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [suspending, setSuspending] = useState<string | null>(null);

  const fetchUsers = async () => {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    const { data: roles } = await supabase
      .from("user_roles")
      .select("user_id, role");
    const roleMap = Object.fromEntries((roles || []).map((r) => [r.user_id, r.role]));
    setUsers((profiles || []).map((p) => ({ ...p, role: roleMap[p.user_id] || "patient" })));
  };

  const fetchLogs = () =>
    supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data }) => setLogs(data || []));

  useEffect(() => {
    fetchUsers();
    fetchLogs();
  }, []);

  const toggleSuspension = async (userId: string, currentlySuspended: boolean) => {
    setSuspending(userId);
    const action = currentlySuspended ? "unsuspend" : "suspend";
    const { data, error } = await supabase.functions.invoke("manage-user-suspension", {
      body: { user_id: userId, action },
    });
    setSuspending(null);
    if (error || data?.error) {
      toast.error(data?.error || error?.message || "Failed to update user");
    } else {
      toast.success(`User ${action}ed successfully`);
      fetchUsers();
      fetchLogs();
    }
  };

  // Build a lookup from user_id -> profile for log display
  const userMap = Object.fromEntries(users.map((u) => [u.user_id, u]));

  return (
    <Tabs defaultValue="users" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">User Management</h2>
        <TabsList>
          <TabsTrigger value="users" className="gap-1.5">
            <Users className="w-4 h-4" /> Users ({users.length})
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-1.5">
            <FileText className="w-4 h-4" /> Activity Logs
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="users">
        <div className="bg-card rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-3 font-medium">Name</th>
                  <th className="text-left p-3 font-medium">Email</th>
                  <th className="text-left p-3 font-medium">Role</th>
                  <th className="text-left p-3 font-medium">Genotype</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Joined</th>
                  <th className="text-left p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const role = u.role || "patient";
                  const isSuspended = u.is_suspended;
                  return (
                    <tr key={u.id} className={`border-t ${isSuspended ? "opacity-60" : ""}`}>
                      <td className="p-3">{u.full_name || u.avatar_name || "—"}</td>
                      <td className="p-3 text-muted-foreground">{u.email}</td>
                      <td className="p-3">
                        <Badge variant="outline">{role}</Badge>
                      </td>
                      <td className="p-3">{u.genotype || "—"}</td>
                      <td className="p-3">
                        {isSuspended ? (
                          <Badge variant="destructive" className="gap-1">
                            <Ban className="w-3 h-3" /> Suspended
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="gap-1 text-green-700 bg-green-100 border-green-200">
                            <CheckCircle className="w-3 h-3" /> Active
                          </Badge>
                        )}
                      </td>
                      <td className="p-3 text-muted-foreground">{format(new Date(u.created_at), "PP")}</td>
                      <td className="p-3">
                        {role !== "admin" && (
                          <Button
                            size="sm"
                            variant={isSuspended ? "outline" : "destructive"}
                            disabled={suspending === u.user_id}
                            onClick={() => toggleSuspension(u.user_id, isSuspended)}
                            className="gap-1.5"
                          >
                            {suspending === u.user_id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : isSuspended ? (
                              <CheckCircle className="w-3 h-3" />
                            ) : (
                              <Ban className="w-3 h-3" />
                            )}
                            {isSuspended ? "Unsuspend" : "Suspend"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="logs">
        <div className="bg-card rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-3 font-medium">Time</th>
                  <th className="text-left p-3 font-medium">Event</th>
                  <th className="text-left p-3 font-medium">Actor</th>
                  <th className="text-left p-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const actor = userMap[log.actor_id];
                  return (
                    <tr key={log.id} className="border-t">
                      <td className="p-3 text-muted-foreground whitespace-nowrap">
                        {format(new Date(log.created_at), "PPp")}
                      </td>
                      <td className="p-3">
                        <Badge variant="outline">
                          {eventLabels[log.event_type] || log.event_type}
                        </Badge>
                      </td>
                      <td className="p-3">
                        {actor?.full_name || actor?.email || log.actor_id?.slice(0, 8) || "System"}
                      </td>
                      <td className="p-3 text-muted-foreground text-xs">
                        {log.details && Object.keys(log.details).length > 0
                          ? JSON.stringify(log.details)
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-muted-foreground">
                      No activity logs yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
};

export default AdminUsers;
