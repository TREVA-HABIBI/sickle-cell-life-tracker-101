import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, DollarSign, Users, Building2, CreditCard } from "lucide-react";

const AdminBilling = () => {
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [commissions, setCommissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const [subRes, comRes] = await Promise.all([
        supabase.from("counseling_subscriptions").select("*").order("created_at", { ascending: false }),
        supabase.from("hospital_commissions").select("*, hospitals(name), referrals(referral_code)").order("created_at", { ascending: false }),
      ]);
      setSubscriptions(subRes.data || []);
      setCommissions(comRes.data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;
  }

  const activeSubscriptions = subscriptions.filter((s) => s.status === "active");
  const totalRevenue = activeSubscriptions.reduce((sum, s) => sum + (s.amount || 10000), 0);
  const paidCommissions = commissions.filter((c) => c.status === "paid");
  const pendingCommissions = commissions.filter((c) => c.status === "pending");
  const totalCommissions = commissions.reduce((sum, c) => sum + (c.commission_amount || 5000), 0);
  const totalPaid = paidCommissions.reduce((sum, c) => sum + (c.commission_amount || 5000), 0);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">Billing & Revenue</h2>
      <p className="text-muted-foreground text-sm mb-6">Overview of patient subscriptions and hospital commissions.</p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Patient Revenue", value: `${totalRevenue.toLocaleString()} UGX`, icon: DollarSign },
          { label: "Active Subscriptions", value: activeSubscriptions.length, icon: Users },
          { label: "Total Commissions", value: `${totalCommissions.toLocaleString()} UGX`, icon: Building2 },
          { label: "Pending Commissions", value: pendingCommissions.length, icon: DollarSign },
        ].map((card) => (
          <Card key={card.label}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <card.icon className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground">{card.label}</span>
              </div>
              <p className="text-2xl font-bold">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Patient Subscriptions</CardTitle>
          </CardHeader>
          <CardContent>
            {subscriptions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No subscriptions yet.</p>
            ) : (
              <div className="space-y-3">
                {subscriptions.slice(0, 10).map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                    <div>
                      <p className="font-medium capitalize">{sub.payment_method?.replace("_", " ") || "N/A"}</p>
                      <p className="text-xs text-muted-foreground">{new Date(sub.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{(sub.amount || 10000).toLocaleString()} UGX</span>
                      <Badge variant={sub.status === "active" ? "default" : "secondary"}>{sub.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Hospital Commissions</CardTitle>
          </CardHeader>
          <CardContent>
            {commissions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No commissions yet.</p>
            ) : (
              <div className="space-y-3">
                {commissions.slice(0, 10).map((com) => (
                  <div key={com.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                    <div>
                      <p className="font-medium">{(com as any).hospitals?.name || "Hospital"}</p>
                      <p className="text-xs text-muted-foreground">Ref: {(com as any).referrals?.referral_code || "N/A"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{(com.commission_amount || 5000).toLocaleString()} UGX</span>
                      <Badge variant={com.status === "paid" ? "default" : "secondary"}>{com.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            <CardTitle className="text-base">Flutterwave Payment History</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">All completed commission payments processed via Flutterwave.</p>
        </CardHeader>
        <CardContent>
          {paidCommissions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No completed payments yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hospital</TableHead>
                    <TableHead>Referral Code</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Paid On</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paidCommissions.map((com) => (
                    <TableRow key={com.id}>
                      <TableCell className="font-medium">{(com as any).hospitals?.name || "Unknown"}</TableCell>
                      <TableCell className="text-muted-foreground">{(com as any).referrals?.referral_code || "N/A"}</TableCell>
                      <TableCell className="font-semibold">{(com.commission_amount || 5000).toLocaleString()} {com.currency}</TableCell>
                      <TableCell className="text-muted-foreground">{com.paid_at ? new Date(com.paid_at).toLocaleDateString() : "—"}</TableCell>
                      <TableCell><Badge variant="default">Paid</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-4 pt-3 border-t flex justify-between text-sm">
                <span className="text-muted-foreground">Total Transactions: {paidCommissions.length}</span>
                <span className="font-bold">Total Paid: {totalPaid.toLocaleString()} UGX</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminBilling;
