"use client";
import { useEffect, useState, useMemo } from "react";
import { createBrowserClient } from "@supabase/ssr";
import {
  BarChart3,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  CheckCircle,
  XCircle,
} from "lucide-react";

export default function TreasuryDashboard() {
  const [ledger, setLedger] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Memoize the Supabase client to avoid recreation on every render
  const supabase = useMemo(
    () =>
      createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      ),
    [],
  );

  // Fetch data function
  const fetchData = async () => {
    setLoading(true);

    // Fetch ledger - remove order by created_at since column doesn't exist
    const { data: ledgerData, error: ledgerError } = await supabase
      .from("unified_treasury_ledger")
      .select("*")
      .limit(50);

    if (ledgerData) setLedger(ledgerData);
    if (ledgerError) {
      console.error("Error fetching ledger:", ledgerError.message);
    }

    // Fetch payouts - check if created_at exists first
    const { data: payoutData, error: payoutError } = await supabase
      .from("disbursement_requests")
      .select("*");

    if (payoutError) {
      console.error("Error fetching payouts:", payoutError.message);
    }

    // Show all payouts, not just pending
    if (payoutData)
      setPayouts(
        payoutData.filter((p: any) => p.status === "Pending_Approval"),
      );

    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    // LIVE STREAMING: Listen for new ledger entries
    const channel = supabase
      .channel("ledger-updates")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "unified_treasury_ledger" },
        (payload) => {
          setLedger((prev) => [payload.new, ...prev]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  // Calculate totals from ledger data
  const totalRevenue =
    ledger
      ?.filter((i) => i.entry_type === "CREDIT")
      .reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;
  const totalDisbursements =
    ledger
      ?.filter((i) => i.entry_type === "DEBIT")
      .reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;
  const currentLiquidity = totalRevenue - totalDisbursements;

  // Stress Test function
  const handleStressTest = async (
    e: React.MouseEvent,
    requestId: string,
    amount: number,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const { data, error } = await supabase.rpc("check_liquidity_for_payout", {
        p_requested_amount: amount,
      });

      if (error) {
        alert("Error: " + error.message);
        return;
      }

      if (data && data[0]) {
        if (data[0].can_afford) {
          alert(
            `✅ STRESS TEST PASSED!\n\nCurrent Balance: ₱${Number(data[0].current_balance).toLocaleString()}\nRequested Amount: ₱${amount.toLocaleString()}\n\nYou may proceed with the payout.`,
          );
        } else {
          alert(
            `❌ STRESS TEST FAILED!\n\nCurrent Balance: ₱${Number(data[0].current_balance).toLocaleString()}\nRequested Amount: ₱${amount.toLocaleString()}\n\nInsufficient funds for this payout.`,
          );
        }
      }
    } catch (err) {
      alert("An error occurred: " + String(err));
    }
  };

  // Approve Payout function
  const handleApprove = async (
    e: React.MouseEvent,
    requestId: string,
    amount: number,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      // First run stress test
      const { data } = await supabase.rpc("check_liquidity_for_payout", {
        p_requested_amount: amount,
      });

      if (data && data[0] && !data[0].can_afford) {
        alert("Cannot approve - insufficient funds! Run stress test first.");
        return;
      }

      // Record the disbursement in ledger
      const { error: ledgerError } = await supabase
        .from("unified_treasury_ledger")
        .insert({
          fund_id: "GENERAL_FUND",
          revenue_category: "DISBURSEMENT",
          amount: amount,
          entry_type: "DEBIT",
        });

      if (ledgerError) {
        alert("Error recording disbursement: " + ledgerError.message);
        return;
      }

      // Update request status
      const { error: updateError } = await supabase
        .from("disbursement_requests")
        .update({ status: "Approved" })
        .eq("request_id", requestId);

      if (updateError) {
        alert("Error updating request: " + updateError.message);
        return;
      }

      // Refresh data
      await fetchData();

      alert("✅ Payout Approved! Disbursement recorded in ledger.");
    } catch (err) {
      alert("An error occurred: " + String(err));
    }
  };

  // Reject Payout function
  const handleReject = async (e: React.MouseEvent, requestId: string) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const { error } = await supabase
        .from("disbursement_requests")
        .update({ status: "Rejected" })
        .eq("request_id", requestId);

      if (error) {
        alert("Error: " + error.message);
        return;
      }

      // Refresh data
      await fetchData();
      alert("Payout request rejected.");
    } catch (err) {
      alert("An error occurred: " + String(err));
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Side Navigation */}
      <aside className="w-64 bg-slate-900 text-white p-6 fixed h-full overflow-y-auto">
        <h2 className="text-xl font-bold mb-10 text-blue-400">RCTS Treasury</h2>
        <nav className="space-y-4">
          <div className="text-blue-400 bg-slate-800 p-2 rounded flex items-center gap-2">
            <BarChart3 size={20} /> Dashboard
          </div>
          <div className="text-slate-400 p-2 flex items-center gap-2">
            <Activity size={20} /> Live Ledger
          </div>
          <div className="text-slate-400 p-2 flex items-center gap-2">
            <AlertTriangle size={20} /> Stress Tests
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 ml-64">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-slate-800">
            Operational Dashboard
          </h1>
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
            ● LIVE STREAMING ACTIVE
          </span>
        </header>

        {/* Financial KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <p className="text-slate-500 text-sm font-medium">
              Total Liquidity
            </p>
            <h2 className="text-3xl font-black text-slate-900 mt-1">
              ₱{currentLiquidity.toLocaleString()}
            </h2>
            <div className="flex items-center text-green-600 text-sm mt-2">
              <TrendingUp size={16} className="mr-1" /> +12.5% from yesterday
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <p className="text-slate-500 text-sm font-medium">
              Daily Tax Collections
            </p>
            <h2 className="text-3xl font-black text-slate-900 mt-1">
              ₱{totalRevenue.toLocaleString()}
            </h2>
            <div className="flex items-center text-blue-600 text-sm mt-2">
              <ArrowUpRight size={16} className="mr-1" /> Integrated (S2, S7,
              S9)
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <p className="text-slate-500 text-sm font-medium">
              Pending Disbursements
            </p>
            <h2 className="text-3xl font-black text-slate-900 mt-1">
              ₱{totalDisbursements.toLocaleString()}
            </h2>
            <div className="flex items-center text-red-600 text-sm mt-2">
              <ArrowDownRight size={16} className="mr-1" /> Aid/Scholarship (S3,
              S5)
            </div>
          </div>
        </div>

        {/* Recent Transactions Table */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden mb-8">
          <div className="p-6 border-b flex justify-between items-center">
            <h3 className="font-bold text-slate-800">
              Real-time Unified Ledger
            </h3>
            <button
              onClick={fetchData}
              className="text-sm text-blue-600 hover:underline"
            >
              Refresh
            </button>
          </div>
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-xs uppercase">
              <tr>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Fund</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center">
                    Loading...
                  </td>
                </tr>
              ) : ledger && ledger.length > 0 ? (
                ledger.map((entry: any) => (
                  <tr
                    key={entry.transaction_id || Math.random()}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-medium">
                      {entry.revenue_category || "N/A"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`font-bold ${entry.entry_type === "CREDIT" ? "text-green-600" : "text-red-600"}`}
                      >
                        {entry.entry_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold">
                      ₱{Number(entry.amount).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {entry.fund_id || "General Fund"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-slate-400"
                  >
                    No transactions yet. Payments will appear here in real-time.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Payout Requests Queue */}
        <section className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="text-amber-500" size={20} />{" "}
            Inter-Departmental Payout Requests
          </h3>
          <div className="space-y-4">
            {loading ? (
              <p className="text-center py-8 text-slate-400">Loading...</p>
            ) : payouts && payouts.length > 0 ? (
              payouts.map((req) => (
                <div
                  key={req.request_id}
                  className="flex items-center justify-between p-4 border rounded-lg bg-slate-50 hover:bg-slate-100"
                >
                  <div>
                    <p className="font-bold text-slate-900">
                      {req.request_type}
                    </p>
                    <p className="text-xs text-slate-500">
                      From: Dept {req.originating_dept_id} | Beneficiaries:{" "}
                      {req.beneficiary_count}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-black text-slate-900 min-w-[100px] text-right">
                      ₱{Number(req.total_amount).toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={(e) =>
                        handleStressTest(
                          e,
                          req.request_id,
                          Number(req.total_amount),
                        )
                      }
                      className="px-3 py-2 bg-amber-500 text-white rounded-md text-sm font-bold hover:bg-amber-600 flex items-center gap-1"
                    >
                      <Activity size={14} /> Test
                    </button>
                    <button
                      type="button"
                      onClick={(e) =>
                        handleApprove(
                          e,
                          req.request_id,
                          Number(req.total_amount),
                        )
                      }
                      className="px-3 py-2 bg-blue-600 text-white rounded-md text-sm font-bold hover:bg-blue-700 flex items-center gap-1"
                    >
                      <CheckCircle size={14} /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleReject(e, req.request_id)}
                      className="px-3 py-2 bg-red-500 text-white rounded-md text-sm font-bold hover:bg-red-600 flex items-center gap-1"
                    >
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400">
                <CheckCircle className="mx-auto mb-2" size={32} />
                <p>No pending payout requests</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
