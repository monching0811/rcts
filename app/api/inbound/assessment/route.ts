import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// We use standard supabase client for Server-to-Server API calls
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { qcitizen_id, originating_dept_id, asset_id, amount } = body;

    // 1. Validate the incoming payload
    if (!qcitizen_id || !originating_dept_id || !amount) {
      return NextResponse.json(
        { error: "Missing required fields in payload." },
        { status: 400 },
      );
    }

    // 2. Insert directly into our Assessment & Billing Hub
    const { data, error } = await supabase
      .from("assessment_billing_hub")
      .insert([
        {
          qcitizen_id: qcitizen_id,
          originating_dept_id: originating_dept_id,
          asset_id: asset_id || "GENERAL-FEE",
          base_tax_amount: amount,
          total_amount_due: amount,
          status: "Pending",
        },
      ])
      .select();

    if (error) throw error;

    // 3. Send Success Signal back to the other department
    return NextResponse.json(
      {
        status: "success",
        message: "Assessment successfully logged in RCTS Billing Hub.",
        bill_reference: data[0].bill_reference_no,
      },
      { status: 201 },
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
