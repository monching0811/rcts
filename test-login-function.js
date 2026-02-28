const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

(async () => {
  console.log("🔐 Testing custom login function...\n");

  const { data, error } = await supabase.rpc("login_user", {
    p_email: "demo@qc-gov.ph",
    p_password: "Demo123456",
  });

  if (error) {
    console.log("❌ Error:", error.message);
  } else {
    console.log("✅ Login successful!");
    console.log("User:", data);

    if (data && data.length > 0) {
      const user = data[0];
      console.log("\n📋 User Details:");
      console.log("  ID:", user.id);
      console.log("  Email:", user.email);
      console.log("  Role:", user.user_metadata?.role);

      // Now test fetching bills
      console.log("\n📄 Fetching bills...");
      const { data: profile } = await supabase
        .from("qcitizen_master_registry")
        .select("qcitizen_id, full_name")
        .eq("email", user.email)
        .single();

      if (profile) {
        const { data: bills } = await supabase.rpc(
          "get_citizen_consolidated_bills",
          { target_qcitizen_id: profile.qcitizen_id },
        );

        console.log("✅ Bills retrieved:", bills?.length || 0);
        bills?.forEach((b) => {
          console.log(`   - ${b.description}: ₱${b.amount}`);
        });
      }
    }
  }
})();
