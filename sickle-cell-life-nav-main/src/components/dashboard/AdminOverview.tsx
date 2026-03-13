import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Users, Building2, FileText, TrendingUp } from "lucide-react";

const AdminOverview = () => {
  const [stats, setStats] = useState({ users: 0, hospitals: 0, referrals: 0, conversionRate: 0 });

  useEffect(() => {
    const fetch = async () => {
      const [usersRes, hosRes, refRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact" }),
        supabase.from("hospitals").select("id", { count: "exact" }),
        supabase.from("referrals").select("status"),
      ]);
      const refs = refRes.data || [];
      const completed = refs.filter((r) => r.status === "consultation_completed").length;
      setStats({
        users: usersRes.count || 0,
        hospitals: hosRes.count || 0,
        referrals: refs.length,
        conversionRate: refs.length ? Math.round((completed / refs.length) * 100) : 0,
      });
    };
    fetch();
  }, []);

  const cards = [
    { label: "Total Users", value: stats.users, icon: Users },
    { label: "Hospitals", value: stats.hospitals, icon: Building2 },
    { label: "Total Referrals", value: stats.referrals, icon: FileText },
    { label: "Conversion Rate", value: `${stats.conversionRate}%`, icon: TrendingUp },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Platform Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-card rounded-xl border p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <c.icon className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">{c.label}</span>
            </div>
            <p className="text-3xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminOverview;
