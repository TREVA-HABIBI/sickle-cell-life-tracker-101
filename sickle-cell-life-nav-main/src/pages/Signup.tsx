import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Heart, Loader2, ShieldPlus } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);

    const { data: signUpData, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setLoading(false);
      toast.error(error.message);
      return;
    }

    // If user provided an invite code, try to redeem it after signup
    if (inviteCode.trim() && signUpData.user) {
      const { data: redeemed, error: redeemError } = await supabase.rpc(
        "redeem_admin_invitation",
        { invite_code: inviteCode.trim() }
      );
      if (redeemError || !redeemed) {
        toast.warning("Account created but invite code was invalid or expired. You can try again after logging in.");
      } else {
        toast.success("Account created with admin access! Check your email to confirm.");
        setLoading(false);
        navigate("/login");
        return;
      }
    }

    setLoading(false);
    toast.success("Account created! Check your email to confirm.");
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mx-auto mb-4">
              <Heart className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold">Create Account</h1>
            <p className="text-muted-foreground text-sm mt-1">Join the Sickle Cell Life Tracker</p>
          </div>
          <form onSubmit={handleSignup} className="bg-card rounded-xl border p-6 space-y-4 shadow-[var(--card-shadow)]">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Jane Doe" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
            </div>

            <Collapsible open={showInvite} onOpenChange={setShowInvite}>
              <CollapsibleTrigger asChild>
                <Button type="button" variant="ghost" size="sm" className="gap-1.5 text-muted-foreground w-full">
                  <ShieldPlus className="w-3.5 h-3.5" />
                  {showInvite ? "Hide invite code" : "Have an admin invite code?"}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-2">
                <div>
                  <Label htmlFor="invite">Admin Invite Code</Label>
                  <Input
                    id="invite"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="ADM-XXXX-XXXX"
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Enter the code provided by an existing administrator
                  </p>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Create Account
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Signup;
