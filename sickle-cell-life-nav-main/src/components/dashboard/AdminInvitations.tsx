import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from "date-fns";
import { Copy, Loader2, Plus, Shield } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AdminInvitations = () => {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [expiry, setExpiry] = useState("7");

  const fetchInvitations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("admin_invitations")
      .select("*")
      .order("created_at", { ascending: false });
    setLoading(false);
    if (error) {
      toast.error("Failed to load invitations");
    } else {
      setInvitations(data || []);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const generateCode = async () => {
    if (!user) return;
    setGenerating(true);

    // Generate code via database function
    const { data: codeData, error: codeError } = await supabase.rpc("generate_admin_invite_code");
    if (codeError || !codeData) {
      toast.error("Failed to generate code");
      setGenerating(false);
      return;
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + parseInt(expiry));

    const { error } = await supabase.from("admin_invitations").insert({
      code: codeData,
      created_by: user.id,
      expires_at: expiresAt.toISOString(),
    });

    setGenerating(false);
    if (error) {
      toast.error("Failed to create invitation");
    } else {
      toast.success("Invite code generated!");
      fetchInvitations();
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Code copied to clipboard!");
  };

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Admin Invitations</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Generate secure invite codes for new administrators
          </p>
        </div>
      </div>

      {/* Generate new code */}
      <div className="bg-card rounded-xl border p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" />
          Generate New Invite Code
        </h3>
        <p className="text-sm text-muted-foreground">
          Share the generated code with the person you want to invite as an admin. 
          They'll enter it during signup to receive admin access.
        </p>
        <div className="flex items-end gap-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Expires in</label>
            <Select value={expiry} onValueChange={setExpiry}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 day</SelectItem>
                <SelectItem value="3">3 days</SelectItem>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="14">14 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={generateCode} disabled={generating} className="gap-1.5">
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Generate Code
          </Button>
        </div>
      </div>

      {/* Invitations list */}
      <div className="bg-card rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-3 font-medium">Invite Code</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Created</th>
                <th className="text-left p-3 font-medium">Expires</th>
                <th className="text-left p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invitations.map((inv) => {
                const used = !!inv.used_by;
                const expired = isExpired(inv.expires_at);
                return (
                  <tr key={inv.id} className="border-t">
                    <td className="p-3 font-mono text-xs">{inv.code}</td>
                    <td className="p-3">
                      {used ? (
                        <Badge variant="secondary" className="text-green-700 bg-green-100 border-green-200">
                          Used
                        </Badge>
                      ) : expired ? (
                        <Badge variant="destructive">Expired</Badge>
                      ) : (
                        <Badge variant="outline" className="text-primary border-primary">
                          Active
                        </Badge>
                      )}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {format(new Date(inv.created_at), "PP")}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {format(new Date(inv.expires_at), "PP")}
                    </td>
                    <td className="p-3">
                      {!used && !expired && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyCode(inv.code)}
                          className="gap-1.5"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {invitations.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-muted-foreground">
                    No invitations generated yet
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Loading...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminInvitations;
