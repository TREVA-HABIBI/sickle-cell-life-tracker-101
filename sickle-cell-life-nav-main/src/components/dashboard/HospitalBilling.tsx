import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { DollarSign, TrendingUp, Clock, CheckCircle, Loader2, CreditCard } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

interface Commission {
  id: string;
  commission_amount: number;
  currency: string;
  status: string;
  created_at: string;
  paid_at: string | null;
  referrals: { referral_code: string } | null;
}

const HospitalBilling = () => {
  const { user } = useAuth();
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchCommissions = async () => {
      const { data: hospital } = await supabase
        .from("hospitals")
        .select("id")
        .eq("submitted_by", user.id)
        .maybeSingle();

      if (!hospital) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("hospital_commissions")
        .select("*, referrals(referral_code)")
        .eq("hospital_id", hospital.id)
        .order("created_at", { ascending: false });

      setCommissions((data as unknown as Commission[]) || []);
      setLoading(false);
    };

    fetchCommissions();
  }, [user]);

  const pendingCommissions = commissions.filter(c => c.status === "pending");
  const totalEarnings = commissions.reduce((sum, c) => sum + c.commission_amount, 0);
  const paidEarnings = commissions.filter(c => c.status === "paid").reduce((sum, c) => sum + c.commission_amount, 0);
  const pendingEarnings = pendingCommissions.reduce((sum, c) => sum + c.commission_amount, 0);
  const pendingCount = pendingCommissions.length;
  const paidCount = commissions.filter(c => c.status === "paid").length;

  const selectedTotal = commissions
    .filter(c => selectedIds.includes(c.id))
    .reduce((sum, c) => sum + c.commission_amount, 0);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectAllPending = () => {
    if (selectedIds.length === pendingCommissions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pendingCommissions.map(c => c.id));
    }
  };

  const handlePaySelected = async () => {
    if (selectedIds.length === 0) {
      toast.error("Select at least one pending commission to pay");
      return;
    }

    setPaying(true);
    try {
      const { data, error } = await supabase.functions.invoke("initialize-payment", {
        body: {
          commission_ids: selectedIds,
          redirect_url: `${window.location.origin}/payment/verify`,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      if (data?.payment_link) {
        window.location.href = data.payment_link;
      }
    } catch (err: any) {
      console.error("Payment error:", err);
      toast.error(err.message || "Failed to initialize payment");
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-12 text-muted-foreground">Loading billing data...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Billing & Commissions</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEarnings.toLocaleString()} UGX</div>
            <p className="text-xs text-muted-foreground">{commissions.length} total commissions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Paid</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{paidEarnings.toLocaleString()} UGX</div>
            <p className="text-xs text-muted-foreground">{paidCount} paid commissions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-500">{pendingEarnings.toLocaleString()} UGX</div>
            <p className="text-xs text-muted-foreground">{pendingCount} awaiting payment</p>
          </CardContent>
        </Card>
      </div>

      {/* Pay selected */}
      {pendingCommissions.length > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-6">
            <div>
              <p className="font-semibold">
                {selectedIds.length > 0
                  ? `${selectedIds.length} commission(s) selected — ${selectedTotal.toLocaleString()} UGX`
                  : "Select pending commissions below to pay"}
              </p>
              <p className="text-sm text-muted-foreground">Pay via Mobile Money or Card (Flutterwave)</p>
            </div>
            <Button
              onClick={handlePaySelected}
              disabled={selectedIds.length === 0 || paying}
              className="gap-2"
            >
              {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              {paying ? "Redirecting..." : "Pay Now"}
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Commission History</CardTitle>
        </CardHeader>
        <CardContent>
          {commissions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <TrendingUp className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">No commissions yet</p>
              <p className="text-sm">Commissions are generated when you accept patient referrals.</p>
            </div>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      {pendingCommissions.length > 0 && (
                        <Checkbox
                          checked={selectedIds.length === pendingCommissions.length && pendingCommissions.length > 0}
                          onCheckedChange={selectAllPending}
                        />
                      )}
                    </TableHead>
                    <TableHead>Referral Code</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Paid At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commissions.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        {c.status === "pending" && (
                          <Checkbox
                            checked={selectedIds.includes(c.id)}
                            onCheckedChange={() => toggleSelect(c.id)}
                          />
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-sm">{c.referrals?.referral_code || "—"}</TableCell>
                      <TableCell>{c.commission_amount.toLocaleString()} {c.currency}</TableCell>
                      <TableCell>
                        <Badge variant={c.status === "paid" ? "default" : "secondary"}>
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(c.created_at), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {c.paid_at ? format(new Date(c.paid_at), "MMM d, yyyy") : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default HospitalBilling;
