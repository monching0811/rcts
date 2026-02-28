const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function diagnoseAuth() {
  console.log("🔍 Diagnosing Auth Issues...\n");

  try {
    // Check if user exists in auth.users
    console.log("1️⃣  Checking if user exists in auth.users...");

    // We can't directly query auth.users as anon, but we can try to get public info
    console.log("Attempting sign in...\n");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: "testcitizen@qc.local",
      password: "TestPassword123!",
    });

    if (error) {
      console.log("❌ Sign-in Error Details:");
      console.log("   Message:", error.message);
      console.log("   Code:", error.code);
      console.log("   Status:", error.status);
      console.log("\n💡 This usually means:");
      console.log("   - User not found in auth.users");
      console.log("   - Password is incorrect");
      console.log("   - Database permissions issue");

      // Try alternative approach - check with signUp (which might give us different error)
      console.log("\n2️⃣  Trying signUp to see if it works...");
      const { data: signupData, error: signupError } =
        await supabase.auth.signUp({
          email: "testcitizen2@qc.local",
          password: "TestPassword123!",
          options: {
            data: {
              role: "citizen",
            },
          },
        });

      if (signupError) {
        console.log("❌ SignUp Error:", signupError.message);
      } else {
        console.log("✅ SignUp worked! User ID:", signupData.user?.id);
      }
    } else {
      console.log("✅ Sign-in successful!");
      console.log("User:", data.user);
    }
  } catch (error) {
    console.error("💥 Fatal Error:", error);
  }
}

diagnoseAuth();
