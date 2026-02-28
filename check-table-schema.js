const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function checkTableSchema() {
  console.log("🔍 Checking unified_treasury_ledger table schema...\n");

  try {
    // Get one row to see what columns exist
    const { data, error } = await supabase
      .from("unified_treasury_ledger")
      .select("*")
      .limit(1);

    if (error) {
      console.log("❌ Error:", error.message);
    } else {
      if (data && data.length > 0) {
        console.log("✅ Table row found!");
        console.log("\nColumn names in unified_treasury_ledger:");
        Object.keys(data[0]).forEach((key) => {
          console.log(`  - ${key}: ${typeof data[0][key]}`);
        });
        console.log("\nSample data:");
        console.log(JSON.stringify(data[0], null, 2));
      } else {
        console.log("⚠️  Table exists but is empty");
        // Try selecting * to see if we get column info
        const { data: emptyData, error: emptyError } = await supabase
          .from("unified_treasury_ledger")
          .select("*");
        console.log("Empty select result:", emptyData, emptyError);
      }
    }
  } catch (error) {
    console.error("💥 Fatal Error:", error);
  }

  process.exit(0);
}

checkTableSchema();
