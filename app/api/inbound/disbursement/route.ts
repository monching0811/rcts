import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { dept_id, request_type, total_amount, beneficiary_count } = body;

    const { data, error } = await supabase
      .from("disbursement_requests")
      .insert([
        {
          originating_dept_id: dept_id,
          request_type: request_type,
          total_amount: total_amount,
          beneficiary_count: beneficiary_count,
          status: "Pending_Approval",
        },
      ])
      .select();

    if (error) throw error;

    return NextResponse.json(
      {
        status: "received",
        message: "Payout request queued for Treasurer Stress Test & Approval.",
        request_id: data[0].request_id,
      },
      { status: 201 },
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
