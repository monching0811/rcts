const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function addTimestampToLedger() {
  console.log(
    "🔧 Adding created_at column to unified_treasury_ledger table...\n",
  );

  try {
    // We'll use RPC or direct SQL if available
    // First, let's try to add the column using an RPC call
    // Since we can't directly run SQL, we'll try an alternative approach

    // Check if column already exists
    const { data: testData, error: testError } = await supabase
      .from("unified_treasury_ledger")
      .select("created_at")
      .limit(1);

    if (testError && testError.code === "PGRST116") {
      console.log(
        "✅ Column doesn't exist. Attempting to add it via a workaround...",
      );

      // Since we can't directly run ALTER TABLE via the client,
      // we should document that this needs to be done manually in Supabase

      console.log("\n📋 DATABASE MIGRATION REQUIRED:");
      console.log("=====================================");
      console.log("Please run the following SQL in your Supabase SQL Editor:");
      console.log("\nALTER TABLE unified_treasury_ledger");
      console.log("ADD COLUMN created_at TIMESTAMP DEFAULT NOW() NOT NULL;");
      console.log("\nALTER TABLE unified_treasury_ledger");
      console.log("ADD COLUMN updated_at TIMESTAMP DEFAULT NOW();");
      console.log("=====================================\n");

      // Test if we can at least fetch the ledger without ordering
      console.log("Testing ledger fetch without ordering...");
      const { data: ledgerData, error: ledgerError } = await supabase
        .from("unified_treasury_ledger")
        .select("*")
        .limit(5);

      if (ledgerError) {
        console.log("❌ Error fetching ledger:", ledgerError.message);
      } else {
        console.log("✅ Ledger data (without ordering):");
        console.log(
          `   Found ${ledgerData.length} entries`,
          ledgerData.length > 0 ? "✅" : "⚠️",
        );
      }
    } else if (testError) {
      console.log("❌ Error checking column:", testError.message);
    } else {
      console.log("✅ created_at column already exists!");
      const { data: ledgerData } = await supabase
        .from("unified_treasury_ledger")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);

      console.log(`✅ Successfully fetched ${ledgerData.length} entries`);
    }
  } catch (error) {
    console.error("💥 Error:", error.message);
  }

  process.exit(0);
}

addTimestampToLedger();
