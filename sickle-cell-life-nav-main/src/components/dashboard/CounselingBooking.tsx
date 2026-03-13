import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Loader2, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const CounselingBooking = () => {
  const { user } = useAuth();
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [hospitalId, setHospitalId] = useState("");
  const [date, setDate] = useState<Date | undefined>();
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    supabase
      .from("hospitals")
      .select("id, name, city")
      .eq("is_verified", true)
      .eq("is_active", true)
      .then(({ data }) => setHospitals(data || []));
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !hospitalId || !date) return;
    setLoading(true);

    const { error } = await supabase.from("appointments").insert({
      patient_id: user.id,
      hospital_id: hospitalId,
      scheduled_date: date.toISOString(),
      status: "pending",
    });

    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setBooked(true);
      toast.success("Appointment booked successfully!");
    }
  };

  if (booked) {
    return (
      <Card className="max-w-md">
        <CardContent className="pt-6 text-center">
          <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-4" />
          <h3 className="text-lg font-bold mb-2">Appointment Booked!</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Your appointment is scheduled for {date && format(date, "PPP")}. The hospital will confirm shortly.
          </p>
          <Button onClick={() => { setBooked(false); setHospitalId(""); setDate(undefined); }}>
            Book Another
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Book an Appointment</CardTitle>
        <CardDescription>Select a hospital and preferred date for your counseling session.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <Label>Select Hospital</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={hospitalId}
              onChange={(e) => setHospitalId(e.target.value)}
              required
            >
              <option value="">Choose a hospital...</option>
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>{h.name}{h.city ? ` — ${h.city}` : ""}</option>
              ))}
            </select>
          </div>

          <div>
            <Label>Preferred Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(d) => d < new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <Button type="submit" className="w-full" disabled={loading || !hospitalId || !date}>
            {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Book Appointment
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CounselingBooking;
