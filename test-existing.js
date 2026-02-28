const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function testExistingUsers() {
  console.log("🔐 Testing with existing users...\n");

  const usersToTest = [
    { email: "juan@example.com", password: "Password123!" },
    { email: "maria@example.com", password: "Password123!" },
    { email: "test@example.com", password: "Password123!" },
    { email: "citizen@test.com", password: "Password123!" },
  ];

  for (const user of usersToTest) {
    console.log(`\n🔍 Trying ${user.email}...`);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: user.password,
    });

    if (error) {
      console.log(`   ❌ Error: ${error.message}`);
    } else {
      console.log(`   ✅ SUCCESS! Logged in as ${user.email}`);
      console.log(`   User ID: ${data.user?.id}`);
      console.log(`   Role: ${data.user?.user_metadata?.role}`);

      // Try to fetch their bills
      const userEmail = data.user?.email;
      const { data: profile } = await supabase
        .from("qcitizen_master_registry")
        .select("qcitizen_id, full_name")
        .eq("email", userEmail)
        .single();

      if (profile) {
        const { data: bills } = await supabase.rpc(
          "get_citizen_consolidated_bills",
          { target_qcitizen_id: profile.qcitizen_id },
        );
        console.log(`   Bills: ${bills?.length || 0} pending`);
      }

      break;
    }
  }
}

testExistingUsers();
