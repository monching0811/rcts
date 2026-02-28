const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function verifyPaymentPersistence() {
  console.log("🔍 Verifying Payment Persistence...\n");

  try {
    // Check 1: View all ledger entries
    console.log("1️⃣  Fetching all ledger entries...");
    const { data: ledgerData, error: ledgerError } = await supabase
      .from("unified_treasury_ledger")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

    if (ledgerError) {
      console.log("❌ Ledger Error:", ledgerError.message);
    } else {
      console.log("✅ Ledger entries found:", ledgerData.length);
      console.log("\nLatest Ledger Entries:");
      ledgerData.forEach((entry, index) => {
        console.log(`\n[${index + 1}] ${entry.entry_type} - ₱${entry.amount}`);
        console.log(`    Category: ${entry.revenue_category}`);
        console.log(`    Created: ${entry.created_at}`);
      });
    }

    // Check 2: Calculate totals
    if (ledgerData && ledgerData.length > 0) {
      const totalCredit = ledgerData
        .filter((e) => e.entry_type === "CREDIT")
        .reduce((sum, e) => sum + Number(e.amount), 0);
      const totalDebit = ledgerData
        .filter((e) => e.entry_type === "DEBIT")
        .reduce((sum, e) => sum + Number(e.amount), 0);

      console.log("\n📊 Summary:");
      console.log(`   Total Credits: ₱${totalCredit.toLocaleString()}`);
      console.log(`   Total Debits: ₱${totalDebit.toLocaleString()}`);
      console.log(
        `   Current Balance: ₱${(totalCredit - totalDebit).toLocaleString()}`,
      );
    }

    // Check 3: View billing entries
    console.log("\n\n2️⃣  Checking Assessment Billing Hub...");
    const { data: billsData, error: billsError } = await supabase
      .from("assessment_billing_hub")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(10);

    if (billsError) {
      console.log("❌ Bills Error:", billsError.message);
    } else {
      console.log("✅ Bill entries found:", billsData.length);
      console.log("\nRecent Bills:");
      billsData.forEach((bill, index) => {
        console.log(
          `\n[${index + 1}] Bill #${bill.bill_reference_no?.slice(0, 13)}`,
        );
        console.log(`    Amount: ₱${bill.total_amount_due}`);
        console.log(`    Status: ${bill.status}`);
      });
    }

    // Check 4: Real-time subscription test
    console.log("\n\n3️⃣  Testing Real-time Subscription...");
    const channel = supabase
      .channel("test-ledger-updates")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "unified_treasury_ledger",
        },
        (payload) => {
          console.log(
            "✅ Real-time event received:",
            payload.new.entry_type,
            "- ₱" + payload.new.amount,
          );
        },
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log(
            "✅ Real-time subscription ACTIVE. Listening for updates...",
          );
        }
      });

    // Keep subscription open for 5 seconds to test
    await new Promise((resolve) => setTimeout(resolve, 5000));
    supabase.removeChannel(channel);
    console.log("✅ Subscription test completed.");
  } catch (error) {
    console.error("💥 Fatal Error:", error);
  }

  process.exit(0);
}

verifyPaymentPersistence();
