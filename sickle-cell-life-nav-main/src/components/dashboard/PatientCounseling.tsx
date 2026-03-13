import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Shield, CheckCircle, CreditCard, Smartphone, Loader2,
  CalendarDays, MessageCircle, Hospital, ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import CounselingBooking from "./CounselingBooking";
import CounselingChat from "./CounselingChat";
import PatientNewReferral from "./PatientNewReferral";

const PatientCounseling = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const [subRes, apptRes] = await Promise.all([
        supabase
          .from("counseling_subscriptions")
          .select("*")
          .eq("user_id", user.id)
          .eq("status", "active")
          .maybeSingle(),
        supabase
          .from("appointments")
          .select("*, hospitals(name, city)")
          .eq("patient_id", user.id)
          .order("created_at", { ascending: false }),
      ]);
      setSubscription(subRes.data);
      setAppointments(apptRes.data || []);
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const handlePayment = async (method: string) => {
    if (!user) return;
    setPaying(true);
    try {
      const { data, error } = await supabase
        .from("counseling_subscriptions")
        .insert({
          user_id: user.id,
          payment_method: method,
          status: "active",
          activated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      setSubscription(data);
      toast({
        title: "Access Activated!",
        description: "You now have lifetime access to counseling services.",
      });
    } catch (err: any) {
      toast({
        title: "Payment Failed",
        description: err.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // --- PAID: Show Counseling Hub ---
  if (subscription) {
    // If a chat is open
    if (selectedAppointment) {
      return (
        <div>
          <Button variant="ghost" size="sm" className="mb-4 gap-1" onClick={() => setSelectedAppointment(null)}>
            <ArrowLeft className="w-4 h-4" /> Back to Counseling
          </Button>
          <CounselingChat
            appointmentId={selectedAppointment.id}
            hospitalName={selectedAppointment.hospitals?.name || "Hospital"}
          />
        </div>
      );
    }

    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold mb-1">Counseling Services</h2>
            <p className="text-muted-foreground text-sm">Your lifetime access is active.</p>
          </div>
          <Badge className="bg-primary text-primary-foreground">Active</Badge>
        </div>

        <Tabs defaultValue="book" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="book" className="gap-1.5">
              <CalendarDays className="w-4 h-4" /> Book
            </TabsTrigger>
            <TabsTrigger value="referral" className="gap-1.5">
              <Hospital className="w-4 h-4" /> Referral
            </TabsTrigger>
            <TabsTrigger value="chat" className="gap-1.5">
              <MessageCircle className="w-4 h-4" /> Chat
            </TabsTrigger>
          </TabsList>

          <TabsContent value="book">
            <CounselingBooking />
          </TabsContent>

          <TabsContent value="referral">
            <PatientNewReferral onComplete={() => {}} />
          </TabsContent>

          <TabsContent value="chat">
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Your Appointments</h3>
              <p className="text-sm text-muted-foreground">
                Select an appointment to chat with the hospital counselor.
              </p>
              {appointments.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-sm text-muted-foreground">
                    No appointments yet. Book one first to start chatting.
                  </CardContent>
                </Card>
              ) : (
                appointments.map((appt) => (
                  <Card
                    key={appt.id}
                    className="cursor-pointer hover:border-primary/50 transition-colors"
                    onClick={() => setSelectedAppointment(appt)}
                  >
                    <CardContent className="pt-4 pb-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{appt.hospitals?.name || "Hospital"}</p>
                        <p className="text-xs text-muted-foreground">
                          {appt.scheduled_date
                            ? new Date(appt.scheduled_date).toLocaleDateString()
                            : "No date set"}
                          {" · "}
                          <span className="capitalize">{appt.status}</span>
                        </p>
                      </div>
                      <Button variant="outline" size="sm" className="gap-1.5">
                        <MessageCircle className="w-3.5 h-3.5" /> Chat
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // --- UNPAID: Show Payment Options ---
  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">Counseling Access</h2>
      <p className="text-muted-foreground text-sm mb-6">
        Subscribe to unlock lifetime access to counseling services.
      </p>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Lifetime Counseling Access</CardTitle>
              <CardDescription>One-time payment — access forever</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 mb-4">
            <p className="text-4xl font-bold">10,000 <span className="text-lg font-normal text-muted-foreground">UGX</span></p>
            <p className="text-sm text-muted-foreground mt-1">One-time payment</p>
          </div>

          <div className="space-y-2 mb-6 text-sm">
            <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Unlimited counseling referrals</p>
            <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Book appointments with verified counselors</p>
            <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> In-app chat with hospital counselors</p>
            <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Consultation notes & follow-up care</p>
            <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Lifetime access — no recurring fees</p>
          </div>

          <div className="space-y-3">
            <Button className="w-full gap-2" size="lg" disabled={paying} onClick={() => handlePayment("mobile_money")}>
              {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Smartphone className="w-4 h-4" />}
              Pay with Mobile Money (MTN/Airtel)
            </Button>
            <Button variant="outline" className="w-full gap-2" size="lg" disabled={paying} onClick={() => handlePayment("card")}>
              {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
              Pay with Card
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientCounseling;
