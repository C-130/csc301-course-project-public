"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

/**
 * Renders the login page for Collab Hong Kong Limited, providing a form for users to enter their email and password.
 * Handles authentication by submitting credentials to the login API, manages loading and error states, and redirects to the dashboard upon successful login.
 * Includes navigation links for returning to the homepage and registering a new account.
 */
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  /**
   * Handles the login form submission by sending user credentials to the authentication API.
   * Sets loading and error states appropriately, and redirects to the dashboard on success.
   *
   * @param {Event} e - The form submission event.
   */
  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, isVisitor: "false" }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.push("/ui/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Auth Header Inline */}
      <header className="w-full bg-white sticky top-0 z-10 shadow">
        <div className="container mx-auto flex items-center justify-center py-4 px-4">
          <Link href="/" className="flex items-center gap-2 text-[#4d4d4d]">
            <span className="font-semibold cursor-pointer">[Logo Here]</span>
            <span className="font-bold text-lg cursor-pointer">Collab Hong Kong Limited</span>
          </Link>
        </div>
      </header>

      {/* Login Form */}
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center">Welcome Back</h1>
          <form onSubmit={handleLogin} className="space-y-5">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="text-black w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#43A046] focus:outline-none"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="text-black  w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#43A046] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#43A046] text-white p-3 rounded-lg font-semibold hover:bg-green-600 transition"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
          {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
          <p className="mt-6 text-center text-gray-600">
            Don’t have an account?{' '}
            <Link href="/ui/register" className="text-[#43A046] hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}