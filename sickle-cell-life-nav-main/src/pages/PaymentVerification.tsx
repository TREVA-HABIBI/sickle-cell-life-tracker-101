import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

const PaymentVerification = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");
  const [details, setDetails] = useState<{ amount?: number; tx_ref?: string }>({});

  useEffect(() => {
    const verifyPayment = async () => {
      const txRef = searchParams.get("tx_ref");
      const flwStatus = searchParams.get("status");
      const transactionId = searchParams.get("transaction_id");

      if (!txRef || flwStatus !== "successful" || !transactionId) {
        setStatus("failed");
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke("verify-payment", {
          body: { transaction_id: transactionId, tx_ref: txRef },
        });

        if (error || data?.error) {
          setStatus("failed");
          return;
        }

        setDetails({ amount: data?.amount, tx_ref: txRef });
        setStatus("success");
      } catch {
        setStatus("failed");
      }
    };

    verifyPayment();
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {status === "loading" && <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />}
          {status === "success" && <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />}
          {status === "failed" && <XCircle className="h-12 w-12 text-destructive mx-auto" />}
          <CardTitle className="mt-4">
            {status === "loading" && "Verifying Payment..."}
            {status === "success" && "Payment Successful!"}
            {status === "failed" && "Payment Failed"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          {status === "success" && (
            <>
              {details.amount && (
                <p className="text-lg font-semibold">{details.amount.toLocaleString()} UGX</p>
              )}
              {details.tx_ref && (
                <p className="text-sm text-muted-foreground">Ref: {details.tx_ref}</p>
              )}
              <p className="text-sm text-muted-foreground">Your commissions have been marked as paid.</p>
            </>
          )}
          {status === "failed" && (
            <p className="text-sm text-muted-foreground">
              The payment could not be verified. Please contact support if you were charged.
            </p>
          )}
          {status !== "loading" && (
            <Button onClick={() => navigate("/hospital")} className="w-full">
              Back to Dashboard
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentVerification;
