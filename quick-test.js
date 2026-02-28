const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

(async () => {
  console.log("🔐 Testing demo account...\n");

  const { data, error } = await supabase.auth.signInWithPassword({
    email: "demo@qc-gov.ph",
    password: "Demo123456",
  });

  if (error) {
    console.log("❌ Login failed:", error.message);
  } else {
    console.log("✅ Login successful!");
    console.log("User Email:", data.user?.email);
    console.log("User ID:", data.user?.id);
    console.log("Role:", data.user?.user_metadata?.role);

    // Test if we can fetch bills
    console.log("\n📋 Fetching citizen bills...");
    const { data: profile } = await supabase
      .from("qcitizen_master_registry")
      .select("qcitizen_id, full_name")
      .eq("email", "demo@qc-gov.ph")
      .single();

    if (profile) {
      console.log("Citizen:", profile.full_name);

      const { data: bills, error: billsError } = await supabase.rpc(
        "get_citizen_consolidated_bills",
        { target_qcitizen_id: profile.qcitizen_id },
      );

      if (billsError) {
        console.log("Error fetching bills:", billsError.message);
      } else {
        console.log("✅ Bills fetched successfully!");
        console.log("Pending bills:", bills?.length || 0);
        bills?.forEach((b) => {
          console.log(`   - ${b.description}: ₱${b.amount}`);
        });
      }
    }
  }
})();
