const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function testAuth() {
  console.log("🔐 Testing Authentication...\n");

  try {
    // Test 1: Try to sign in with the test credentials
    console.log("1️⃣  Attempting to sign in as citizen.test@qc-gov.ph...");
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email: "citizen.test@qc-gov.ph",
        password: "Password123!",
      });

    if (authError) {
      console.log("❌ Auth Error:", authError.message);
      console.log("Error Code:", authError.code);
    } else {
      console.log("✅ Authentication successful!");
      console.log("User ID:", authData.user?.id);
      console.log("Email:", authData.user?.email);
      console.log("Role:", authData.user?.user_metadata?.role);

      // Now test if we can query with this authenticated user
      console.log("\n2️⃣  Testing data access with authenticated user...");
      const userEmail = authData.user?.email;

      const { data: profile, error: profileError } = await supabase
        .from("qcitizen_master_registry")
        .select("qcitizen_id, full_name")
        .eq("email", userEmail)
        .single();

      if (profileError) {
        console.log("❌ Profile Lookup Error:", profileError.message);
      } else {
        console.log("✅ Profile found:", profile);

        // Test RPC
        console.log("\n3️⃣  Testing RPC with authenticated session...");
        const { data: bills, error: billsError } = await supabase.rpc(
          "get_citizen_consolidated_bills",
          { target_qcitizen_id: profile.qcitizen_id },
        );

        if (billsError) {
          console.log("❌ RPC Error:", billsError.message);
        } else {
          console.log("✅ Bills retrieved:", bills);
        }
      }
    }
  } catch (error) {
    console.error("💥 Fatal Error:", error);
  }
}

testAuth();
