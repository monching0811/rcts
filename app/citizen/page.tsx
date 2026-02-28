import { cookies } from "next/headers";
import { Wallet, Clock, CheckCircle } from "lucide-react";
import PaymentButton from "@/components/PaymentButton";
import { createServerClient } from "@supabase/ssr";

export default async function CitizenPortal() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_session")?.value;

  let bills: any[] = [];
  let userName = "Citizen";

  if (userId) {
    // Get user name from cookie
    userName = cookieStore.get("user_name")?.value || "Citizen";

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore
              .getAll()
              .map(({ name, value }) => ({ name, value }));
          },
          setAll() {},
        },
      },
    );

    // Fetch ALL bills (both pending and paid) - show payment history
    const { data: billsData, error: billsError } = await supabase
      .from("assessment_billing_hub")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

    if (billsError) {
      console.error("Error fetching bills:", billsError.message);
    }
    bills = billsData || [];
  }

  const pendingBills = bills.filter((b: any) => b.status === "Pending");
  const paidBills = bills.filter((b: any) => b.status === "Paid");

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Top Navigation */}
      <nav className="bg-white border-b px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg text-white font-bold">
            QC
          </div>
          <span className="font-bold text-xl text-slate-800">QCitizen Pay</span>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
          <span>{userName}</span>
          <div className="h-8 w-8 bg-slate-200 rounded-full"></div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto py-10 px-4">
        <header className="mb-10">
          <h1 className="text-3xl font-extrabold text-slate-900">
            Consolidated Billing Hub
          </h1>
          <p className="text-slate-500 mt-2">
            View and pay all your local government obligations in one click.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Bills List */}
          <div className="md:col-span-2 space-y-6">
            {/* Pending Bills Section */}
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Clock size={20} className="text-amber-600" /> Pending Payments
              </h2>
              {pendingBills.length > 0 ? (
                <div className="space-y-4">
                  {pendingBills.map((bill: any) => (
                    <div
                      key={bill.bill_reference_no}
                      className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-1 rounded">
                            {bill.originating_dept_id === 2
                              ? "Business Permits"
                              : bill.originating_dept_id === 7
                                ? "Real Property Tax"
                                : "Other"}
                          </span>
                          <h3 className="text-lg font-bold mt-2 text-slate-800">
                            Asset Ref: {bill.asset_id}
                          </h3>
                          <p className="text-sm text-slate-400 font-mono mt-1">
                            ID: {bill.bill_reference_no?.slice(0, 13)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-black text-slate-900">
                            ₱{Number(bill.total_amount_due).toLocaleString()}
                          </p>
                          <p className="text-xs text-amber-600 font-medium flex items-center justify-end gap-1 mt-1">
                            <Clock size={12} /> Due for Payment
                          </p>
                        </div>
                      </div>
                      <PaymentButton
                        billId={bill.bill_reference_no}
                        amount={bill.total_amount_due}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border-dashed border-2 rounded-xl p-8 text-center mb-6">
                  <CheckCircle
                    className="mx-auto text-green-500 mb-2"
                    size={32}
                  />
                  <p className="text-slate-500">No pending payments</p>
                </div>
              )}
            </div>

            {/* Payment History Section */}
            {paidBills.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <CheckCircle size={20} className="text-green-600" /> Payment
                  History
                </h2>
                <div className="space-y-3">
                  {paidBills.map((bill: any) => (
                    <div
                      key={bill.bill_reference_no}
                      className="bg-green-50 border border-green-200 rounded-xl p-4 flex justify-between items-center"
                    >
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-green-600 bg-green-100 px-2 py-1 rounded">
                          {bill.originating_dept_id === 2
                            ? "Business Permits"
                            : bill.originating_dept_id === 7
                              ? "Real Property Tax"
                              : "Other"}
                        </span>
                        <p className="text-sm text-slate-600 mt-1">
                          Asset: {bill.asset_id}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-700">
                          ₱{Number(bill.total_amount_due).toLocaleString()}
                        </p>
                        <p className="text-xs text-green-600">✓ Paid</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Quick Stats */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-700 to-blue-900 p-6 rounded-2xl text-white shadow-xl">
              <h4 className="text-blue-100 text-sm font-semibold mb-1">
                Total Outstanding
              </h4>
              <p className="text-3xl font-black">
                ₱
                {pendingBills
                  .reduce(
                    (acc: number, curr: any) =>
                      acc + Number(curr.total_amount_due),
                    0,
                  )
                  .toLocaleString()}
              </p>
              <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-2">
                <Wallet className="opacity-70" />
                <span className="text-sm opacity-80">
                  Linked Wallet: QC-Pay 2.0
                </span>
              </div>
            </div>

            <div className="bg-white border rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-slate-800 mb-3">Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Pending Bills</span>
                  <span className="font-bold text-amber-600">
                    {pendingBills.length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Paid Bills</span>
                  <span className="font-bold text-green-600">
                    {paidBills.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white border rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-slate-800 mb-3">
                System Integration Log
              </h4>
              <div className="space-y-3">
                <div className="flex gap-3 items-start">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-green-500"></div>
                  <p className="text-xs text-slate-500">
                    Connected to <span className="font-bold">Subsystem 7</span>{" "}
                    (Zoning GIS)
                  </p>
                </div>
                <div className="flex gap-3 items-start">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-green-500"></div>
                  <p className="text-xs text-slate-500">
                    Connected to <span className="font-bold">Subsystem 1</span>{" "}
                    (QCitizen Registry)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
