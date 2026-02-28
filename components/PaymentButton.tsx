"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2 } from "lucide-react";

export default function PaymentButton({
  billId,
  amount,
}: {
  billId: string;
  amount: number;
}) {
  const [loading, setLoading] = useState(false);
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
  const router = useRouter();

  const handlePayment = async () => {
    setLoading(true);

    try {
      // Call the PostgreSQL function we created in Phase 3
      const { error } = await supabase.rpc("process_payment_settlement", {
        target_bill_no: billId,
        p_payment_channel: "QC-PAY_INTERNAL",
        p_external_ref: `REF-${Math.floor(Math.random() * 1000000)}`,
      });

      if (error) {
        alert("Payment Failed: " + error.message);
        setLoading(false);
        return;
      }

      // Wait a moment for the database to process the transaction
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Refresh to get the latest data from the server
      router.refresh();

      alert("Payment Successful! Your e-OR is being generated.");
    } catch (err) {
      alert("Payment Error: " + String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="w-full mt-6 bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="animate-spin" />
      ) : (
        <CreditCard size={18} />
      )}
      {loading ? "Processing..." : `Pay ₱${amount.toLocaleString()}`}
    </button>
  );
}
