const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function debugRPC() {
  console.log("🔍 Debugging RPC Function...\n");

  try {
    // Get the citizen ID
    const { data: citizenData } = await supabase
      .from("qcitizen_master_registry")
      .select("qcitizen_id")
      .eq("email", "testcitizen@qc.local")
      .single();

    const qcitizen_id = citizenData?.qcitizen_id;
    console.log("Citizen ID:", qcitizen_id);

    // Try raw query to see what bills exist
    console.log("\n📊 Direct query to assessment_billing_hub:\n");
    const { data: directBills, error: directError } = await supabase
      .from("assessment_billing_hub")
      .select("*")
      .eq("qcitizen_id", qcitizen_id);

    if (directError) {
      console.log("Error:", directError.message);
    } else {
      console.log("Bills found:", directBills);
      if (directBills.length > 0) {
        console.log("\n📝 Bill columns:", Object.keys(directBills[0]));
      }
    }

    // Try the RPC with better error handling
    console.log("\n🔧 Attempting RPC function...\n");
    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "get_citizen_consolidated_bills",
      { target_qcitizen_id: qcitizen_id },
    );

    if (rpcError) {
      console.log("❌ RPC Error:", rpcError);
      console.log("Error Code:", rpcError.code);
      console.log("Error Message:", rpcError.message);
    } else {
      console.log("✅ RPC Success:", rpcResult);
    }
  } catch (error) {
    console.error("Fatal Error:", error);
  }
}

debugRPC();
