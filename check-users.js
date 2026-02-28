const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function checkExistingUsers() {
  console.log("🔍 Checking existing users in the system...\n");

  try {
    // Try to see if any users exist by checking qcitizen_master_registry
    const { data: citizens, error: error1 } = await supabase
      .from("qcitizen_master_registry")
      .select("email, full_name")
      .limit(10);

    if (error1) {
      console.log("❌ Error querying citizens:", error1.message);
    } else {
      console.log("✅ Existing citizens in system:");
      if (citizens && citizens.length > 0) {
        citizens.forEach((c, index) => {
          console.log(`   ${index + 1}. ${c.full_name} (${c.email})`);
        });
      } else {
        console.log("   No citizens found");
      }
    }

    // Check bills
    console.log("\n📋 Existing bills:");
    const { data: bills, error: error2 } = await supabase
      .from("assessment_billing_hub")
      .select("bill_reference_no, qcitizen_id, total_amount_due, status")
      .limit(5);

    if (error2) {
      console.log("❌ Error querying bills:", error2.message);
    } else {
      if (bills && bills.length > 0) {
        bills.forEach((b) => {
          console.log(
            `   Bill: ${b.bill_reference_no} | Amount: ₱${b.total_amount_due} | Status: ${b.status}`,
          );
        });
      } else {
        console.log("   No bills found");
      }
    }
  } catch (error) {
    console.error("💥 Fatal Error:", error);
  }
}

checkExistingUsers();
