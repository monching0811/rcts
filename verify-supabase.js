const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

console.log("📋 Environment Check:\n");
console.log("SUPABASE_URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log("ANON_KEY exists:", !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

(async () => {
  console.log("\n🔍 Testing basic Supabase connectivity...\n");

  // Test 1: Simple table query (no auth needed)
  console.log("1️⃣ Testing table access (no auth)...");
  const { data: testData, error: testError } = await supabase
    .from("qcitizen_master_registry")
    .select("count")
    .limit(1);

  if (testError) {
    console.log("   ❌ Error:", testError.message);
  } else {
    console.log("   ✅ Table access works");
  }

  // Test 2: Check auth session
  console.log("\n2️⃣ Checking current auth session...");
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) {
    console.log("   ❌ Error:", sessionError.message);
  } else {
    console.log("   Session exists:", !!sessionData?.session);
  }

  // Test 3: Get auth user
  console.log("\n3️⃣ Checking auth user...");
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) {
    console.log("   ❌ Error:", userError.message);
  } else {
    console.log("   User:", userData?.user ? "logged in" : "no user");
  }

  // Test 4: List tables
  console.log("\n4️⃣ Listing available tables...");
  const { data: tablesData, error: tablesError } = await supabase
    .from("information_schema.tables")
    .select("table_name")
    .eq("table_schema", "public")
    .limit(10);

  if (tablesError) {
    console.log("   ❌ Error:", tablesError.message);
  } else {
    console.log("   ✅ Tables found:", tablesData?.length || 0);
  }
})();
