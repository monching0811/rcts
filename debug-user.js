const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

(async () => {
  console.log("🔍 Checking user existence...\n");

  // Try to get the raw user record
  const { data, error } = await supabase.rpc("get_auth_user_debug", {
    p_email: "demo@qc-gov.ph",
  });

  if (error) {
    console.log("❌ Function error:", error.message);
    console.log("\nTrying direct table query instead...");

    // If RPC fails, just query the public view
    const { data: citizens } = await supabase
      .from("qcitizen_master_registry")
      .select("email, full_name")
      .eq("email", "demo@qc-gov.ph");

    if (citizens && citizens.length > 0) {
      console.log("✅ Citizen exists:", citizens);
    } else {
      console.log("❌ Citizen not found in registry");
    }
  } else {
    console.log("✅ User found:", data);
  }
})();
