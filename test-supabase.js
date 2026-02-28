const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function testConnection() {
  console.log("🔍 Testing Supabase Connection...\n");

  try {
    // Test 1: Check if qcitizen_master_registry table exists and is accessible
    console.log("1️⃣  Testing qcitizen_master_registry table access...");
    const { data: registryData, error: registryError } = await supabase
      .from("qcitizen_master_registry")
      .select("*")
      .limit(1);

    if (registryError) {
      console.log("❌ Registry Error:", registryError.message);
    } else {
      console.log(
        "✅ Registry table accessible. Rows found:",
        registryData.length,
      );
    }

    // Test 2: Check test citizen user we just created
    console.log("\n2️⃣  Checking test citizen user...");
    const { data: citizenData, error: citizenError } = await supabase
      .from("qcitizen_master_registry")
      .select("*")
      .eq("email", "testcitizen@qc.local");

    if (citizenError) {
      console.log("❌ Citizen Lookup Error:", citizenError.message);
    } else {
      console.log("✅ Test citizen found:", citizenData);
    }

    // Test 3: Check if RPC function exists
    console.log("\n3️⃣  Testing RPC function get_citizen_consolidated_bills...");
    if (citizenData && citizenData.length > 0) {
      const qcitizen_id = citizenData[0].qcitizen_id;
      const { data: billsData, error: billsError } = await supabase.rpc(
        "get_citizen_consolidated_bills",
        { target_qcitizen_id: qcitizen_id },
      );

      if (billsError) {
        console.log("❌ RPC Error:", billsError.message);
      } else {
        console.log("✅ RPC function works. Bills found:", billsData.length);
        console.log("Bills data:", billsData);
      }
    }

    // Test 4: Check table schema
    console.log("\n4️⃣  Checking assessment_billing_hub table...");
    const { data: billsTableData, error: billsTableError } = await supabase
      .from("assessment_billing_hub")
      .select("*")
      .limit(1);

    if (billsTableError) {
      console.log("❌ Billing table error:", billsTableError.message);
    } else {
      console.log(
        "✅ Billing table accessible. Rows found:",
        billsTableData.length,
      );
    }
  } catch (error) {
    console.error("💥 Fatal Error:", error);
  }
}

testConnection();
