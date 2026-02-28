"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";

export default function LoginForm({
  role,
  title,
}: {
  role: string;
  title: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Use custom login function for all roles
      const { data, error } = await supabase.rpc("user_login", {
        p_email: email,
        p_password: password,
      });

      if (error) {
        alert("Login failed: " + error.message);
      } else if (data && data.length > 0) {
        const user = data[0];

        // Normalize role for comparison (treasury route = treasurer role)
        const normalizedUserRole =
          user.role === "treasurer" ? "treasury" : user.role;
        const currentRole = role === "treasury" ? "treasury" : role;

        // Verify the role matches
        if (normalizedUserRole !== currentRole) {
          alert("You do not have access to this portal");
        } else {
          // Set cookies for session
          const expires = new Date(Date.now() + 3600 * 1000).toUTCString();
          document.cookie = `user_session=${user.id}; path=/; expires=${expires}; SameSite=Lax`;
          document.cookie = `user_role=${user.role}; path=/; expires=${expires}; SameSite=Lax`;
          document.cookie = `user_email=${user.email}; path=/; expires=${expires}; SameSite=Lax`;
          document.cookie = `user_name=${user.full_name}; path=/; expires=${expires}; SameSite=Lax`;

          // Login successful - redirect to dashboard
          router.push(`/${role}`);
          router.refresh();
        }
      } else {
        alert("Invalid email or password");
      }
    } catch (err) {
      alert("An error occurred during login");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md border">
      <h2 className="text-2xl font-bold mb-6 text-center">{title}</h2>
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            LGU Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 rounded-md p-2 block w-full border"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="mt-1 block w-full border rounded-md p-2"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Login to System"}
        </button>
      </form>
    </div>
  );
}
