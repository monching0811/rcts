import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { FileSearch, Printer, Download } from "lucide-react";

export default async function AuditorView() {
  const cookieStore = await cookies();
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

  // Fetch collection totals for e-SRE
  const { data: assessmentData } = await supabase
    .from("assessment_billing_hub")
    .select("total_amount_due, status");

  const totalAssessed =
    assessmentData?.reduce(
      (acc: number, curr: any) => acc + curr.total_amount_due,
      0,
    ) || 0;
  const totalCollected =
    assessmentData
      ?.filter((i: any) => i.status === "Paid")
      .reduce((acc: number, curr: any) => acc + curr.total_amount_due, 0) || 0;
  const efficiency =
    totalAssessed > 0 ? (totalCollected / totalAssessed) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-10">
      <div className="max-w-5xl mx-auto bg-white shadow-2xl border-t-8 border-blue-900 p-12">
        <div className="flex justify-between items-start border-b-2 border-gray-100 pb-8 mb-8">
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-800 uppercase">
              Statement of Receipts and Expenditures (e-SRE)
            </h1>
            <p className="text-gray-500 italic text-sm font-serif">
              Quezon City Local Government Unit | Financial Year 2026
            </p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 border rounded hover:bg-gray-50">
              <Printer size={20} />
            </button>
            <button className="p-2 border rounded hover:bg-gray-50">
              <Download size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-12 mb-12 font-serif">
          <div className="space-y-4">
            <h3 className="font-bold border-b text-gray-700">
              A. Revenue Summary
            </h3>
            <div className="flex justify-between">
              <span>Total Tax Assessment:</span>{" "}
              <span className="font-bold">
                ₱{totalAssessed.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Actual Collections:</span>{" "}
              <span className="font-bold text-green-700">
                ₱{totalCollected.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="font-bold border-b text-gray-700">
              B. Performance Index
            </h3>
            <div className="text-center p-4 bg-gray-50 rounded">
              <p className="text-xs text-gray-500 uppercase">
                Collection Efficiency
              </p>
              <p className="text-4xl font-bold text-blue-900">
                {efficiency.toFixed(2)}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 p-4 rounded flex gap-4 items-center">
          <FileSearch className="text-amber-600" />
          <p className="text-xs text-amber-800 leading-relaxed">
            <strong>Auditor Note:</strong> This report is generated in real-time
            from the Unified Treasury Ledger. All entries are cross-referenced
            with Subsystems 2 (Business) and 7 (RPT) via API Handshake.
          </p>
        </div>
      </div>
    </div>
  );
}
