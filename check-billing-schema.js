const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function checkBillingTableSchema() {
  console.log(
    "🔍 Checking assessment_billing_hub and disbursement_requests table schemas...\n",
  );

  try {
    // Check assessment_billing_hub
    const { data: billData, error: billError } = await supabase
      .from("assessment_billing_hub")
      .select("*")
      .limit(1);

    if (billError) {
      console.log("❌ Billing Error:", billError.message);
    } else {
      console.log("✅ assessment_billing_hub columns:");
      if (billData && billData.length > 0) {
        Object.keys(billData[0]).forEach((key) => {
          console.log(`  - ${key}`);
        });
      }
    }

    // Check disbursement_requests
    console.log("\n");
    const { data: payoutData, error: payoutError } = await supabase
      .from("disbursement_requests")
      .select("*")
      .limit(1);

    if (payoutError) {
      console.log("❌ Disbursement Error:", payoutError.message);
    } else {
      console.log("✅ disbursement_requests columns:");
      if (payoutData && payoutData.length > 0) {
        Object.keys(payoutData[0]).forEach((key) => {
          console.log(`  - ${key}`);
        });
      } else {
        console.log("⚠️  Table is empty");
      }
    }
  } catch (error) {
    console.error("💥 Fatal Error:", error);
  }

  process.exit(0);
}

checkBillingTableSchema();
