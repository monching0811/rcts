const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

async function testSignUp() {
  console.log("🔐 Testing SignUp Method...\n");

  try {
    console.log("1️⃣  Attempting to sign up...");
    const { data, error } = await supabase.auth.signUp({
      email: "newcitizen@example.com",
      password: "TestPassword123!",
      options: {
        data: {
          role: "citizen",
        },
      },
    });

    if (error) {
      console.log("❌ SignUp Error:", error.message);
      console.log("Error Code:", error.code);
    } else {
      console.log("✅ SignUp successful!");
      console.log("User ID:", data.user?.id);
      console.log("Email:", data.user?.email);
      console.log("Confirmed:", data.user?.email_confirmed_at);

      // Now try to login
      console.log("\n2️⃣  Now trying to sign in with the new account...");
      const { data: loginData, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: "newcitizen@example.com",
          password: "TestPassword123!",
        });

      if (loginError) {
        console.log("❌ SignIn Error:", loginError.message);
      } else {
        console.log("✅ SignIn successful!");
        console.log(
          "Session token:",
          loginData.session?.access_token?.slice(0, 20) + "...",
        );
      }
    }
  } catch (error) {
    console.error("💥 Fatal Error:", error);
  }
}

testSignUp();
