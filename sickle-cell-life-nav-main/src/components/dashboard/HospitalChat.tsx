import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Send, Loader2, MessageCircle, ArrowLeft } from "lucide-react";

const HospitalChat = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const fetchAppointments = async () => {
      const { data: hospital } = await supabase
        .from("hospitals")
        .select("id")
        .eq("submitted_by", user.id)
        .maybeSingle();

      if (!hospital) { setLoading(false); return; }

      const { data: appts } = await supabase
        .from("appointments")
        .select("*")
        .eq("hospital_id", hospital.id)
        .order("created_at", { ascending: false });

      if (appts && appts.length > 0) {
        const patientIds = [...new Set(appts.map((a) => a.patient_id))];
        const { data: profiles } = await supabase
          .from("profiles")
          .select("user_id, full_name, email")
          .in("user_id", patientIds);

        const profileMap = new Map((profiles || []).map((p) => [p.user_id, p]));
        const enriched = appts.map((a) => ({ ...a, patient_profile: profileMap.get(a.patient_id) || null }));
        setAppointments(enriched);
      }

      setLoading(false);
    };
    fetchAppointments();
  }, [user]);

  // Load messages when an appointment is selected
  useEffect(() => {
    if (!selected) return;
    setChatLoading(true);

    const fetchMessages = async () => {
      const { data } = await supabase
        .from("counseling_messages")
        .select("*")
        .eq("appointment_id", selected.id)
        .order("created_at", { ascending: true });
      setMessages(data || []);
      setChatLoading(false);
    };
    fetchMessages();

    const channel = supabase
      .channel(`hospital-chat-${selected.id}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "counseling_messages",
        filter: `appointment_id=eq.${selected.id}`,
      }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selected]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !selected) return;
    setSending(true);
    await supabase.from("counseling_messages").insert({
      appointment_id: selected.id,
      sender_id: user.id,
      content: newMessage.trim(),
    });
    setNewMessage("");
    setSending(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;
  }

  // Chat view
  if (selected) {
    const patientName = selected.patient_profile?.full_name || selected.patient_profile?.email || "Patient";
    return (
      <div>
        <Button variant="ghost" size="sm" className="mb-4 gap-1" onClick={() => { setSelected(null); setMessages([]); }}>
          <ArrowLeft className="w-4 h-4" /> Back to conversations
        </Button>
        <Card className="flex flex-col h-[500px]">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-base flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Chat with {patientName}
              <Badge variant="outline" className="ml-auto capitalize">{selected.status}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
            ) : messages.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No messages yet. Send one to start the conversation.</p>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender_id === user?.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${isMe ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
                      <p>{msg.content}</p>
                      <p className={`text-[10px] mt-1 ${isMe ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </CardContent>
          <form onSubmit={handleSend} className="p-3 border-t flex gap-2">
            <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message..." disabled={sending} />
            <Button type="submit" size="icon" disabled={sending || !newMessage.trim()}>
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  // Appointment list
  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">Patient Messages</h2>
      <p className="text-muted-foreground text-sm mb-6">Select an appointment to view and respond to patient messages.</p>

      {appointments.length === 0 ? (
        <Card><CardContent className="pt-6 text-center text-sm text-muted-foreground">No appointments with patients yet.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <Card key={appt.id} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setSelected(appt)}>
              <CardContent className="pt-4 pb-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{appt.patient_profile?.full_name || appt.patient_profile?.email || "Patient"}</p>
                  <p className="text-xs text-muted-foreground">
                    {appt.scheduled_date ? new Date(appt.scheduled_date).toLocaleDateString() : "No date"} · <span className="capitalize">{appt.status}</span>
                  </p>
                </div>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5" /> Reply
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default HospitalChat;
